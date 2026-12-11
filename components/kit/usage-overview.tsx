"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/kit/button";
import { Input } from "@/components/kit/input";
import { SegmentedControl } from "@/components/kit/segmented-control";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

export interface UsageMeter {
  id: string;
  label: string;
  unit?: string;
  used: number;
  included: number;
  /** Price past the included amount: `amount` for every `per` units. */
  overage?: { amount: number; per: number };
  /** False for levels like seats or storage, which don't add up over the period. Default true. */
  cumulative?: boolean;
  compact?: boolean;
  daily: number[];
  /** Percent of included. */
  alertAt?: number | null;
}

export interface UsagePeriod {
  id: string;
  start: Date;
  days: number;
  /** Days that have passed. Equal to `days` once closed. */
  elapsed: number;
  meters: UsageMeter[];
}

export interface UsagePlan {
  name: string;
  price: number;
  /** Plan to suggest when a meter goes over. */
  upgradeTo?: string;
}

export interface UsageOverviewProps {
  plan: UsagePlan;
  /** Newest first: this month, last month, then older. */
  periods?: UsagePeriod[];
  defaultPeriod?: number;
  currency?: string;
  onPeriodChange?: (period: UsagePeriod, index: number) => void;
  /** Save an alert, null removes it. Reject to show an error. */
  onSaveAlert?: (meterId: string, threshold: number | null) => Promise<void> | void;
  onUpgrade?: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  title?: string;
  description?: ReactNode;
  className?: string;
}

// Formatters are built once, never per render.
const fmts = new Map<string, Intl.NumberFormat>();
const nf = (key: string, o: Intl.NumberFormatOptions) => {
  let f = fmts.get(key);
  if (!f) fmts.set(key, (f = new Intl.NumberFormat("en-US", o)));
  return f;
};
const NUM = nf("n", { maximumFractionDigits: 1 });
const COMPACT = nf("c", { notation: "compact", maximumFractionDigits: 1 });
const money = (n: number, cur: string) => nf(cur, { style: "currency", currency: cur }).format(n);
const DAYF = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const dayOf = (p: UsagePeriod, i: number) => DAYF.format(new Date(p.start.getTime() + i * 86_400_000));
const rangeOf = (p: UsagePeriod) => `${dayOf(p, 0)} – ${dayOf(p, p.days - 1)}`;

const KEYFRAMES = `@keyframes kit-uo-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes kit-uo-bar { from { opacity: 0; transform: scaleY(.06) } }
@keyframes kit-uo-fill { from { transform: scaleX(.02) } }
@keyframes kit-uo-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .kit-uo, .kit-uo * { animation-duration: 0s !important; animation-delay: 0s !important; transition-duration: 0s !important } }`;

const ROW = "@2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.5fr)_160px]";
const PANEL = "rounded-[12px] bg-paper-2";
const RAISED = "rounded-[12px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]";
const SM = "h-3.5 w-3.5 shrink-0";
const pulse = (ms = 0) => ({ animation: `kit-uo-pulse 1.6s ease-in-out ${ms}ms infinite` });
const rise = (s = 0.35) => ({ animation: `kit-uo-in ${s}s ${CURVE}` });

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);
const OK = "M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18ZM8.5 12.5l2.5 2.5 4.5-5";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";
const OVER = "M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18ZM12 16V8M8.5 11.5 12 8l3.5 3.5";
const BELL = "M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15ZM10 20.5a2 2 0 0 0 4 0";

const amount = (m: UsageMeter, n: number) => `${(m.compact ? COMPACT : NUM).format(n)}${m.unit ? ` ${m.unit}` : ""}`;
const cost = (m: UsageMeter, used: number) => (m.overage ? (Math.max(0, used - m.included) / m.overage.per) * m.overage.amount : 0);
/** Counts are projected from the pace so far; levels stay where they are. */
const forecastOf = (m: UsageMeter, p: UsagePeriod) => (m.cumulative === false || p.elapsed >= p.days || p.elapsed <= 0 ? m.used : (m.used / p.elapsed) * p.days);

type Tone = "ok" | "warn" | "over";
function statusOf(m: UsageMeter, cur: string) {
  const pct = m.included > 0 ? m.used / m.included : 0;
  const tone: Tone = pct > 1 ? "over" : pct >= 0.8 ? "warn" : "ok";
  return {
    tone,
    label: tone === "over" ? "Over limit" : tone === "warn" ? `${Math.floor(pct * 100)}% used` : "On track",
    extra: tone === "over" && m.overage ? `+${money(cost(m, m.used), cur)}` : "",
  };
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return ([1, 2, 2.5, 5, 10].find((s) => s * p >= v) ?? 10) * p;
}

/** The tick marks the included amount. Past it the fill turns hatched. */
function Bar({ m, over }: { m: UsageMeter; over: boolean }) {
  const scale = Math.max(m.included * 1.25, m.used * 1.04, 1);
  const tick = (m.included / scale) * 100;
  const move = { transition: `transform .6s ${CURVE}` };
  return (
    <span aria-hidden className="relative block h-2 w-full rounded-full bg-ink/8">
      <span className="absolute inset-0 origin-left rounded-full bg-brand" style={{ ...move, animation: `kit-uo-fill .9s ${CURVE}`, transform: `scaleX(${Math.min(m.used, m.included) / scale})` }} />
      {over && <span className="absolute inset-y-0 origin-left" style={{ ...move, animation: `kit-uo-fill .5s ${CURVE} .5s backwards`, left: `${tick}%`, width: `${100 - tick}%`, transform: `scaleX(${(m.used - m.included) / (scale - m.included)})`, backgroundImage: "repeating-linear-gradient(115deg,var(--color-brand) 0 3px,color-mix(in srgb,var(--color-brand) 35%,transparent) 3px 6px)" }} />}
      <span className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-ink" style={{ left: `${tick}%` }} />
    </span>
  );
}

function StatusWord({ tone, label, extra }: { tone: Tone; label: string; extra?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px]", tone === "ok" ? "text-ink-2" : "font-medium text-ink")}>
      <Icon d={tone === "ok" ? OK : tone === "warn" ? WARN : OVER} className={cx(SM, tone === "over" && "text-brand")} />
      {label}
      {extra && <span className="tabular-nums text-ink-2">{extra}</span>}
    </span>
  );
}

function Tile({ label, value, sub, loading }: { label: string; value: ReactNode; sub: ReactNode; loading?: boolean }) {
  return (
    <div className={cx(RAISED, "min-w-0 px-4 py-3.5")}>
      <p className="text-[12px] text-mute">{label}</p>
      {loading ? (
        <span className="mt-1.5 block h-[38px]" style={pulse()}>
          <span className="block h-5 w-24 rounded-full bg-ink/8" /><span className="mt-2 block h-3 w-32 rounded-full bg-ink/6" /></span>
      ) : (
        <>
          <p key={String(value)} className="mt-0.5 truncate text-[21px] font-medium tracking-[-0.025em] tabular-nums" style={rise(0.45)}>{value}</p>
          <p className="truncate text-[12px] text-ink-2">{sub}</p>
        </>
      )}
    </div>
  );
}

/** Daily usage in plain SVG. Hover a day or use the arrow keys. */
function DailyChart({ m, p, sum }: { m: UsageMeter; p: UsagePeriod; sum: string }) {
  const n = p.days;
  const [active, setActive] = useState<number | null>(null);
  // The tooltip stays where it was while it fades out.
  const [at, setAt] = useState(0);
  if (active !== null && active !== at) setAt(active);
  const [said, setSaid] = useState("");
  const level = m.cumulative === false;
  const perDay = level ? m.included : m.included / n;
  const top = niceMax(Math.max(perDay, ...m.daily) * 1.1);
  const H = 160;
  const W = 20;
  const y = (v: number) => H - (v / top) * H;
  const short = (v: number) => (m.compact || v >= 10_000 ? COMPACT : NUM).format(v);
  const describe = (i: number) => {
    const v = m.daily[i];
    if (i >= p.elapsed || v === undefined) return ["No data yet", dayOf(p, i)];
    return [amount(m, v), `${dayOf(p, i)}, ${perDay > 0 ? Math.round((v / perDay) * 100) : 0}% of the daily ${level ? "limit" : "pace"}`];
  };
  const last = Math.max(0, Math.min(n, p.elapsed) - 1);
  const onKey = (e: KeyboardEvent) => {
    const cur = active ?? last + 1;
    const k = e.key;
    const next = k === "ArrowLeft" ? cur - 1 : k === "ArrowRight" ? (active ?? -1) + 1 : k === "Home" ? 0 : k === "End" ? last : k === "Escape" ? -1 : null;
    if (next === null) return;
    e.preventDefault();
    if (next < 0) return setActive(null);
    const i = Math.min(last, next);
    setActive(i);
    setSaid(describe(i).join(", "));
  };
  const ticks = [0, 7, 14, 21, n - 1].filter((d, i, a) => d < n && a.indexOf(d) === i && (d === n - 1 || n - 1 - d > 3));
  const shift = at < 3 ? -12 : at > n - 4 ? -88 : -50;
  const follow = { transform: `translateX(${(at / n) * 100}%)`, opacity: active === null ? 0 : 1 };
  const glide = "pointer-events-none absolute inset-x-0 transition-[transform,opacity] duration-200 ease-[cubic-bezier(.16,1,.3,1)]";

  return (
    <div className="mt-3 flex gap-2">
      <div aria-hidden className="relative h-[160px] w-10 shrink-0 text-right text-[11px] tabular-nums text-mute">
        {[top, top / 2, 0].map((v, i) => (
          <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: `${i * 50}%` }}>{short(v)}</span>
        ))}
      </div>
      {/* The padding on top leaves room for the tooltip inside the scroller. */}
      <div className="-mt-14 min-w-0 flex-1 overflow-x-auto overscroll-x-contain pb-1 pt-14">
        <div tabIndex={0} role="group" aria-roledescription="chart" aria-label={`${m.label} per day. ${sum} Arrow keys move between days.`} onKeyDown={onKey} onBlur={() => setActive(null)} onPointerLeave={() => setActive(null)} className="relative min-w-[440px] rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-4 focus-visible:ring-offset-paper-2">
          <div aria-hidden className={cx(glide, "top-0 h-[160px]")} style={follow}><span className="absolute inset-y-0 left-0 rounded-md bg-ink/6" style={{ width: `${100 / n}%` }} /></div>
          <svg viewBox={`0 0 ${n * W} ${H}`} preserveAspectRatio="none" className="relative block h-[160px] w-full overflow-visible" aria-hidden>
            {[0, 0.5, 1].map((t) => <line key={t} x1="0" x2={n * W} y1={H * t} y2={H * t} stroke="currentColor" className="text-ink/8" vectorEffect="non-scaling-stroke" />)}
            <g>
              {Array.from({ length: n }, (_, i) => {
                const v = m.daily[i];
                const future = i >= p.elapsed || v === undefined;
                const h = future ? 2 : Math.max(2, H - y(v));
                const pace = Math.max(y(perDay), H - h);
                return (
                  <g key={i} className="text-brand" opacity={active !== null && active !== i ? 0.5 : 1} style={{ transformBox: "fill-box", transformOrigin: "bottom", transition: "opacity .15s", animation: future ? undefined : `kit-uo-bar .7s ${CURVE} ${i * 22}ms backwards` }}>
                    <rect x={i * W + 3} width={W - 6} y={H - h} height={h} rx="2.5" className={future ? "fill-ink/10" : "fill-current"} />
                    {!future && <rect x={i * W + 3} width={W - 6} y={pace} height={H - pace} rx={pace > H - h ? 0 : 2.5} style={{ fill: "color-mix(in srgb, currentColor 45%, var(--color-paper-2))" }} />}
                  </g>
                );
              })}
            </g>
            <line x1="0" x2={n * W} y1={y(perDay)} y2={y(perDay)} stroke="currentColor" strokeDasharray="4 4" className="text-ink/60" vectorEffect="non-scaling-stroke" />
            {Array.from({ length: n }, (_, i) => <rect key={i} x={i * W} width={W} height={H} fill="transparent" onPointerEnter={() => setActive(i)} />)}
          </svg>
          <span aria-hidden className="pointer-events-none absolute right-0 -translate-y-full rounded bg-paper-2/90 px-1 text-[11px] text-ink-2" style={{ top: `${(y(perDay) / H) * 100}%` }}>{level ? "Included" : "Daily pace"} {short(perDay)}</span>
          <div aria-hidden className={cx(glide, "bottom-full mb-1.5 h-11")} style={follow}>
            <div className="absolute bottom-0 whitespace-nowrap rounded-lg bg-paper px-2.5 py-1.5 text-[12px] tabular-nums shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_8px_20px_-8px_rgb(0_0_0/0.35)]" style={{ left: `${50 / n}%`, transform: `translateX(${shift}%)` }}>
              <span className="block font-medium">{describe(at)[0]}</span><span className="block text-[11.5px] text-mute">{describe(at)[1]}</span></div>
          </div>
          <div aria-hidden className="relative mt-1.5 h-4 text-[11px] text-mute">
            {ticks.map((d) => (
              <span key={d} className={cx("absolute whitespace-nowrap", d === n - 1 ? "-translate-x-full" : d > 0 && "-translate-x-1/2")} style={{ left: `${d === n - 1 ? 100 : d ? ((d + 0.5) / n) * 100 : 0}%` }}>{dayOf(p, d)}</span>
            ))}
          </div>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </div>
  );
}

const Notice = ({ icon, title, text, children, alert }: { icon: string; title: string; text: string; children?: ReactNode; alert?: boolean }) => (
  <div role={alert ? "alert" : undefined} className={cx(PANEL, "flex flex-col items-center px-6 py-12 text-center")} style={rise(0.4)}>
    <span className="grid h-11 w-11 place-items-center rounded-[12px] bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-brand"><Icon d={icon} className="h-5 w-5" /></span>
    <p className="mt-4 text-[14px] font-medium">{title}</p>
    <p className="mt-1 max-w-[340px] text-[12.5px] text-mute">{text}</p>{children}</div>
);

/**
 * Metered usage for a SaaS plan: period switcher, days left and forecast, a row per meter with a limit tick and a
 * word status, a daily chart and an alert per meter. Prompts an upgrade when a meter goes over.
 */
export function UsageOverview({
  plan,
  periods = [],
  defaultPeriod = 0,
  currency = "USD",
  onPeriodChange,
  onSaveAlert,
  onUpgrade,
  loading,
  error,
  onRetry,
  title = "Usage",
  description = "What your workspace used this billing period, and what it will cost.",
  className,
}: UsageOverviewProps) {
  const [pi, setPi] = useState(Math.min(defaultPeriod, Math.max(0, periods.length - 1)));
  const [picked, setPicked] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<Record<string, number | null>>(() => Object.fromEntries(periods.flatMap((p) => p.meters).map((m) => [m.id, m.alertAt ?? null])));
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [tick, setTick] = useState(0);
  const focusTo = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!focusTo.current) return;
    root.current?.querySelector<HTMLElement>(`[data-uo-focus="${focusTo.current}"]`)?.focus();
    focusTo.current = null;
  }, [tick]);
  const focus = (k: string) => {
    focusTo.current = k;
    setTick((t) => t + 1);
  };

  const period = periods[pi];
  const meters = period?.meters ?? [];
  const sel = meters.find((m) => m.id === picked) ?? meters.find((m) => m.used > m.included) ?? meters[0];
  const closed = !!period && period.elapsed >= period.days;
  const overs = meters.filter((m) => m.used > m.included);
  const overage = period ? meters.reduce((s, m) => s + cost(m, forecastOf(m, period)), 0) : 0;
  const busy = loading || !!error;
  const empty = !busy && meters.length === 0;
  const left = period ? period.days - period.elapsed : 0;

  const go = (i: number) => {
    if (i < 0 || i >= periods.length || i === pi) return;
    setPi(i);
    setEditing(null);
    onPeriodChange?.(periods[i], i);
    setStatus(`Showing ${rangeOf(periods[i])}.`);
  };

  const check = (v: string) => {
    const n = Number(v);
    return v.trim() === "" || !Number.isInteger(n) || n < 1 || n > 200 ? "Enter a whole number from 1 to 200." : null;
  };
  const openAlert = (m: UsageMeter) => {
    setEditing(m.id);
    setDraft(String(alerts[m.id] ?? 80));
    setFieldError(null);
    setSaveError(null);
    focus(`in-${m.id}`);
  };
  const closeAlert = (mid: string) => {
    setEditing(null);
    focus(`bell-${mid}`);
  };
  const save = async (e: FormEvent, m: UsageMeter, remove = false) => {
    e.preventDefault();
    const err = remove ? null : check(draft);
    setFieldError(err);
    if (err) return focus(`in-${m.id}`);
    const value = remove ? null : Number(draft);
    setSaving(true);
    setSaveError(null);
    try {
      await onSaveAlert?.(m.id, value);
      setAlerts((a) => ({ ...a, [m.id]: value }));
      setStatus(value === null ? `Alert for ${m.label} removed.` : `Alert saved. We'll email you when ${m.label} reaches ${value}%.`);
      closeAlert(m.id);
    } catch {
      setSaveError("Couldn't save the alert. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={root} className={cx("kit-uo @container w-full text-ink", className)}>
      <style href="asta-usage-overview" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">{status}</p>

      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-[440px]">
          <h3 className="text-[17px] font-medium tracking-[-0.02em]">{title}</h3>
          {description && <p className="mt-1 text-[13px] leading-relaxed text-mute">{description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div inert={busy} className={cx(busy && "opacity-45")}>
            <SegmentedControl size="sm" label="Billing period" value={String(Math.min(pi, 2))} onChange={(v) => go(Number(v))} segments={["This month", "Last month", "Older"].slice(0, pi > 1 ? 3 : periods.length > 1 ? 2 : 1).map((label, i) => ({ value: String(i), label }))} />
          </div>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="xs" iconOnly aria-label="Previous period" disabled={busy || pi >= periods.length - 1} onClick={() => go(pi + 1)}><Icon d="M14.5 6l-6 6 6 6" /></Button>
            <span className="min-w-[104px] text-center text-[12.5px] tabular-nums text-ink-2">{period ? rangeOf(period) : "No period"}</span>
            <Button variant="ghost" size="xs" iconOnly aria-label="Next period" disabled={busy || pi <= 0} onClick={() => go(pi - 1)}><Icon d="M9.5 6l6 6-6 6" /></Button>
          </div>
        </div>
      </header>

      <div className="mt-5 grid gap-2 @min-[560px]:grid-cols-3">
        <Tile loading={loading} label="Plan" value={plan.name} sub={`${money(plan.price, currency)} per month`} />
        <Tile loading={loading} label={closed ? "Period" : "Days left"} value={!period ? "None" : closed ? "Closed" : `${left} ${left === 1 ? "day" : "days"}`} sub={!period ? "No usage yet" : closed ? `Ended ${dayOf(period, period.days - 1)}` : `Resets ${dayOf(period, period.days)}`} />
        <Tile loading={loading} label={closed ? "Total" : "Forecast"} value={money(plan.price + overage, currency)} sub={overage > 0 ? `Plan + ${money(overage, currency)} overage` : closed ? "No overage" : "No overage expected"} />
      </div>

      {!busy && overs.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-[color-mix(in_srgb,var(--color-brand)_6%,var(--color-paper))] px-4 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_35%,transparent)]" style={rise()}>
          <p className="flex min-w-0 flex-1 basis-64 items-start gap-2 text-[13px]">
            <Icon d={OVER} className="mt-px h-4 w-4 shrink-0 text-brand" />
            <span>
              <b className="font-medium">{overs.map((m) => m.label).join(", ")}</b> {closed ? "went" : overs.length > 1 ? "are" : "is"} over the plan limit.
              {plan.upgradeTo && <span className="text-ink-2"> {plan.upgradeTo} includes more of each.</span>}
            </span>
          </p>
          {onUpgrade && <Button variant="accent" size="sm" onClick={onUpgrade}>Upgrade plan</Button>}
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <ul aria-busy="true" aria-label="Loading usage" className="flex flex-col gap-2 @2xl:gap-0.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <li key={i} className={cx(PANEL, "grid h-[112px] content-center gap-4 px-4 @2xl:h-[64px] @2xl:items-center @2xl:bg-transparent", ROW)} style={pulse(i * 120)}>
                <span className="h-3 w-32 rounded-full bg-ink/8" />
                <span className="h-2 w-full rounded-full bg-ink/8" />
                <span className="hidden h-3 w-20 rounded-full bg-ink/8 @2xl:block" />
              </li>
            ))}
          </ul>
        ) : error ? (
          <Notice alert icon={WARN} title={error} text="Your plan and limits didn't change.">
            {onRetry && <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">Try again</Button>}
          </Notice>
        ) : empty ? (
          <Notice icon="M4 20h16M7 16v-4M12 16V8M17 16v-7" title="No usage in this period" text="Usage shows up here a few minutes after your first request.">
            {pi > 0 && <Button variant="outline" size="sm" onClick={() => go(0)} className="mt-4">Show this month</Button>}
          </Notice>
        ) : (
          <>
            <ul aria-label={`Meters, ${period ? rangeOf(period) : ""}`} className="flex flex-col gap-2 @2xl:gap-0.5">
              {meters.map((m) => {
                const s = statusOf(m, currency);
                const on = sel?.id === m.id;
                const alert = alerts[m.id];
                const open = editing === m.id;
                return (
                  <li key={`${period!.id}-${m.id}`} className={cx("rounded-[12px] transition-colors duration-200 @2xl:rounded-[10px]", on ? "bg-[color-mix(in_srgb,var(--color-brand)_9%,transparent)]" : open ? "bg-paper-2" : "bg-paper-2 @2xl:bg-transparent @2xl:hover:bg-ink/4")} style={rise()}>
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 p-1.5 @2xl:grid-cols-[minmax(0,1fr)_92px] @2xl:items-center">
                      <button type="button" aria-pressed={on} aria-controls={`${id}-chart`} onClick={() => { setPicked(m.id); setStatus(`Showing ${m.label} per day.`); }} className={cx("col-span-2 col-start-1 row-start-1 grid min-w-0 items-center gap-x-4 gap-y-2.5 rounded-lg px-2.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50 @2xl:col-span-1 @2xl:min-h-[52px] @2xl:py-1.5", ROW)}>
                        <span className="min-w-0 pr-24 @2xl:pr-0">
                          <span className="block truncate text-[13.5px] font-medium" title={m.label}>{m.label}</span><span className="block truncate text-[12px] text-mute">{m.overage ? `Then ${money(m.overage.amount, currency)} per ${COMPACT.format(m.overage.per)}${m.unit ? ` ${m.unit}` : ""}` : "Hard limit"}</span></span>
                        <span className="flex min-w-0 flex-col gap-1.5">
                          <span className="flex items-baseline justify-between gap-2 text-[12.5px] tabular-nums">
                            <span className="truncate">
                              <span className="font-medium">{amount(m, m.used)}</span><span className="text-mute"> of {amount(m, m.included)}</span></span>
                            {!closed && m.cumulative !== false && <span className="shrink-0 text-[11.5px] text-mute">Forecast {amount(m, forecastOf(m, period!))}</span>}
                          </span>
                          <Bar m={m} over={s.tone === "over"} />
                        </span>
                        <StatusWord {...s} /><span className="sr-only">. Daily chart</span></button>
                      <div className="col-start-2 row-start-1 p-1 @2xl:justify-self-end">
                        <Button variant="ghost" size="xs" iconLeft={<Icon d={BELL} />} data-uo-focus={`bell-${m.id}`} aria-expanded={open} aria-controls={`${id}-a-${m.id}`} aria-label={alert != null ? `Alert for ${m.label} at ${alert}%. Change alert` : `Set alert for ${m.label}`} disabled={closed} onClick={() => (open ? closeAlert(m.id) : openAlert(m))} className={cx(alert != null && "!text-ink")}>{alert != null ? `At ${alert}%` : "Set alert"}</Button>
                      </div>
                    </div>
                    {open && (
                      <form id={`${id}-a-${m.id}`} noValidate onSubmit={(e) => save(e, m)} onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), closeAlert(m.id))} className="mx-1.5 mb-1.5 flex flex-wrap items-end gap-x-4 gap-y-3 rounded-lg bg-paper p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]" style={rise(0.25)}>
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor={`${id}-t-${m.id}`} className="text-[13px] font-medium">Alert me at</label>
                          <Input size="sm" iconRight={<span className="text-[13px]">%</span>} state={fieldError ? "error" : "default"} className="!w-24 tabular-nums" id={`${id}-t-${m.id}`} data-uo-focus={`in-${m.id}`} name="threshold" type="number" inputMode="numeric" autoComplete="off" min={1} max={200} step={1} value={draft} aria-invalid={!!fieldError} aria-describedby={`${id}-m-${m.id}`} onChange={(e) => setDraft(e.target.value)} onBlur={(e) => setFieldError(check(e.target.value))} />
                        </div>
                        <p id={`${id}-m-${m.id}`} className={cx("flex min-h-9 min-w-0 flex-1 basis-48 items-center gap-1.5 text-[12px]", fieldError ? "font-medium" : "text-mute")}>
                          {fieldError && <Icon d={WARN} className={SM} />}
                          {fieldError ?? `of ${amount(m, m.included)}. We email the workspace owners once.`}
                        </p>
                        <div className="ml-auto flex gap-2">
                          {alert != null && <Button variant="ghost" size="sm" disabled={saving} onClick={(e) => save(e, m, true)}>Remove alert</Button>}
                          <Button type="submit" variant="accent" size="sm" loading={saving}>Save alert</Button>
                        </div>
                        {saveError && (
                          <p role="alert" className="flex w-full items-center gap-2 text-[12.5px] font-medium">
                            <Icon d={WARN} className={SM} />
                            {saveError}
                          </p>
                        )}
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>

            {sel && period && (
              <section id={`${id}-chart`} aria-labelledby={`${id}-ct`} className={cx(PANEL, "mt-5 p-4 pt-3.5 sm:p-5 sm:pt-4")}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h4 id={`${id}-ct`} className="text-[14px] font-medium">{sel.label} per day</h4>
                  <p className="text-[12px] tabular-nums text-ink-2">
                    <span className="mr-1.5 inline-block w-4 border-t border-dashed border-ink/60 align-middle" aria-hidden />
                    {sel.cumulative === false ? "Included limit" : "Daily pace that stays within the plan"}
                  </p>
                </div>
                <DailyChart key={`${period.id}-${sel.id}`} m={sel} p={period} sum={`${amount(sel, sel.used)} of ${amount(sel, sel.included)} ${sel.cumulative === false ? "now" : `over ${Math.min(period.elapsed, period.days)} days`}.`} />
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default UsageOverview;
