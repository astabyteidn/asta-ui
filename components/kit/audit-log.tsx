"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { buttonClass, Spinner } from "@/components/kit/button";
import { ClipboardButton } from "@/components/kit/copy-button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

export type AuditCategory = "members" | "billing" | "security" | "api";
export type AuditRange = "24h" | "7d" | "30d";

export interface AuditActor {
  name: string;
  email?: string;
  /** Photo URL. Initials show without one. */
  avatar?: string;
  /** "api" (a key) and "system" get an icon instead of initials. */
  kind?: "user" | "api" | "system";
}

export interface AuditChange {
  field: string;
  /** null or empty means the field had no value. */
  before?: string | null;
  after?: string | null;
}

export interface AuditEvent {
  id: string;
  at: Date;
  actor: AuditActor;
  category: AuditCategory;
  /** The verb phrase after the actor, e.g. "changed the role of". */
  action: string;
  /** What it acted on, shown in bold, e.g. "Bima Saputra". */
  target?: string;
  /** The rest of the sentence, e.g. "to Admin". */
  detail?: string;
  ip?: string;
  location?: string;
  changes?: AuditChange[];
}

export interface AuditFilters {
  query: string;
  /** Actor name, or null for everyone. */
  actor: string | null;
  /** Empty means every type. */
  categories: AuditCategory[];
  range: AuditRange;
}

export interface AuditLogProps {
  defaultEvents?: AuditEvent[];
  /** Fetch the next, older page. Reject to show an inline retry. */
  onLoadMore?: () => Promise<{ events: AuditEvent[]; hasMore?: boolean }> | { events: AuditEvent[]; hasMore?: boolean };
  /** Whether an older page exists. */
  hasMore?: boolean;
  /** Gets the matching events. Leave out to download a CSV file. */
  onExport?: (events: AuditEvent[], filters: AuditFilters) => void | Promise<void>;
  /** For server-side filtering. Loaded events filter locally too. */
  onFiltersChange?: (filters: AuditFilters) => void;
  defaultRange?: AuditRange;
  /** Shows placeholder rows in the final layout. */
  loading?: boolean;
  /** Load error, shown instead of the list. */
  error?: string | null;
  onRetry?: () => void;
  /** Height of the scrolling list. null lets the page scroll. */
  maxHeight?: number | string | null;
  /** Override "now" for relative times and ranges. */
  now?: Date;
  title?: string;
  description?: ReactNode;
  className?: string;
}

const CATEGORIES: { value: AuditCategory; label: string; icon: string }[] = [
  { value: "members", label: "Members", icon: "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7M3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3 5.5" },
  { value: "billing", label: "Billing", icon: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M7 15h3" },
  { value: "security", label: "Security", icon: "M12 3l7 3v5c0 4.5-3 8-7 10c-4-2-7-5.5-7-10V6zM9 12l2 2 4-4" },
  { value: "api", label: "API", icon: "M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" },
];
const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.value, c])) as Record<AuditCategory, (typeof CATEGORIES)[number]>;

const DAY = 86_400_000;
const RANGES: { value: AuditRange; label: string; ms: number }[] = [
  { value: "24h", label: "24 h", ms: DAY },
  { value: "7d", label: "7 days", ms: 7 * DAY },
  { value: "30d", label: "30 days", ms: 30 * DAY },
];

const KEYFRAMES = `@keyframes kit-al-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes kit-al-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .kit-al, .kit-al * { animation-duration: 0s !important; transition-duration: 0s !important } }`;

const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const SOLID = buttonClass({ size: "sm" });
const OUTLINE = buttonClass({ variant: "outline", size: "sm" });
const GHOST_XS = buttonClass({ variant: "ghost", size: "xs" });
const CONTROL = `h-9 w-full rounded-lg bg-paper text-[16px] text-ink outline-none transition-shadow duration-200 placeholder:text-mute disabled:opacity-45 sm:text-[13.5px] ${LINE} focus-within:!shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]`;
const COLS = "@2xl:grid-cols-[28px_minmax(0,1fr)_96px_minmax(0,168px)_76px_16px]";

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const SEARCH = "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4-4";
const DOWNLOAD = "M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14";
const CHEVRON = "M9 6l6 6-6 6";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const ARROW = "M5 12h14M13 6l6 6-6 6";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";
const LIST = "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01";
const KEY = "M4 15a4 4 0 1 0 8 0a4 4 0 1 0-8 0M10.8 12.2l8.7-8.7M16.5 6.5l2.5 2.5M14 9l2 2";
const BOLT = "M13 3 5 14h6l-1 7 8-11h-6z";

// Client-only clock: null on the server, so no time zone leaks into the markup.
let firstSeen: number | null = null;
const noop = () => () => {};
const clientNow = () => (firstSeen ??= Date.now());

function ago(d: Date, now: Date) {
  const s = Math.max(0, (now.getTime() - d.getTime()) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
const full = (d: Date) => d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "medium" });
function dayLabel(d: Date, now: Date) {
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(now) - start(d)) / DAY);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", ...(d.getFullYear() !== now.getFullYear() && { year: "numeric" }) });
}
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
const count = (n: number) => `${n} ${n === 1 ? "event" : "events"}`;
const sentence = (e: AuditEvent) => [e.actor.name, e.action, e.target, e.detail].filter(Boolean).join(" ");

/** One CSV line per event, quoted where needed. */
export function auditToCsv(events: AuditEvent[]) {
  const q = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = ["id", "time", "actor", "email", "type", "action", "target", "detail", "ip", "location"];
  const rows = events.map((e) => [e.id, e.at.toISOString(), e.actor.name, e.actor.email, e.category, e.action, e.target, e.detail, e.ip, e.location].map(q).join(","));
  return [head.join(","), ...rows].join("\n");
}

function download(events: AuditEvent[]) {
  const url = URL.createObjectURL(new Blob([auditToCsv(events)], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `audit-log-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Avatar({ actor }: { actor: AuditActor }) {
  const base = "grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full text-[11px] font-medium";
  if (actor.avatar) return <img src={actor.avatar} alt="" width={28} height={28} loading="lazy" className={cx(base, "object-cover")} />;
  if (actor.kind === "api" || actor.kind === "system")
    return (
      <span aria-hidden className={cx(base, "bg-paper text-ink-2", LINE)}>
        <Icon d={actor.kind === "api" ? KEY : BOLT} className="h-3.5 w-3.5" />
      </span>
    );
  return (
    <span aria-hidden className={cx(base, "bg-ink/7 text-ink-2")}>
      {initials(actor.name)}
    </span>
  );
}

const PILL = "min-w-0 break-words rounded-[5px] px-1.5 leading-6";

/** The expanded row: a before and after per changed field, plus the raw facts. */
function Details({ e, id, labelledBy, onClose }: { e: AuditEvent; id: string; labelledBy: string; onClose: () => void }) {
  const changes = e.changes ?? [];
  return (
    <div
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      onKeyDown={(ev) => ev.key === "Escape" && (ev.preventDefault(), ev.stopPropagation(), onClose())}
      className={cx("mx-2 mb-2 rounded-[10px] bg-paper p-4 @2xl:ml-[52px] @2xl:mr-3 @2xl:mb-3", LINE)}
      style={{ animation: `kit-al-in .25s ${CURVE}` }}
    >
      <p className="text-[12px] font-medium text-ink-2">{changes.length ? `Changed ${changes.length === 1 ? "field" : `${changes.length} fields`}` : "An action, no fields changed"}</p>
      {changes.length > 0 && (
        <ul className="mt-2 flex flex-col gap-2">
          {changes.map((c) => (
            <li key={c.field} className="grid gap-1.5 text-[12.5px] @md:grid-cols-[140px_minmax(0,1fr)] @md:items-center">
              <span className="text-mute">{c.field}</span>
              <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                <del className={cx(PILL, "bg-ink/5 text-ink-2 decoration-ink/40")}>
                  <span aria-hidden>− </span>
                  <span className="sr-only">Before: </span>
                  {c.before || <span className="text-mute">Not set</span>}
                </del>
                <Icon d={ARROW} className="h-3.5 w-3.5 shrink-0 text-mute" />
                <ins className={cx(PILL, "bg-[color-mix(in_srgb,var(--color-brand)_10%,var(--color-paper))] font-medium text-ink no-underline")}>
                  <span aria-hidden>+ </span>
                  <span className="sr-only">After: </span>
                  {c.after || <span className="text-mute">Not set</span>}
                </ins>
              </span>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-4 grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 border-t border-ink/8 pt-3 text-[12.5px] @md:grid-cols-[140px_minmax(0,1fr)]">
        <dt className="text-mute">Event ID</dt>
        <dd className="flex min-w-0 items-center gap-1">
          <code className="truncate font-mono text-[12px] text-ink">{e.id}</code>
          <ClipboardButton value={e.id} size="sm" aria-label={`Copy event ID ${e.id}`} />
        </dd>
        <dt className="text-mute">Time</dt>
        <dd className="tabular-nums text-ink-2">
          <time dateTime={e.at.toISOString()}>{full(e.at)}</time>
        </dd>
        {(
          [
            ["Actor", e.actor.email, "truncate"],
            ["IP address", e.ip, "font-mono text-[12px]"],
            ["Location", e.location, ""],
          ] as const
        ).map(([k, v, c]) => v && [<dt key={k} className="text-mute">{k}</dt>, <dd key={`${k}v`} className={cx("text-ink-2", c)}>{v}</dd>])}
      </dl>
    </div>
  );
}

function Row({ e, id, clock, open, onToggle, onClose }: { e: AuditEvent; id: string; clock: Date; open: boolean; onToggle: () => void; onClose: () => void }) {
  const cat = CAT[e.category];
  const where = [e.ip, e.location].filter(Boolean).join(" · ");
  return (
    <li className={cx("rounded-[12px] transition-colors duration-200 @2xl:rounded-[10px]", open ? "bg-paper-2" : "bg-paper-2 @2xl:bg-transparent @2xl:hover:bg-paper-2/60")} style={{ animation: `kit-al-in .35s ${CURVE}` }}>
      <button
        type="button"
        id={`${id}-r-${e.id}`}
        data-al-row
        data-al-focus={`row-${e.id}`}
        aria-expanded={open}
        aria-controls={`${id}-d-${e.id}`}
        onClick={onToggle}
        className={cx("grid w-full grid-cols-[28px_minmax(0,1fr)_16px] items-start gap-x-3 gap-y-2 rounded-[inherit] p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 @2xl:items-center @2xl:py-2.5", COLS)}
      >
        <Avatar actor={e.actor} />
        <span className="min-w-0 self-center break-words text-[13.5px] leading-snug text-ink-2">
          <b className="font-medium text-ink">{e.actor.name}</b> {e.action}
          {e.target && <> <b className="font-medium text-ink">{e.target}</b></>}
          {e.detail && ` ${e.detail}`}
        </span>
        <Icon d={CHEVRON} className={cx("col-start-3 row-start-1 mt-1.5 h-4 w-4 text-mute transition-transform duration-200 @2xl:col-start-6 @2xl:mt-0", open && "rotate-90")} />
        <span className="col-start-2 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-mute @2xl:contents">
          <span className="inline-flex items-center gap-1 rounded-[5px] bg-ink/6 px-1.5 leading-5 text-ink-2 @2xl:col-start-3 @2xl:row-start-1 @2xl:justify-self-start">
            <Icon d={cat.icon} className="h-3 w-3" />
            {cat.label}
          </span>
          {where && <span className="min-w-0 truncate @2xl:col-start-4 @2xl:row-start-1">{where}</span>}
          <time dateTime={e.at.toISOString()} title={full(e.at)} className="tabular-nums @2xl:col-start-5 @2xl:row-start-1 @2xl:justify-self-end">
            {ago(e.at, clock)}
          </time>
        </span>
      </button>
      {open && <Details e={e} id={`${id}-d-${e.id}`} labelledBy={`${id}-r-${e.id}`} onClose={onClose} />}
    </li>
  );
}

const Notice = ({ alert, icon, title, text, action }: { alert?: boolean; icon: string; title: string; text: string; action?: [string, () => void] }) => (
  <div role={alert ? "alert" : undefined} className="flex flex-col items-center rounded-[12px] bg-paper-2 px-6 py-12 text-center" style={{ animation: `kit-al-in .4s ${CURVE}` }}>
    <span className={cx("grid h-11 w-11 place-items-center rounded-full bg-paper", alert ? "text-ink" : "text-mute", LINE)}>
      <Icon d={icon} className="h-5 w-5" />
    </span>
    <p className="mt-4 text-[14px] font-medium">{title}</p>
    <p className="mt-1 max-w-[320px] text-[12.5px] text-mute">{text}</p>
    {action && (
      <button type="button" onClick={action[1]} className={cx(alert ? OUTLINE : SOLID, "mt-5")}>
        {action[0]}
      </button>
    )}
  </div>
);

const Skeleton = () => (
  <div aria-busy="true" aria-label="Loading activity" className="flex flex-col gap-1">
    <span className="mx-3 my-2 h-3 w-20 rounded-full bg-ink/8" style={{ animation: "kit-al-pulse 1.6s ease-in-out infinite" }} />
    {["w-4/5", "w-3/5", "w-2/3", "w-1/2", "w-3/4"].map((w, i) => (
      <div key={w} className={cx("grid grid-cols-[28px_minmax(0,1fr)] items-center gap-3 px-3 py-3", COLS)} style={{ animation: `kit-al-pulse 1.6s ease-in-out ${i * 120}ms infinite` }}>
        <span className="h-7 w-7 rounded-full bg-ink/8" />
        <span className="flex flex-col gap-2">
          <span className={cx("h-3 rounded-full bg-ink/8", w)} />
          <span className="h-2.5 w-28 rounded-full bg-ink/6 @2xl:hidden" />
        </span>
        {["w-16", "w-28", "w-12"].map((x) => (
          <span key={x} className={cx("hidden h-3 rounded-full bg-ink/8 @2xl:block", x)} />
        ))}
      </div>
    ))}
  </div>
);

/**
 * A workspace activity log grouped by day under sticky headers. Filter by text, person, type and time range, open a
 * row for a before and after and a copyable event ID, export CSV and page back. Rows stack on narrow screens.
 */
export function AuditLog({
  defaultEvents = [],
  onLoadMore,
  hasMore: hasMoreProp = false,
  onExport,
  onFiltersChange,
  defaultRange = "30d",
  loading,
  error,
  onRetry,
  maxHeight = 560,
  now: nowProp,
  title = "Audit log",
  description = "Everything people, keys and automations changed in this workspace.",
  className,
}: AuditLogProps) {
  const [events, setEvents] = useState(defaultEvents);
  const [hasMore, setHasMore] = useState(hasMoreProp);
  const [more, setMore] = useState<"idle" | "busy" | "error">("idle");
  const [filters, setFilters] = useState<AuditFilters>({ query: "", actor: null, categories: [], range: defaultRange });
  const [open, setOpen] = useState<string | null>(null);
  const [exporting, setExporting] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [status, setStatus] = useState("");
  const [focusTick, setFocusTick] = useState(0);
  const focusRef = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const exportTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const seen = useSyncExternalStore(noop, clientNow, () => null);
  const id = useId();

  const ready = !!nowProp || seen !== null;
  const clock = useMemo(() => nowProp ?? new Date(seen ?? 0), [nowProp, seen]);

  useEffect(() => () => clearTimeout(exportTimer.current), []);

  const setFocusTo = (key: string) => {
    focusRef.current = key;
    setFocusTick((t) => t + 1);
  };
  useEffect(() => {
    if (!focusRef.current) return;
    root.current?.querySelector<HTMLElement>(`[data-al-focus="${focusRef.current}"]`)?.focus();
    focusRef.current = null;
  }, [focusTick]);

  const actors = useMemo(() => [...new Set(events.map((e) => e.actor.name))].sort(), [events]);

  const shown = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const since = clock.getTime() - (RANGES.find((r) => r.value === filters.range)?.ms ?? Infinity);
    return events
      .filter((e) => e.at.getTime() >= since)
      .filter((e) => !filters.actor || e.actor.name === filters.actor)
      .filter((e) => !filters.categories.length || filters.categories.includes(e.category))
      .filter((e) => !q || [sentence(e), e.id, e.ip, e.location, e.actor.email].some((v) => v?.toLowerCase().includes(q)))
      .sort((a, b) => b.at.getTime() - a.at.getTime());
  }, [events, filters, clock]);

  const groups = useMemo(() => {
    const out: { key: string; label: string; items: AuditEvent[] }[] = [];
    for (const e of shown) {
      const key = e.at.toDateString();
      if (out.at(-1)?.key !== key) out.push({ key, label: dayLabel(e.at, clock), items: [] });
      out.at(-1)!.items.push(e);
    }
    return out;
  }, [shown, clock]);

  // Announce the count once typing settles, not on every key.
  const changed = useRef(false);
  const filterKey = JSON.stringify(filters);
  useEffect(() => {
    if (!changed.current) return;
    const t = setTimeout(() => setStatus(`${count(shown.length)} match`), 600);
    return () => clearTimeout(t);
  }, [filterKey, shown.length]);

  const update = (patch: Partial<AuditFilters>) => {
    const next = { ...filters, ...patch };
    changed.current = true;
    setFilters(next);
    onFiltersChange?.(next);
  };
  const active = !!filters.query || !!filters.actor || filters.categories.length > 0 || filters.range !== defaultRange;
  const clear = () => {
    update({ query: "", actor: null, categories: [], range: defaultRange });
    setFocusTo("search");
  };
  const toggleCat = (c: AuditCategory) => update({ categories: filters.categories.includes(c) ? filters.categories.filter((x) => x !== c) : [...filters.categories, c] });

  const loadMore = async () => {
    if (!onLoadMore) return;
    setMore("busy");
    try {
      const res = await onLoadMore();
      const fresh = res.events.filter((e) => !events.some((x) => x.id === e.id));
      setEvents((all) => [...all, ...fresh]);
      setHasMore(res.hasMore ?? res.events.length > 0);
      setMore("idle");
      setStatus(fresh.length ? `Loaded ${count(fresh.length)}.` : "No older events.");
      if (fresh[0]) setFocusTo(`row-${[...fresh].sort((a, b) => b.at.getTime() - a.at.getTime())[0]!.id}`);
    } catch {
      setMore("error");
      setStatus("Couldn't load older events.");
    }
  };

  const exportCsv = async () => {
    setExporting("busy");
    try {
      await (onExport ? onExport(shown, filters) : download(shown));
      setExporting("done");
      setStatus(`Exported ${count(shown.length)} as CSV.`);
    } catch {
      setExporting("error");
      setStatus("Couldn't export. Try again.");
    }
    clearTimeout(exportTimer.current);
    exportTimer.current = setTimeout(() => setExporting("idle"), 2000);
  };

  // Arrow keys move between rows, Home and End jump to the ends.
  const onListKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const rows = [...(root.current?.querySelectorAll<HTMLElement>("[data-al-row]") ?? [])];
    const i = rows.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    const to = { ArrowDown: Math.min(i + 1, rows.length - 1), ArrowUp: Math.max(i - 1, 0), Home: 0, End: rows.length - 1 }[e.key]!;
    rows[to]?.focus();
  };

  const busy = loading || !ready;
  const disabled = busy || !!error;
  const scroll = maxHeight != null ? { maxHeight } : undefined;

  return (
    <div ref={root} className={cx("kit-al @container w-full text-ink", className)}>
      <style href="asta-audit-log" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-[520px]">
          <h3 className="text-[17px] font-medium tracking-[-0.02em]">{title}</h3>
          {description && <p className="mt-1 text-[13px] leading-relaxed text-mute">{description}</p>}
        </div>
        <button type="button" onClick={exportCsv} disabled={disabled || !shown.length || exporting === "busy"} aria-busy={exporting === "busy" || undefined} className={OUTLINE}>
          <Icon d={exporting === "done" ? CHECK : exporting === "error" ? WARN : DOWNLOAD} className="h-3.5 w-3.5" />
          {{ idle: "Export CSV", busy: "Exporting…", done: "Exported", error: "Export failed" }[exporting]}
        </button>
      </header>

      <div className="mt-5 flex flex-col gap-3">
        <div className="grid gap-2 @xl:grid-cols-[minmax(0,1fr)_200px] @3xl:grid-cols-[minmax(0,1fr)_200px_auto]">
          <div className={cx(CONTROL, "relative flex items-center")}>
            <Icon d={SEARCH} className="pointer-events-none ml-3 h-4 w-4 shrink-0 text-mute" />
            <input
              type="search"
              name="q"
              data-al-focus="search"
              aria-label="Search activity"
              placeholder="e.g. invoice or 103.28.14.9"
              autoComplete="off"
              enterKeyHint="search"
              value={filters.query}
              disabled={disabled}
              onChange={(e) => update({ query: e.target.value })}
              onKeyDown={(e) => e.key === "Escape" && filters.query && (e.preventDefault(), update({ query: "" }))}
              className="h-full min-w-0 flex-1 bg-transparent px-2 outline-none placeholder:text-mute"
            />
          </div>
          <label className={cx(CONTROL, "relative flex items-center")}>
            <span className="pl-3 text-[12.5px] text-mute">Actor</span>
            <select name="actor" value={filters.actor ?? ""} disabled={disabled} onChange={(e) => update({ actor: e.target.value || null })} className="h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pl-2 pr-9 outline-none">
              <option value="">Everyone</option>
              {actors.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <Icon d="M6 9.5l6 6 6-6" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
          </label>
          <div role="group" aria-label="Time range" className="flex h-9 gap-0.5 rounded-lg bg-paper-2 p-1 @xl:col-span-2 @3xl:col-span-1">
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                aria-pressed={filters.range === r.value}
                disabled={disabled}
                onClick={() => update({ range: r.value })}
                className={cx(GHOST_XS, "flex-1 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]")}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span id={`${id}-type`} className="text-[12px] text-mute">
            Type
          </span>
          <div role="group" aria-labelledby={`${id}-type`} className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => {
              const on = filters.categories.includes(c.value);
              return (
                <button
                  key={c.value}
                  type="button"
                  aria-pressed={on}
                  disabled={disabled}
                  onClick={() => toggleCat(c.value)}
                  className={cx(buttonClass({ variant: on ? "solid" : "outline", size: "xs" }), "rounded-[7px]")}
                >
                  <Icon d={on ? CHECK : c.icon} className="h-3.5 w-3.5" />
                  {c.label}
                </button>
              );
            })}
          </div>
          <span className="ml-auto flex items-center gap-2">
            {!disabled && (
<span className="text-[12px] tabular-nums text-mute">{count(shown.length)}</span>
            )}
            {active && !disabled && (
              <button type="button" onClick={clear} className={GHOST_XS}>
                Clear filters
              </button>
            )}
          </span>
        </div>
      </div>

      <div className="mt-4">
        {busy ? (
          <Skeleton />
        ) : error ? (
          <Notice alert icon={WARN} title={error} text="Nothing was lost. The log just couldn't be shown." action={onRetry && ["Try again", onRetry]} />
        ) : shown.length === 0 ? (
          active ? (
            <Notice icon={SEARCH} title="No activity matches these filters" text="Try another name or a longer time range." action={["Clear filters", clear]} />
          ) : (
            <Notice icon={LIST} title="No activity yet" text="Changes to members, billing, security and API keys will show up here." />
          )
        ) : (
          <div style={scroll} onKeyDown={onListKey} className={cx(scroll && "overflow-y-auto overscroll-contain")}>
            {groups.map((g) => (
              <section key={g.key} aria-labelledby={`${id}-${g.key.replace(/\W/g, "")}`}>
                <h4 id={`${id}-${g.key.replace(/\W/g, "")}`} className="sticky top-0 z-[1] flex items-baseline gap-2 bg-paper px-3 pb-1.5 pt-3 text-[12px] font-medium text-ink-2">
                  {g.label}
<span className="font-normal text-mute">{count(g.items.length)}</span>
                </h4>
                <ul className="flex flex-col gap-1.5 @2xl:gap-0.5">
                  {g.items.map((e) => (
                    <Row key={e.id} e={e} id={id} clock={clock} open={open === e.id} onToggle={() => setOpen(open === e.id ? null : e.id)} onClose={() => (setOpen(null), setFocusTo(`row-${e.id}`))} />
                  ))}
                </ul>
              </section>
            ))}

            <div className="flex flex-col items-center gap-2 px-3 pb-2 pt-5">
              {hasMore && onLoadMore ? (
                <>
                  {more === "error" && (
                    <p role="alert" className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                      <Icon d={WARN} className="h-3.5 w-3.5" />
                      Couldn&apos;t load older events. Check your connection and try again.
                    </p>
                  )}
                  <button type="button" onClick={loadMore} disabled={more === "busy"} aria-busy={more === "busy" || undefined} className={cx(OUTLINE, "disabled:opacity-70")}>
                    {more === "busy" && <Spinner className="h-3.5 w-3.5" />}
                    {more === "busy" ? "Loading…" : more === "error" ? "Try again" : "Load older activity"}
                  </button>
                </>
              ) : (
                <p className="text-[12px] text-mute">That&apos;s everything in this range.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AuditLog;
