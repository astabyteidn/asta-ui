"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui181-in { from { opacity: 0; transform: translateY(-100%) } }
@keyframes aui181-tick { from { opacity: .35; transform: translateY(-3px) } }
@keyframes aui181-pulse { 50% { opacity: .35 } }
@media (prefers-reduced-motion: reduce) { .aui181, .aui181 * { animation: none !important; transition-duration: 0s !important } }`;

export interface MaintenanceBarProps {
  /** When the window opens. A Date, or anything `new Date()` reads. */
  start: Date | string | number;
  /** When it closes. */
  end: Date | string | number;
  /** What happens during the window, e.g. "The dashboard is read-only. API keys keep working." */
  impact?: ReactNode;
  /** Link to your status page. */
  statusHref?: string;
  /** Replaces the built-in .ics download. */
  onAddToCalendar?: () => void;
  /** Allowed before the window starts. During it the bar stays. */
  onDismiss?: () => void;
  /** Event name in the calendar file. */
  calendarTitle?: string;
  className?: string;
}

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const WRENCH = "M14.5 6.5a4 4 0 0 0 5 5L13 18a2.1 2.1 0 0 1-3-3l6.5-6.5a4 4 0 0 1-2-2ZM5 19l3-3";
const CAL = "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4";
const X = "M6 6l12 12M18 6 6 18";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const day = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const icsDate = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** One digit group that nudges in when its value changes. */
function Unit({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex items-baseline gap-0.5">
      <span key={value} className="inline-block min-w-[2.4ch] rounded-[5px] bg-paper/10 px-1 py-px text-center tabular-nums shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08),inset_0_1px_0_rgb(255_255_255/0.1)]" style={{ animation: "aui181-tick .35s cubic-bezier(.16,1,.3,1)" }}>
        {pad(value)}
      </span>
      <span className="text-[11px] text-paper/70">{label}</span>
    </span>
  );
}

/**
 * A scheduled-maintenance banner that counts down to the window, then says it's in progress and when it ends,
 * then thanks people once it's over. Add to calendar downloads an .ics file. It ticks once a second only while
 * visible: offscreen or in a hidden tab it stops.
 */
export function MaintenanceBar({
  start,
  end,
  impact = "The dashboard is read-only. API keys and webhooks keep working.",
  statusHref = "#",
  onAddToCalendar,
  onDismiss,
  calendarTitle = "Astabyte scheduled maintenance",
  className,
}: MaintenanceBarProps) {
  const from = new Date(start);
  const to = new Date(end);
  const [now, setNow] = useState<number | null>(null);
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let seen = true;
    const tick = () => {
      if (seen && !document.hidden) setNow(Date.now());
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      tick();
    });
    if (root.current) io.observe(root.current);
    const id = setInterval(tick, 1000);
    const vis = () => tick();
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(id);
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  if (gone) return null;
  const phase = now === null ? "before" : now < from.getTime() ? "before" : now < to.getTime() ? "during" : "after";
  const left = parts(now === null ? 0 : phase === "before" ? from.getTime() - now : to.getTime() - now);

  const addToCalendar = () => {
    if (onAddToCalendar) return onAddToCalendar();
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Astabyte//Maintenance//EN", "BEGIN:VEVENT", `UID:${from.getTime()}@astabyte`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(from)}`, `DTEND:${icsDate(to)}`, `SUMMARY:${calendarTitle}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "maintenance.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const link = "rounded-[6px] px-2 py-1 text-[12.5px] font-medium outline-none transition-[background-color,color] duration-150 hover:bg-paper/10 focus-visible:ring-2 focus-visible:ring-paper/60";

  return (
    <div
      ref={root}
      role="region"
      aria-label="Scheduled maintenance"
      className={cx("aui181 relative w-full overflow-hidden bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.07),transparent)] text-paper shadow-[inset_0_-1px_0_rgb(255_255_255/0.06)]", className)}
      style={{ animation: "aui181-in .45s cubic-bezier(.16,1,.3,1) both" }}
    >
      <style href="asta-announcement-bar-aui-181" precedence="asta">{CSS}</style>
      {/* Times depend on the viewer's clock and time zone, so they render after mount, never on the server. */}
      {now === null ? (
        <div className="h-[49px]" aria-hidden />
      ) : (
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-5 gap-y-2.5 px-4 py-2.5 text-[13px] leading-snug sm:px-5">
        <span className="flex min-w-0 flex-[1_1_300px] items-start gap-2.5 sm:items-center">
          <span className="mt-px grid h-7 w-7 shrink-0 place-items-center rounded-[7px] bg-paper/10 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1),inset_0_1px_0_rgb(255_255_255/0.12)] sm:mt-0">
            {phase === "after" ? <Icon d={CHECK} className="h-3.5 w-3.5" /> : <Icon d={WRENCH} className="h-3.5 w-3.5" />}
          </span>
          <span className="min-w-0">
            {phase === "before" && (
              <>
                <span className="font-medium tracking-[-0.005em]">Maintenance {day(from)}, <span className="tabular-nums">{clock(from)}–{clock(to)}</span>.</span> <span className="text-paper/75">{impact}</span>
              </>
            )}
            {phase === "during" && (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-paper shadow-[0_0_0_3px_rgb(255_255_255/0.16)]" style={{ animation: "aui181-pulse 1.6s cubic-bezier(.16,1,.3,1) infinite" }} />
                  Maintenance in progress until <span className="tabular-nums">{clock(to)}</span>.
                </span>{" "}
                <span className="text-paper/75">{impact}</span>
              </>
            )}
            {phase === "after" && <span className="font-medium">Maintenance is done. Everything is back to normal, thanks for waiting.</span>}
          </span>
        </span>

        {phase !== "after" && (
          <span className="flex shrink-0 items-center gap-1.5 font-medium" aria-label={`${phase === "before" ? "Starts" : "Ends"} in ${left.d ? `${left.d} days ` : ""}${left.h} hours ${left.m} minutes`}>
            <span className="mr-0.5 text-[12px] font-normal text-paper/70">{phase === "before" ? "Starts in" : "Ends in"}</span>
            <span aria-hidden className="inline-flex items-baseline gap-1.5">
              {left.d > 0 && <Unit value={left.d} label="d" />}
              <Unit value={left.h} label="h" />
              <Unit value={left.m} label="m" />
              {left.d === 0 && <Unit value={left.s} label="s" />}
            </span>
          </span>
        )}

        <span className="flex shrink-0 items-center gap-1 max-sm:-ml-2">
          {phase === "before" && (
            <Button variant="outline" size="xs" onClick={addToCalendar} iconLeft={<Icon d={CAL} />} className="mr-1">
              Add to calendar
            </Button>
          )}
          <a href={statusHref} className={cx(link, "inline-flex items-center gap-1 text-paper/85 hover:text-paper")}>
            View status
            <Icon d="M7 17 17 7M9 7h8v8" className="h-3 w-3" />
          </a>
          {phase !== "during" && onDismiss && (
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => {
                setGone(true);
                onDismiss();
              }}
              className="ml-0.5 grid h-8 w-8 place-items-center rounded-[7px] text-paper/70 outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper/10 hover:text-paper focus-visible:ring-2 focus-visible:ring-paper/60 active:scale-[0.94]"
            >
              <Icon d={X} className="h-3.5 w-3.5" />
            </button>
          )}
        </span>
      </div>
      )}
    </div>
  );
}

export default MaintenanceBar;
