"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type MaintenanceImpact = "none" | "read-only" | "downtime";

export interface MaintenanceWindow {
  id: string;
  title: string;
  start: Date;
  end: Date;
  /** Names of the affected services. */
  services: string[];
  impact: MaintenanceImpact;
  /** What changes and what users should do. */
  details?: string;
}

export interface MaintenanceScheduleProps {
  windows?: MaintenanceWindow[];
  /** IANA zones to switch between. The first is the default. */
  zones?: { id: string; label: string }[];
  /** Fixes "now" for demos and tests. Left out, a minute clock runs in the browser. */
  now?: Date;
  /** Called after a calendar file is made, e.g. for analytics. */
  onAddToCalendar?: (w: MaintenanceWindow) => void;
  title?: string;
  className?: string;
}

const CSS = `
@keyframes aui084-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui084 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";
const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const KEY = "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";
const WELL = "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";
const HATCH = "bg-[repeating-linear-gradient(135deg,var(--color-ink)_0_1.5px,transparent_1.5px_4px)]";

const IMPACT: Record<MaintenanceImpact, { word: string; icon: string }> = {
  none: { word: "No impact expected", icon: "M5 12.5l4.5 4.5L19 7.5" },
  "read-only": { word: "Read-only", icon: "M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12ZM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" },
  downtime: { word: "Unavailable", icon: "M7 7l10 10M17 7 7 17" },
};

const D = (s: string) => new Date(s);
const WINDOWS: MaintenanceWindow[] = [
  { id: "db", title: "Database upgrade to Postgres 18", start: D("2026-12-06T18:00:00Z"), end: D("2026-12-06T19:00:00Z"), services: ["Dashboard", "REST API"], impact: "read-only", details: "You can sign in and read data. Saving, imports and new deploys pause for up to an hour. API keys keep working for GET requests." },
  { id: "edge", title: "Edge network certificate rotation", start: D("2026-12-09T16:00:00Z"), end: D("2026-12-09T16:30:00Z"), services: ["Custom domains"], impact: "none", details: "Certificates renew in place. No action needed." },
  { id: "queue", title: "Build queue migration", start: D("2026-12-13T17:00:00Z"), end: D("2026-12-13T20:00:00Z"), services: ["Builds", "Webhooks"], impact: "downtime", details: "Builds and webhook retries stop for three hours. Queued work resumes after the window." },
  { id: "mail", title: "Email provider switch", start: D("2026-11-29T17:00:00Z"), end: D("2026-11-29T17:45:00Z"), services: ["Email delivery"], impact: "none" },
];

// A minute clock shared by every instance. It skips ticks while the tab is hidden.
const clock = {
  subscribe(cb: () => void) {
    const tick = () => {
      if (!document.hidden) cb();
    };
    const id = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  },
  get: () => Math.floor(Date.now() / 60_000) * 60_000,
  server: () => 0,
};

const dur = (ms: number) => {
  const m = Math.round(ms / 60_000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
};

function ics(w: MaintenanceWindow) {
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Astabyte//Maintenance//EN",
    "BEGIN:VEVENT",
    `UID:${w.id}@status.astabyte.com`,
    `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(w.start)}`,
    `DTEND:${f(w.end)}`,
    `SUMMARY:Maintenance: ${w.title}`,
    `DESCRIPTION:${(w.details ?? "").replace(/\n/g, " ")} Affects ${w.services.join(", ")}.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/**
 * aui-084 · Upcoming maintenance windows. Each one shows its slot on a 24-hour strip, the impact in words, the
 * services it touches and a calendar file. Times switch between zones, and a live window counts down.
 */
export function MaintenanceSchedule({
  windows = WINDOWS,
  zones = [
    { id: "Asia/Jakarta", label: "WIB" },
    { id: "UTC", label: "UTC" },
  ],
  now,
  onAddToCalendar,
  title = "Scheduled maintenance",
  className,
}: MaintenanceScheduleProps) {
  const uid = useId();
  const live = useSyncExternalStore(clock.subscribe, clock.get, clock.server);
  const t = now ? now.getTime() : live;
  const [zone, setZone] = useState(zones[0]);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [open, setOpen] = useState<string | null>(null);

  const date = new Intl.DateTimeFormat("en-US", { timeZone: zone.id, month: "short", day: "numeric", weekday: "short" });
  const time = new Intl.DateTimeFormat("en-US", { timeZone: zone.id, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const parts = (d: Date) => {
    const p = Object.fromEntries(date.formatToParts(d).map((x) => [x.type, x.value]));
    return { month: p.month, day: p.day, weekday: p.weekday };
  };
  // Minutes since local midnight in the chosen zone, for the strip.
  const minutes = (d: Date) => {
    const [h, m] = time.format(d).split(":").map(Number);
    return (h % 24) * 60 + m;
  };

  const ready = t > 0;
  const sorted = [...windows].sort((a, b) => a.start.getTime() - b.start.getTime());
  const upcoming = sorted.filter((w) => !ready || w.end.getTime() > t);
  const past = sorted.filter((w) => ready && w.end.getTime() <= t).reverse();
  const shown = tab === "upcoming" ? upcoming : past;

  const download = (w: MaintenanceWindow) => {
    const url = URL.createObjectURL(new Blob([ics(w)], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `astabyte-maintenance-${w.id}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onAddToCalendar?.(w);
  };

  const pill = (on: boolean) =>
    cx(
      "relative h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
      on ? `${KEY} text-ink` : "text-mute hover:text-ink",
    );

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui084 w-full", CARD, className)}>
      <style href="asta-status-page-aui-084" precedence="asta">
        {CSS}
      </style>
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <div>
          <h2 id={`${uid}-h`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-[13px] text-mute">Times shown in {zone.label}</p>
        </div>
        <div role="group" aria-label="Time zone" className={cx("inline-flex gap-0.5 rounded-[8px] p-[3px]", WELL)}>
          {zones.map((z) => (
            <button key={z.id} type="button" aria-pressed={zone.id === z.id} onClick={() => setZone(z)} className={pill(zone.id === z.id)}>
              {z.label}
            </button>
          ))}
        </div>
      </header>

      <div role="tablist" aria-label="Windows" className="mx-5 mt-4 flex gap-1 border-b border-line sm:mx-6">
        {(
          [
            ["upcoming", "Upcoming", upcoming.length],
            ["past", "Completed", past.length],
          ] as const
        ).map(([id, label, n]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cx(
              "relative -mb-px h-10 rounded-t-[6px] px-2 text-[13px] outline-none transition-[color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 first:-ml-2",
              "after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:origin-center after:rounded-full after:bg-ink after:transition-[transform,opacity] after:duration-300 after:ease-[cubic-bezier(.16,1,.3,1)]",
              tab === id ? "font-medium text-ink after:scale-x-100 after:opacity-100" : "text-mute hover:text-ink after:scale-x-50 after:opacity-0",
            )}
          >
            {label}{" "}
            <span className={cx("ml-1 rounded-[5px] px-1.5 py-px text-[11px] font-medium tabular-nums", tab === id ? WELL + " text-ink-2" : "text-mute")}>{n}</span>
          </button>
        ))}
      </div>

      <ul role="tabpanel" aria-label={tab === "upcoming" ? "Upcoming" : "Completed"} className="p-2 sm:p-3">
        {shown.length === 0 && (
          <li className={cx("m-2 rounded-[10px] px-5 py-10 text-center sm:m-3", WELL)}>
            <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">{tab === "upcoming" ? "Nothing scheduled" : "No completed windows yet"}</p>
            <p className="mt-1 text-[13px] text-mute">{tab === "upcoming" ? "We post windows at least 72 hours ahead." : "Finished windows stay here for 90 days."}</p>
          </li>
        )}
        {shown.map((w, i) => {
          const s = w.start.getTime();
          const e = w.end.getTime();
          const running = ready && s <= t && t < e;
          const done = ready && e <= t;
          const p = parts(w.start);
          const a = minutes(w.start);
          const len = Math.max(15, (e - s) / 60_000);
          const isOpen = open === w.id;
          return (
            <li key={`${w.id}-${zone.id}`} className={cx("rounded-[12px] p-3 transition-[background-color] duration-150 sm:p-4", running ? "bg-[color-mix(in_srgb,var(--color-brand)_4%,var(--color-paper))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]" : "hover:bg-paper-2/70")} style={{ animation: `aui084-in .45s ${EASE} ${i * 50}ms both` }}>
              <div className="flex gap-4">
                <div aria-hidden className={cx("flex h-[52px] w-12 shrink-0 flex-col items-center justify-center gap-1 rounded-[10px]", running ? "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.2)]" : `${KEY} text-ink`)}>
                  <span className={cx("text-[10.5px] font-medium uppercase leading-none tracking-[0.08em]", running ? "text-paper/80" : "text-mute")}>{p.month}</span>
                  <span className="text-[19px] font-medium leading-none tracking-[-0.03em] tabular-nums">{p.day}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h3 className="text-balance text-[14px] font-medium tracking-[-0.01em] text-ink">{w.title}</h3>
                    {running && (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-brand">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" aria-hidden />
                        In progress · {dur(e - t)} left
                      </span>
                    )}
                    {done && <span className={cx("rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2", WELL)}>Completed</span>}
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink-2">
                    <span className="sr-only">{p.weekday} {p.month} {p.day}, </span>
                    <span aria-hidden>{p.weekday}, </span>
                    <span className="tabular-nums">
                      {time.format(w.start)}–{time.format(w.end)} {zone.label}
                    </span>
                    <span className="text-mute"> · {dur(e - s)}</span>
                  </p>

                  {/* The window on a 24-hour strip. Pattern and word carry the impact, not colour. */}
                  <div className="mt-3" aria-hidden>
                    <div className={cx("relative h-2 overflow-hidden rounded-full", WELL)}>
                      {[25, 50, 75].map((x) => (
                        <span key={x} className="absolute top-0 h-full w-px bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]" style={{ left: `${x}%` }} />
                      ))}
                      <span
                        className={cx("absolute top-0 h-full rounded-full", w.impact === "downtime" ? `bg-ink/15 ${HATCH}` : w.impact === "read-only" ? "bg-brand" : "bg-ink/25")}
                        style={{ left: `${(a / 1440) * 100}%`, width: `${Math.min(100 - (a / 1440) * 100, (len / 1440) * 100)}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-mute">
                      <span>00</span>
                      <span>06</span>
                      <span>12</span>
                      <span>18</span>
                      <span>24</span>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className={cx("inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium", w.impact === "downtime" ? "bg-ink text-paper" : w.impact === "read-only" ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : `${WELL} text-ink-2`)}>
                      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d={IMPACT[w.impact].icon} />
                      </svg>
                      {IMPACT[w.impact].word}
                    </span>
                    {w.services.map((sv) => (
                      <span key={sv} className="rounded-[6px] px-1.5 py-0.5 text-[11.5px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
                        {sv}
                      </span>
                    ))}
                  </div>

                  {isOpen && w.details && (
                    <p id={`${uid}-${w.id}`} className={cx("mt-3 rounded-[10px] px-3 py-2.5 text-pretty text-[13px] leading-relaxed text-ink-2", WELL)} style={{ animation: `aui084-in .3s ${EASE} both` }}>
                      {w.details}
                    </p>
                  )}

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {!done && (
                      <Button variant="outline" size="xs" onClick={() => download(w)}>
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                          <path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3M8 8.75v3M6.5 10.25h3" />
                        </svg>
                        Add to calendar
                      </Button>
                    )}
                    {w.details && (
                      <Button variant="ghost" size="xs" aria-expanded={isOpen} aria-controls={`${uid}-${w.id}`} onClick={() => setOpen(isOpen ? null : w.id)}>
                        {isOpen ? "Hide details" : "Show details"}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default MaintenanceSchedule;
