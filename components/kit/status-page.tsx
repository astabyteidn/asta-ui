"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { buttonClass } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

export type ComponentStatus = "operational" | "degraded" | "outage" | "maintenance";
/** "none" means no data for that day, e.g. before the component existed. */
export type DayStatus = ComponentStatus | "none";

export interface StatusDay {
  date: Date;
  status: DayStatus;
  /** Uptime that day, 0–100. Left out, it follows the status. */
  uptime?: number;
  /** Title of the incident that day, shown in the tooltip. */
  incident?: string;
}

export interface StatusComponent {
  id: string;
  name: string;
  description?: string;
  status: ComponentStatus;
  /** Oldest first. Up to the longest range, one entry per day. */
  days: StatusDay[];
}

export type IncidentStage = "investigating" | "identified" | "monitoring" | "resolved";

export interface IncidentUpdate {
  stage: IncidentStage;
  at: Date;
  message: string;
}

export interface StatusIncident {
  id: string;
  title: string;
  impact: Exclude<ComponentStatus, "operational">;
  /** Names of the affected components. */
  components?: string[];
  /** Newest first. */
  updates: IncidentUpdate[];
}

export interface StatusPageProps {
  components?: StatusComponent[];
  activeIncidents?: StatusIncident[];
  pastIncidents?: StatusIncident[];
  /** Narrow screens always show 30 days. */
  ranges?: number[];
  defaultRange?: number;
  /** Subscribe the address on your server. Reject to show an error. */
  onSubscribe?: (email: string) => Promise<void> | void;
  /** Shows placeholder rows in the final layout. */
  loading?: boolean;
  /** Shown instead of the status, with retry when `onRetry` is set. */
  error?: string | null;
  onRetry?: () => void;
  updatedAt?: Date | null;
  /** UTC by default, so server and browser agree. */
  timeZone?: string;
  title?: string;
  description?: ReactNode;
  className?: string;
}

const KEYFRAMES = `@keyframes kit-sp-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes kit-sp-tip { from { opacity: 0; transform: translateY(3px) } }
@keyframes kit-sp-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .kit-sp, .kit-sp * { animation-duration: 0s !important; transition-duration: 0s !important } }`;

const SOLID = buttonClass({ size: "md" });
const GHOST = buttonClass({ variant: "ghost", size: "sm" });
const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]";
const FIELD = `h-10 w-full min-w-0 rounded-lg bg-paper px-3 text-[16px] text-ink outline-none transition-shadow duration-200 placeholder:text-mute sm:text-[14px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] focus:!shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_var(--color-ink)]`;
const HATCH = "bg-ink/10 bg-[repeating-linear-gradient(135deg,var(--color-ink-2)_0_1.5px,transparent_1.5px_4px)]";
const EMPTY = "mt-3 rounded-[12px] bg-paper-2 px-4 py-6 text-center text-[13px] text-mute";
const NARROW_HIDE = "@max-[559px]:hidden";
const NARROW_SHOW = "hidden @max-[559px]:inline";

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";
const CHEVRON = "M6 9.5l6 6 6-6";

/** Bar height and pattern carry the status too, so colour is never alone. */
const STATUS: Record<DayStatus, { word: string; banner: string; icon: string; bar: string; uptime: number }> = {
  operational: { word: "Operational", banner: "All systems operational", icon: CHECK, bar: "h-[72%] bg-brand", uptime: 100 },
  degraded: { word: "Degraded", banner: "Partial outage", icon: "M5 12h14", bar: `h-full ${HATCH}`, uptime: 99.5 },
  outage: { word: "Outage", banner: "Major outage", icon: "M7 7l10 10M17 7 7 17", bar: "h-full bg-ink", uptime: 97 },
  maintenance: { word: "Maintenance", banner: "Scheduled maintenance", icon: "M12 7v5l3 2", bar: "h-[72%] bg-brand/35", uptime: 100 },
  none: { word: "No data", banner: "", icon: "", bar: "h-[30%] bg-ink/10", uptime: 100 },
};
const RANK: ComponentStatus[] = ["operational", "maintenance", "degraded", "outage"];
const STAGES: IncidentStage[] = ["investigating", "identified", "monitoring", "resolved"];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function StatusMark({ status, size = "sm" }: { status: ComponentStatus; size?: "sm" | "lg" }) {
  return (
    <span aria-hidden className={cx("grid shrink-0 place-items-center rounded-full", size === "lg" ? "h-7 w-7" : "h-4 w-4", status === "operational" ? "bg-brand text-on-brand" : status === "outage" ? "bg-ink text-paper" : "text-ink shadow-[inset_0_0_0_1.5px_currentColor]")}>
      <Icon d={STATUS[status].icon} className={size === "lg" ? "h-4 w-4" : "h-2.5 w-2.5"} />
    </span>
  );
}

function uptimeOf(days: StatusDay[]) {
  const known = days.filter((d) => d.status !== "none");
  if (!known.length) return "—";
  const avg = known.reduce((s, d) => s + (d.uptime ?? STATUS[d.status].uptime), 0) / known.length;
  return avg >= 99.995 ? "100%" : `${(Math.floor(avg * 100) / 100).toFixed(2)}%`;
}

function useFormat(timeZone: string) {
  const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone });
  const time = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });
  const key = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone });
  const zone = timeZone === "UTC" ? "UTC" : timeZone;
  return { date: (d: Date) => date.format(d), time: (d: Date) => `${time.format(d)} ${zone}`, key: (d: Date) => key.format(d) };
}
type Fmt = ReturnType<typeof useFormat>;

function duration(ms: number) {
  const m = Math.max(1, Math.round(ms / 60_000));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
}

/** One bar per day, one tab stop. Arrows move a day, Page keys a week, Home/End the ends. Days past 30 hide when narrow. */
function Strip({ name, days, fmt }: { name: string; days: StatusDay[]; fmt: Fmt }) {
  const n = days.length;
  const [active, setActive] = useState(n - 1);
  const [focused, setFocused] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [first, setFirst] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const act = Math.min(Math.max(active, first), n - 1);
  const shown = hover ?? (focused ? act : null);

  // Read on enter, not per frame: the first bar on screen.
  const firstVisible = () => {
    const kids = ref.current?.children ?? [];
    for (let i = 0; i < kids.length; i++) if ((kids[i] as HTMLElement).offsetParent !== null) return i;
    return 0;
  };
  const label = (d: StatusDay) => `${fmt.date(d.date)}: ${STATUS[d.status].word}${d.status === "none" ? "" : `, ${uptimeOf([d])} uptime`}${d.incident ? `, ${d.incident}` : ""}`;

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[e.key];
    const next = step ? act + step : e.key === "Home" ? first : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    setHover(null);
    setActive(Math.min(Math.max(next, first), n - 1));
  };

  if (!n) return <p className="mt-3 text-[12.5px] text-mute">No uptime data yet.</p>;
  return (
    <div ref={ref} role="listbox" tabIndex={0} aria-label={`${name} uptime by day`} aria-activedescendant={`${id}-${act}`} onKeyDown={onKey}
      onFocus={() => (setFirst(firstVisible()), setFocused(true))}
      onBlur={() => setFocused(false)}
      onPointerEnter={() => setFirst(firstVisible())}
      onPointerOver={(e) => {
        const i = (e.target as HTMLElement).closest<HTMLElement>("[data-i]")?.dataset.i;
        if (i !== undefined) setHover(Number(i));
      }}
      onPointerLeave={() => setHover(null)}
      className="mt-3 flex h-8 cursor-default gap-[2px] rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    >
      {days.map((d, i) => {
        const frac = (i - first) / Math.max(1, n - 1 - first);
        return (
          <span key={i} id={`${id}-${i}`} role="option" aria-selected={i === act} aria-label={label(d)} data-i={i} className={cx("relative flex min-w-0 flex-1 items-end", i < n - 30 && NARROW_HIDE)}>
            <span aria-hidden className={cx("w-full rounded-[2px] transition-[opacity,box-shadow] duration-150", STATUS[d.status].bar, shown !== null && i !== shown && "opacity-55", focused && i === act && "shadow-[0_0_0_1.5px_var(--color-paper),0_0_0_3px_var(--color-ink)]")} />
            {i === shown && (
              <span aria-hidden style={{ animation: `kit-sp-tip .16s ${CURVE}` }} className={cx(
                  "pointer-events-none absolute bottom-[calc(100%+8px)] z-10 w-max max-w-[220px] rounded-[8px] bg-ink px-2.5 py-2 text-left text-[12px] leading-snug text-paper shadow-[0_8px_24px_-10px_rgb(0_0_0/0.45)]",
                  frac < 0.2 ? "left-0" : frac > 0.8 ? "right-0" : "left-1/2 -translate-x-1/2")}>
                <span className="block font-medium">{fmt.date(d.date)}</span>
                <span className="mt-0.5 block text-paper/80">{STATUS[d.status].word}{d.status !== "none" && ` · ${uptimeOf([d])} uptime`}</span>
                <span className="mt-1 block text-paper">{d.incident ?? (d.status === "none" ? "Not tracked yet" : "No incidents")}</span>
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function Stages({ current }: { current: IncidentStage }) {
  const at = STAGES.indexOf(current);
  return (
    <ol aria-label="Progress" className="mt-4 grid grid-cols-4 gap-1.5">
      {STAGES.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className="min-w-0">
          <span aria-hidden className={cx("block h-1 rounded-full", i < at ? "bg-ink" : i === at ? "bg-brand" : "bg-ink/10")} />
          <span className={cx("mt-1.5 flex items-center gap-1 truncate text-[11.5px]", i === at ? "font-medium text-ink" : i < at ? "text-ink-2" : "text-mute")}>
            {i < at && <Icon d={CHECK} className="h-3 w-3 shrink-0" />}
            {cap(s)}
            <span className="sr-only">{i < at ? ", done" : i === at ? ", current" : ", not yet"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Updates({ updates, fmt, limit = 3 }: { updates: IncidentUpdate[]; fmt: Fmt; limit?: number }) {
  const [all, setAll] = useState(false);
  const list = all ? updates : updates.slice(0, limit);
  return (
    <>
      <ol className="mt-5 flex flex-col gap-4">
        {list.map((u, i) => (
          <li key={i} className="relative pl-5">
            <span aria-hidden className={cx("absolute left-0 top-[5px] h-2 w-2 rounded-full", i === 0 ? "bg-brand" : "shadow-[inset_0_0_0_1.5px_var(--color-mute)]")} />
            {i < list.length - 1 && <span aria-hidden className="absolute bottom-[-18px] left-[3.5px] top-4 w-px bg-ink/12" />}
            <p className="text-[12.5px]">
              <span className="font-medium text-ink">{cap(u.stage)}</span>
              <time dateTime={u.at.toISOString()} className="text-mute"> · {fmt.date(u.at)}, {fmt.time(u.at)}</time>
            </p>
            <p className="mt-1 break-words text-[13px] leading-relaxed text-ink-2">{u.message}</p>
          </li>
        ))}
      </ol>
      {updates.length > limit && (
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={cx(GHOST, "-ml-3 mt-3 h-7 text-[12.5px]")}>
          {all ? "Show fewer updates" : `Show ${updates.length - limit} earlier ${updates.length - limit === 1 ? "update" : "updates"}`}
        </button>
      )}
    </>
  );
}

function ActiveIncident({ incident, fmt }: { incident: StatusIncident; fmt: Fmt }) {
  const id = useId();
  return (
    <article aria-labelledby={id} className="rounded-[14px] bg-paper-2 p-4 sm:p-5" style={{ animation: `kit-sp-in .35s ${CURVE}` }}>
      <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
        <StatusMark status={incident.impact} />
        {STATUS[incident.impact].banner}
      </p>
      <h4 id={id} className="mt-2 break-words text-[15px] font-medium tracking-[-0.01em]">{incident.title}</h4>
      {!!incident.components?.length && (
        <p className="mt-1.5 flex flex-wrap items-center gap-1 text-[12px] text-mute">
          Affects
          {incident.components.map((c) => (
            <span key={c} className="rounded-[5px] bg-paper px-1.5 leading-5 text-ink-2">{c}</span>
          ))}
        </p>
      )}
      {incident.updates[0] && <Stages current={incident.updates[0].stage} />}
      <Updates updates={incident.updates} fmt={fmt} />
    </article>
  );
}

function PastIncidents({ incidents, fmt }: { incidents: StatusIncident[]; fmt: Fmt }) {
  const id = useId();
  const groups = new Map<string, { date: Date; items: StatusIncident[] }>();
  for (const inc of incidents) {
    const at = inc.updates[inc.updates.length - 1]?.at;
    if (!at) continue;
    const k = fmt.key(at);
    const g = groups.get(k) ?? { date: at, items: [] };
    g.items.push(inc);
    groups.set(k, g);
  }
  const keys = [...groups.keys()].sort().reverse();
  const [open, setOpen] = useState<string[]>(keys.slice(0, 1));

  return (
    <section aria-labelledby={`${id}-h`} className="mt-8">
      <h4 id={`${id}-h`} className="text-[14px] font-medium">Past incidents</h4>
      {!keys.length ? (
        <p className={EMPTY}>No incidents in this period.</p>
      ) : (
        <ul className="mt-2 divide-y divide-ink/8">
          {keys.map((k, gi) => {
            const g = groups.get(k)!;
            const on = open.includes(k);
            return (
              <li key={k}>
                <h5>
                  <button type="button" aria-expanded={on} aria-controls={`${id}-${gi}`} onClick={() => setOpen((o) => (on ? o.filter((x) => x !== k) : [...o, k]))}
                    className="flex min-h-11 w-full items-center gap-3 rounded-md py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  >
                    <time dateTime={k} className="text-[13px] font-medium text-ink">{fmt.date(g.date)}</time>
                    <span className="flex-1 text-[12.5px] text-mute">{g.items.length} {g.items.length === 1 ? "incident" : "incidents"}</span>
                    <Icon d={CHEVRON} className={cx("h-4 w-4 text-mute transition-transform duration-200", on && "rotate-180")} />
                  </button>
                </h5>
                {on && (
                  <ul id={`${id}-${gi}`} className="flex flex-col gap-2 pb-4" style={{ animation: `kit-sp-in .25s ${CURVE}` }}>
                    {g.items.map((inc) => {
                      const last = inc.updates[0];
                      const start = inc.updates[inc.updates.length - 1];
                      const done = last?.stage === "resolved";
                      return (
                        <li key={inc.id} className="rounded-[12px] bg-paper-2 px-4 py-3">
                          <p className="flex items-start gap-2">
                            <span className="mt-0.5"><StatusMark status={inc.impact} /></span>
                            <span className="min-w-0 break-words text-[13.5px] font-medium">{inc.title}</span>
                          </p>
                          {last && <p className="mt-1 break-words pl-6 text-[12.5px] leading-relaxed text-ink-2">{last.message}</p>}
                          <p className="mt-1.5 pl-6 text-[12px] text-mute">
                            {STATUS[inc.impact].banner}
                            {done && start && last ? ` · Resolved after ${duration(last.at.getTime() - start.at.getTime())}` : last ? ` · ${cap(last.stage)}` : ""}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function emailError(v: string) {
  if (!v.trim()) return "Enter your email address.";
  if (!EMAIL.test(v.trim())) return "Enter an email like name@company.com.";
  return undefined;
}

function Subscribe({ onSubscribe }: { onSubscribe?: (email: string) => Promise<void> | void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const again = useRef(false);

  useEffect(() => {
    if (!done && again.current) input.current?.focus();
  }, [done]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = emailError(value);
    setErr(bad);
    setFailed(false);
    if (bad) return input.current?.focus();
    setBusy(true);
    try {
      await onSubscribe?.(value.trim());
      setDone(value.trim());
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby={`${id}-h`} className={cx("mt-8 rounded-[14px] p-4 sm:p-5", LINE)}>
      <p className="sr-only" role="status" aria-live="polite">{done ? `Subscribed. We sent a confirmation link to ${done}.` : ""}</p>
      <h4 id={`${id}-h`} className="text-[14px] font-medium">Subscribe to updates</h4>
      {done ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3" style={{ animation: `kit-sp-in .3s ${CURVE}` }}>
          <p className="flex min-w-0 items-start gap-2 text-[13px] text-ink-2">
            <StatusMark status="operational" />
            <span className="min-w-0 break-words">
              Check your inbox. We sent a confirmation link to <span className="font-medium text-ink">{done}</span>.
            </span>
          </p>
          <button type="button" onClick={() => ((again.current = true), setDone(null), setValue(""))} className={GHOST}>Use another email</button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="mt-1">
          <p className="text-[12.5px] text-mute">Get an email when we open, update or resolve an incident.</p>
          <label htmlFor={`${id}-email`} className="mt-4 block text-[13px] font-medium">Email</label>
          <div className="mt-1.5 flex flex-col gap-2 @min-[480px]:flex-row">
            <input ref={input} id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} placeholder="e.g. ops@astabyte.com" value={value} aria-invalid={!!err} aria-describedby={`${id}-msg`}
              onChange={(e) => {
                setValue(e.target.value);
                if (err && !emailError(e.target.value)) setErr(undefined);
              }}
              onBlur={() => value && setErr(emailError(value))}
              className={FIELD}
            />
            <button type="submit" disabled={busy} aria-busy={busy || undefined} className={cx(SOLID, "disabled:opacity-70")}>{busy ? "Subscribing…" : "Subscribe"}</button>
          </div>
          <p id={`${id}-msg`} className={cx("mt-1.5 flex min-h-4 items-center gap-1.5 text-[12px]", err || failed ? "font-medium text-ink" : "text-mute")} role={failed ? "alert" : undefined}>
            {(err || failed) && <Icon d={WARN} className="h-3.5 w-3.5 shrink-0" />}
            {err ?? (failed ? "Couldn't subscribe you. Check your connection and try again." : "Only incidents and maintenance. Unsubscribe from any email.")}
          </p>
        </form>
      )}
    </section>
  );
}

const pulse = (i: number) => ({ animation: `kit-sp-pulse 1.6s ease-in-out ${i * 150}ms infinite` });

/**
 * A public status page: overall banner, components with a status word and a day-by-day uptime strip, a range switch,
 * the active incident with its timeline, past incidents by day and an email subscribe form.
 */
export function StatusPage({
  components = [],
  activeIncidents = [],
  pastIncidents = [],
  ranges = [30, 60, 90],
  defaultRange,
  onSubscribe,
  loading,
  error,
  onRetry,
  updatedAt,
  timeZone = "UTC",
  title = "Astabyte status",
  description = "Live status of the Astabyte API, dashboard and edge network.",
  className,
}: StatusPageProps) {
  const id = useId();
  const fmt = useFormat(timeZone);
  const [range, setRange] = useState(defaultRange ?? ranges[ranges.length - 1] ?? 90);
  const overall = components.reduce<ComponentStatus>((w, c) => (RANK.indexOf(c.status) > RANK.indexOf(w) ? c.status : w), "operational");

  return (
    <div className={cx("kit-sp @container w-full text-ink", className)}>
      <style href="asta-status-page" precedence="asta">{KEYFRAMES}</style>

      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0 max-w-[520px]">
          <h3 className="text-[17px] font-medium tracking-[-0.02em]">{title}</h3>
          {description && <p className="mt-1 text-[13px] leading-relaxed text-mute">{description}</p>}
        </div>
        {updatedAt && !loading && !error && (
          <p className="text-[12px] text-mute">
            Updated{" "}
            <time dateTime={updatedAt.toISOString()} className="tabular-nums text-ink-2">{fmt.date(updatedAt)}, {fmt.time(updatedAt)}</time>
          </p>
        )}
      </header>

      {loading ? (
        <div aria-busy="true" aria-label="Loading system status" className="mt-5">
          <div className="h-[60px] rounded-[12px] bg-paper-2" style={pulse(0)} />
          <ul className={cx("mt-6 rounded-[14px] px-4", LINE)}>
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="border-b border-ink/8 py-4 last:border-0" style={pulse(i + 1)}>
                <span className="block h-3 w-28 rounded-full bg-ink/8" />
                <span className="mt-3 block h-8 rounded-[3px] bg-ink/6" />
              </li>
            ))}
          </ul>
        </div>
      ) : error ? (
        <div role="alert" className="mt-5 flex flex-col items-center rounded-[12px] bg-paper-2 px-6 py-10 text-center">
          <Icon d={WARN} className="h-5 w-5 text-ink" />
          <p className="mt-3 text-[14px] font-medium">{error}</p>
          <p className="mt-1 max-w-[340px] text-[12.5px] text-mute">This page couldn&apos;t reach the status service. It doesn&apos;t mean anything is down.</p>
          {onRetry && (
            <button type="button" onClick={onRetry} className={cx(GHOST, "mt-4 bg-paper", LINE)}>Try again</button>
          )}
        </div>
      ) : (
        <>
          <div role="status" style={{ animation: `kit-sp-in .35s ${CURVE}` }} className={cx(
              "mt-5 flex items-center gap-3 rounded-[12px] px-4 py-3.5",
              overall === "operational" && "bg-[color-mix(in_srgb,var(--color-brand)_7%,var(--color-paper))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_30%,transparent)]",
              overall === "outage" && "bg-ink text-paper",
              (overall === "degraded" || overall === "maintenance") && "bg-paper-2")}>
            {overall === "outage" ? (
              <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper text-ink">
                <Icon d={WARN} className="h-4 w-4" />
              </span>
            ) : (
              <StatusMark status={overall} size="lg" />
            )}
            <p className="min-w-0 flex-1 text-[15px] font-medium tracking-[-0.01em]">{STATUS[overall].banner}</p>
            {overall === "degraded" && <span aria-hidden className={cx("hidden h-7 w-16 rounded-[4px] @min-[480px]:block", HATCH)} />}
          </div>

          {activeIncidents.length > 0 && <div className="mt-4 flex flex-col gap-3">{activeIncidents.map((inc) => <ActiveIncident key={inc.id} incident={inc} fmt={fmt} />)}</div>}

          <section aria-labelledby={`${id}-up`} className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 id={`${id}-up`} className="text-[14px] font-medium">Components</h4>
              <fieldset className={cx("flex gap-0.5 rounded-lg bg-paper-2 p-1", NARROW_HIDE)}>
                <legend className="sr-only">Uptime range</legend>
                {ranges.map((r) => (
                  <label key={r} className="relative cursor-pointer">
                    <input type="radio" name={`${id}-range`} value={r} checked={range === r} onChange={() => setRange(r)} className="peer sr-only" />
                    <span className="block h-7 rounded-md px-2.5 text-[12.5px] leading-7 text-mute transition-[background-color,color,box-shadow] duration-150 hover:text-ink peer-checked:bg-paper peer-checked:text-ink peer-checked:shadow-[0_1px_2px_rgb(0_0_0/0.08)] peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50">
                      {r} days
                    </span>
                  </label>
                ))}
              </fieldset>
              <span className={cx("text-[12.5px] text-mute", NARROW_SHOW)}>Last 30 days</span>
            </div>

            {components.length === 0 ? (
              <p className={EMPTY}>No components to show yet.</p>
            ) : (
              <ul className={cx("mt-3 rounded-[14px] px-4 sm:px-5", LINE)}>
                {components.map((c) => {
                  const days = c.days.slice(-range);
                  return (
                    <li key={c.id} className="border-b border-ink/8 py-4 last:border-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="break-words text-[13.5px] font-medium">{c.name}</p>
                          {c.description && <p className="mt-0.5 text-[12px] text-mute">{c.description}</p>}
                        </div>
                        <span className={cx("inline-flex shrink-0 items-center gap-1.5 text-[12.5px]", c.status === "operational" ? "text-ink-2" : "font-medium text-ink")}>
                          <StatusMark status={c.status} />
                          {STATUS[c.status].word}
                        </span>
                      </div>
                      <Strip key={range} name={c.name} days={days} fmt={fmt} />
                      <div className="mt-1.5 flex items-center justify-between gap-2 text-[11.5px] text-mute">
                        <span>
                          <span className={NARROW_HIDE}>{days.length} days ago</span>
                          <span className={NARROW_SHOW}>{Math.min(30, days.length)} days ago</span>
                        </span>
                        <span className="tabular-nums text-ink-2">
                          <span className={NARROW_HIDE}>{uptimeOf(days)}</span>
                          <span className={NARROW_SHOW}>{uptimeOf(days.slice(-30))}</span> uptime
                        </span>
                        <span>Today</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <ul aria-label="Legend" className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-mute">
              {(["operational", "degraded", "outage", "none"] as const).map((s) => (
                <li key={s} className="flex items-center gap-1.5">
                  <span aria-hidden className="flex h-3.5 w-2 items-end">
                    <span className={cx("w-full rounded-[1.5px]", STATUS[s].bar)} />
                  </span>
                  {STATUS[s].word}
                </li>
              ))}
            </ul>
          </section>

          <PastIncidents incidents={pastIncidents} fmt={fmt} />
        </>
      )}

      <Subscribe onSubscribe={onSubscribe} />
    </div>
  );
}

export default StatusPage;
