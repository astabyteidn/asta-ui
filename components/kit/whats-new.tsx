"use client";

import { Fragment, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

export type WhatsNewTag = "new" | "improved" | "fixed";

/** One piece of an entry body. Wrap text in backticks for inline code. */
export type WhatsNewBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "image"; alt: string; /** CSS aspect ratio, e.g. "16 / 9". */ ratio?: string; caption?: string; src?: string };

export interface WhatsNewEntry {
  id: string;
  version: string;
  date: Date;
  tags: WhatsNewTag[];
  title: string;
  body: WhatsNewBlock[];
  /** Thumbs-up count. Leave out to hide the reaction. */
  reactions?: number;
  reacted?: boolean;
}

interface ReadProps {
  /** Entries newer than this are unread. null means all are read. */
  lastSeen?: Date | null;
  /** Persist the read marker: the ids that were unread and the new marker. */
  onMarkRead?: (ids: string[], seenAt: Date) => void | Promise<void>;
}

export interface WhatsNewProps extends ReadProps {
  defaultEntries?: WhatsNewEntry[];
  /** Entries shown before "Load more". */
  pageSize?: number;
  /** Older entries from your server. Called once the local list runs out. */
  onLoadMore?: () => Promise<WhatsNewEntry[]> | WhatsNewEntry[];
  hasMore?: boolean;
  onReact?: (id: string, reacted: boolean) => void | Promise<void>;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  title?: string;
  description?: ReactNode;
  className?: string;
}

export interface WhatsNewPopoverProps extends ReadProps {
  entries?: WhatsNewEntry[];
  /** Link to the full page. */
  href?: string;
  onOpenAll?: () => void;
  label?: string;
  /** Panel edge that lines up with the trigger. */
  align?: "start" | "end";
  className?: string;
}

export const WHATS_NEW_TAGS: Record<WhatsNewTag, string> = { new: "New", improved: "Improved", fixed: "Fixed" };

const KEYFRAMES = `@keyframes kit-cl-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes kit-cl-pop { from { opacity: 0; transform: translateY(-4px) scale(.96) } }
@keyframes kit-cl-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .kit-cl, .kit-cl * { animation-duration: 0s !important; transition-duration: 0s !important } .kit-cl [data-cl-skel] { animation: none !important } }`;

const BTN =
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium tracking-[-0.01em] outline-none transition-[background-color,color,box-shadow,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-45";
const GHOST = `${BTN} h-8 px-3 text-[13px] text-ink-2 hover:bg-paper-2 hover:text-ink`;
const GHOST_XS = `${BTN} h-7 px-2.5 text-[12px] text-ink-2 hover:bg-ink/7 hover:text-ink`;
const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const OUTLINE = `${GHOST} bg-paper ${LINE}`;

const dateFmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const isUnread = (e: WhatsNewEntry, seen: Date | null | undefined) => !!seen && e.date.getTime() > seen.getTime();
const textOf = (e: WhatsNewEntry) =>
  [e.version, e.title, ...e.tags.map((t) => WHATS_NEW_TAGS[t]), ...e.body.map((b) => (b.type === "p" ? b.text : b.type === "list" ? b.items.join(" ") : (b.caption ?? b.alt)))].join(" ").toLowerCase();
/** Long entries collapse behind "Read more". */
const isLong = (e: WhatsNewEntry) => e.body.length > 2 || e.body.some((b) => b.type === "image") || (e.body[0]?.type === "p" && e.body[0].text.length > 280);

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const SPARK = "M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5";
const UP = "M7 17 17 7M9 7h8v8";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";
const SEARCH = "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4-4";
const THUMB = "M7 10v10H4V10ZM7 10l4-7a2.5 2.5 0 0 1 2.5 3L13 10h5.5a2 2 0 0 1 2 2.4l-1.3 6A2 2 0 0 1 17.2 20H7";
const TAG_ICON: Record<WhatsNewTag, string> = { new: SPARK, improved: UP, fixed: CHECK };

/** Splits `code` spans out of plain text. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, i) =>
        i % 2 ? (
          <code key={i} className="rounded-[5px] bg-ink/6 px-1 py-px font-mono text-[0.88em] text-ink">
            {part}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** Tag chip: icon plus word, so colour is never the only signal. */
export function WhatsNewTagChip({ tag }: { tag: WhatsNewTag }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-[5px] px-1.5 text-[11.5px] font-medium leading-5", tag === "new" ? "bg-brand/10 text-brand" : "bg-ink/6 text-ink-2")}>
      <Icon d={TAG_ICON[tag]} className="h-3 w-3" />
      {WHATS_NEW_TAGS[tag]}
    </span>
  );
}

const Unread = ({ label = "Unread" }: { label?: string }) => (
  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-brand">
    <span aria-hidden className="h-2 w-2 rounded-full bg-brand" />
    {label}
  </span>
);

function Block({ b }: { b: WhatsNewBlock }) {
  if (b.type === "p")
    return (
      <p className="text-[13.5px] leading-relaxed text-ink-2">
        <Rich text={b.text} />
      </p>
    );
  if (b.type === "list")
    return (
      <ul className="flex flex-col gap-1.5 text-[13.5px] leading-relaxed text-ink-2">
        {b.items.map((it, i) => (
          <li key={i} className="flex gap-2.5">
            <span aria-hidden className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ink/40" />
            <span className="min-w-0">
              <Rich text={it} />
            </span>
          </li>
        ))}
      </ul>
    );
  return (
    <figure>
      <div
        role="img"
        aria-label={b.alt}
        className={cx("grid w-full place-items-center rounded-[10px] bg-paper-2 text-mute", LINE)}
        style={{ aspectRatio: b.ratio ?? "16 / 9", backgroundImage: "repeating-linear-gradient(135deg, color-mix(in srgb, var(--color-ink) 5%, transparent) 0 1px, transparent 1px 10px)" }}
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="m3 16 5-5 4 4 3-3 6 6M15.5 8.5h.01" />
        </svg>
      </div>
      {b.caption && <figcaption className="mt-2 text-[12px] text-mute">{b.caption}</figcaption>}
    </figure>
  );
}

const SKELETON = (
  <ul aria-busy="true" aria-label="Loading updates">
    {[0, 1, 2].map((i) => (
      <li key={i} data-cl-skel className="grid gap-3 py-6 @2xl:grid-cols-[150px_minmax(0,1fr)] @2xl:gap-8" style={{ animation: `kit-cl-pulse 1.6s ease-in-out ${i * 150}ms infinite` }}>
        <span className="flex flex-col gap-2">
          <span className="h-3 w-14 rounded-full bg-ink/8" />
          <span className="h-3 w-24 rounded-full bg-ink/8" />
        </span>
        <span className="flex flex-col gap-3">
          {["h-5 w-20", "h-4 w-2/3", "h-3 w-full", "h-3 w-4/5"].map((w) => (
            <span key={w} className={cx("rounded-full bg-ink/8", w)} />
          ))}
        </span>
      </li>
    ))}
  </ul>
);

/** Read marker that follows the `lastSeen` prop, so a page and a popover stay in step. */
function useSeen(lastSeen: Date | null) {
  const [seen, setSeen] = useState(lastSeen);
  const [prop, setProp] = useState(lastSeen);
  if (lastSeen?.getTime() !== prop?.getTime()) {
    setProp(lastSeen);
    setSeen(lastSeen);
  }
  return [seen, setSeen] as const;
}

const FILTERS = ["all", "new", "improved", "fixed"] as const;

/**
 * A "What's new" page: version, date, tag chips and a short rich body per entry. Filter, search, expand, react and
 * load more. Entries newer than `lastSeen` show as unread until "Mark all as read".
 */
export function WhatsNew({
  defaultEntries = [],
  lastSeen = null,
  onMarkRead,
  pageSize = 4,
  onLoadMore,
  hasMore = false,
  onReact,
  loading,
  error,
  onRetry,
  title = "What's new",
  description = "New features, improvements and fixes in Astabyte, newest first.",
  className,
}: WhatsNewProps) {
  const [entries, setEntries] = useState(defaultEntries);
  const [seen, setSeen] = useSeen(lastSeen);
  const [tag, setTag] = useState<(typeof FILTERS)[number]>("all");
  const [query, setQuery] = useState("");
  const [count, setCount] = useState(pageSize);
  const [open, setOpen] = useState<string[]>([]);
  const [more, setMore] = useState({ busy: false, error: false, done: !hasMore });
  const [reacted, setReacted] = useState<Record<string, boolean>>(() => Object.fromEntries(defaultEntries.map((e) => [e.id, !!e.reacted])));
  const [status, setStatus] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const focusNext = useRef<string | null>(null);
  const id = useId();

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => entries.filter((e) => (tag === "all" || e.tags.includes(tag)) && (!q || textOf(e).includes(q))), [entries, tag, q]);
  const shown = filtered.slice(0, count);
  const unread = entries.filter((e) => isUnread(e, seen));
  const canMore = filtered.length > count || (!more.done && !!onLoadMore && !q && tag === "all");

  useEffect(() => {
    if (!focusNext.current) return;
    root.current?.querySelector<HTMLElement>(`[data-cl-focus="${focusNext.current}"]`)?.focus();
    focusNext.current = null;
  });

  const markRead = async () => {
    const ids = unread.map((e) => e.id);
    const at = new Date();
    const prev = seen;
    setSeen(at);
    setStatus(`${ids.length} ${ids.length === 1 ? "update" : "updates"} marked as read.`);
    focusNext.current = "heading";
    try {
      await onMarkRead?.(ids, at);
    } catch {
      setSeen(prev);
      setStatus("Couldn't mark updates as read. Try again.");
    }
  };

  const loadMore = async () => {
    const first = filtered[count]?.id;
    if (first) {
      setCount((c) => c + pageSize);
      focusNext.current = `entry-${first}`;
      setStatus(`Showing ${Math.min(filtered.length, count + pageSize)} of ${filtered.length} updates.`);
      return;
    }
    if (!onLoadMore) return;
    setMore((m) => ({ ...m, busy: true, error: false }));
    try {
      const older = await onLoadMore();
      setEntries((all) => [...all, ...older.filter((o) => !all.some((a) => a.id === o.id))]);
      setReacted((r) => ({ ...Object.fromEntries(older.map((e) => [e.id, !!e.reacted])), ...r }));
      setCount((c) => c + pageSize);
      setMore({ busy: false, error: false, done: older.length === 0 });
      if (older[0]) focusNext.current = `entry-${older[0].id}`;
      setStatus(older.length ? `${older.length} older updates loaded.` : "You're all caught up. There are no older updates.");
    } catch {
      setMore((m) => ({ ...m, busy: false, error: true }));
    }
  };

  const react = (e: WhatsNewEntry) => {
    const on = !reacted[e.id];
    setReacted((r) => ({ ...r, [e.id]: on }));
    Promise.resolve(onReact?.(e.id, on)).catch(() => setReacted((r) => ({ ...r, [e.id]: !on })));
  };

  const toggle = (e: WhatsNewEntry) => {
    const opening = !open.includes(e.id);
    setOpen((o) => (opening ? [...o, e.id] : o.filter((x) => x !== e.id)));
    if (!opening) focusNext.current = `more-${e.id}`;
  };

  const clear = () => {
    setTag("all");
    setQuery("");
    focusNext.current = "search";
  };

  const ready = !loading && !error;

  return (
    <div ref={root} className={cx("kit-cl @container w-full text-ink", className)}>
      <style href="asta-whats-new" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-[520px]">
          <h3 data-cl-focus="heading" tabIndex={-1} className="flex flex-wrap items-center gap-x-2.5 text-[17px] font-medium tracking-[-0.02em] outline-none">
            {title}
            {ready && unread.length > 0 && (
              <span className="rounded-[5px] bg-brand px-1.5 text-[11px] font-medium leading-5 tracking-normal text-on-brand">{unread.length} unread</span>
            )}
          </h3>
          {description && <p className="mt-1 text-[13px] leading-relaxed text-mute">{description}</p>}
        </div>
        {ready && unread.length > 0 && (
          <button type="button" onClick={markRead} className={OUTLINE}>
            <Icon d={CHECK} className="h-3.5 w-3.5" />
            Mark all as read
          </button>
        )}
      </header>

      <div className="mt-5 flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
        <div role="group" aria-label="Filter by tag" className="flex gap-1 overflow-x-auto rounded-lg bg-paper-2 p-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={tag === f}
              disabled={!ready}
              onClick={() => {
                setTag(f);
                setCount(pageSize);
              }}
              className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
            >
              {f !== "all" && <Icon d={TAG_ICON[f]} className="h-3 w-3" />}
              {f === "all" ? "All" : WHATS_NEW_TAGS[f]}
            </button>
          ))}
        </div>
        <label className="relative block @xl:w-[260px]">
          <span className="sr-only">Search updates</span>
          <Icon d={SEARCH} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
          <input
            type="search"
            name="q"
            autoComplete="off"
            enterKeyHint="search"
            data-cl-focus="search"
            placeholder="e.g. webhooks"
            value={query}
            disabled={!ready}
            onChange={(e) => {
              setQuery(e.target.value);
              setCount(pageSize);
            }}
            onKeyDown={(e) => e.key === "Escape" && query && (e.preventDefault(), setQuery(""))}
            className={cx(
              "h-9 w-full rounded-lg bg-paper pl-9 pr-3 text-[16px] text-ink outline-none transition-shadow duration-200 placeholder:text-mute disabled:opacity-45 sm:text-[13.5px]",
              LINE,
              "hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_24%,transparent)] focus:!shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]",
            )}
          />
        </label>
      </div>

      <div className="mt-2">
        {loading ? (
          SKELETON
        ) : error ? (
          <div role="alert" className="mt-4 flex flex-col items-center rounded-[12px] bg-paper-2 px-6 py-10 text-center">
            <Icon d={WARN} className="h-5 w-5 text-ink" />
            <p className="mt-3 text-[14px] font-medium">{error}</p>
            <p className="mt-1 text-[12.5px] text-mute">Check your connection and try again.</p>
            {onRetry && (
              <button type="button" onClick={onRetry} className={cx(OUTLINE, "mt-4")}>
                Try again
              </button>
            )}
          </div>
        ) : entries.length === 0 ? (
          <div className="mt-4 flex flex-col items-center rounded-[12px] bg-paper-2 px-6 py-12 text-center" style={{ animation: `kit-cl-in .4s ${CURVE}` }}>
            <span className={cx("grid h-11 w-11 place-items-center rounded-full bg-paper text-mute", LINE)}>
              <Icon d={SPARK} className="h-5 w-5" />
            </span>
            <p className="mt-4 text-[14px] font-medium">No updates yet</p>
            <p className="mt-1 max-w-[300px] text-[12.5px] text-mute">New features, improvements and fixes will show up here as they ship.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-4 flex flex-col items-center rounded-[12px] bg-paper-2 px-6 py-10 text-center">
            <Icon d={SEARCH} className="h-5 w-5 text-mute" />
            <p className="mt-3 max-w-full break-words text-[14px] font-medium">{q ? `No updates match “${query.trim()}”` : `No ${WHATS_NEW_TAGS[tag as WhatsNewTag].toLowerCase()} updates yet`}</p>
            <p className="mt-1 text-[12.5px] text-mute">Try another word or show every tag.</p>
            <button type="button" onClick={clear} className={cx(OUTLINE, "mt-4")}>
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <p className="sr-only" aria-live="polite">{`${filtered.length} ${filtered.length === 1 ? "update" : "updates"}`}</p>
            <ol aria-label={title} className="flex flex-col divide-y divide-ink/8">
              {shown.map((e) => {
                const long = isLong(e);
                const expanded = !long || open.includes(e.id);
                const fresh = isUnread(e, seen);
                const body = expanded ? e.body : e.body.slice(0, 1);
                const votes = (e.reactions ?? 0) + (reacted[e.id] && !e.reacted ? 1 : 0) - (!reacted[e.id] && e.reacted ? 1 : 0);
                return (
                  <li key={e.id} className="grid gap-3 py-6 @2xl:grid-cols-[150px_minmax(0,1fr)] @2xl:gap-8" style={{ animation: `kit-cl-in .35s ${CURVE}` }}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 @2xl:flex-col @2xl:items-start @2xl:pt-0.5">
                      <span className="font-mono text-[12.5px] font-medium text-ink">{e.version}</span>
                      <time dateTime={isoDay(e.date)} className="text-[12.5px] text-mute">
                        {dateFmt(e.date)}
                      </time>
                      {fresh && <Unread />}
                    </div>
                    <article aria-labelledby={`${id}-${e.id}`} className="min-w-0">
                      <div className="flex flex-wrap gap-1">
                        {e.tags.map((t) => (
                          <WhatsNewTagChip key={t} tag={t} />
                        ))}
                      </div>
                      <h4 id={`${id}-${e.id}`} data-cl-focus={`entry-${e.id}`} tabIndex={-1} className="mt-2.5 break-words text-[15.5px] font-medium tracking-[-0.015em] outline-none focus-visible:underline">
                        {e.title}
                      </h4>
                      <div id={`${id}-${e.id}-body`} className="mt-2 flex flex-col gap-3">
                        {body.map((b, i) => (
                          <div key={i} className={cx(!expanded && b.type === "p" && "line-clamp-3")} style={i > 0 ? { animation: `kit-cl-in .3s ${CURVE}` } : undefined}>
                            <Block b={b} />
                          </div>
                        ))}
                      </div>
                      {(long || e.reactions !== undefined) && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {long && (
                            <button type="button" data-cl-focus={`more-${e.id}`} aria-expanded={expanded} aria-controls={`${id}-${e.id}-body`} onClick={() => toggle(e)} className={cx(GHOST_XS, "-ml-2.5 text-brand hover:text-brand")}>
                              {expanded ? "Show less" : "Read more"}
                              <Icon d="M6 9.5l6 6 6-6" className={cx("h-3.5 w-3.5 transition-transform duration-200", expanded && "rotate-180")} />
                            </button>
                          )}
                          {e.reactions !== undefined && (
                            <button
                              type="button"
                              aria-pressed={!!reacted[e.id]}
                              aria-label={`Helpful, ${votes} ${votes === 1 ? "person" : "people"}`}
                              onClick={() => react(e)}
                              className={cx(GHOST_XS, "ml-auto tabular-nums aria-pressed:bg-brand/10 aria-pressed:text-brand", LINE)}
                            >
                              <Icon d={THUMB} className="h-3.5 w-3.5" />
                              {votes}
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  </li>
                );
              })}
            </ol>
            {(canMore || more.error) && (
              <div className="flex flex-col items-center gap-2 border-t border-ink/8 pt-5">
                {more.error && (
                  <p role="alert" className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                    <Icon d={WARN} className="h-3.5 w-3.5 shrink-0" />
                    Couldn&apos;t load older updates. Try again.
                  </p>
                )}
                <button type="button" onClick={loadMore} disabled={more.busy} aria-busy={more.busy || undefined} className={cx(OUTLINE, "disabled:opacity-70")}>
                  {more.busy ? "Loading updates…" : more.error ? "Try again" : "Load more updates"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/**
 * The header version: a button with the unread count that opens the last five entries. Esc or an outside click
 * closes it.
 */
export function WhatsNewPopover({ entries = [], lastSeen = null, onMarkRead, href, onOpenAll, label = "What's new", align = "end", className }: WhatsNewPopoverProps) {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useSeen(lastSeen);
  const [status, setStatus] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const latest = entries.slice(0, 5);
  const unread = entries.filter((e) => isUnread(e, seen));

  const close = (focus = true) => {
    setOpen(false);
    if (focus) trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    const down = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const markRead = async () => {
    const ids = unread.map((e) => e.id);
    const at = new Date();
    const prev = seen;
    setSeen(at);
    setStatus("All updates marked as read.");
    panel.current?.focus();
    try {
      await onMarkRead?.(ids, at);
    } catch {
      setSeen(prev);
      setStatus("Couldn't mark updates as read. Try again.");
    }
  };

  return (
    <div
      ref={wrap}
      className={cx("kit-cl relative inline-block text-ink", className)}
      onKeyDown={(e) => e.key === "Escape" && open && (e.preventDefault(), close())}
      onBlur={(e) => open && !wrap.current?.contains(e.relatedTarget as Node) && e.relatedTarget && close(false)}
    >
      <style href="asta-whats-new" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={() => (open ? close() : setOpen(true))}
        className={cx(OUTLINE, "relative h-9 px-3 max-sm:h-11")}
      >
        <Icon d={SPARK} className="h-4 w-4" />
        {label}
        {unread.length > 0 && (
          <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[11px] font-medium tabular-nums text-on-brand">
            {unread.length}
            <span className="sr-only"> unread</span>
          </span>
        )}
      </button>

      {open && (
        <div
          ref={panel}
          id={`${id}-panel`}
          role="dialog"
          aria-labelledby={`${id}-title`}
          tabIndex={-1}
          className={cx(
            "absolute top-[calc(100%+8px)] z-50 flex max-h-[min(520px,70vh)] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-[12px] bg-paper text-left outline-none shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_12px_32px_-12px_rgb(0_0_0/0.28)] focus-visible:ring-2 focus-visible:ring-brand/50",
            align === "end" ? "right-0 origin-top-right" : "left-0 origin-top-left",
          )}
          style={{ animation: `kit-cl-pop .2s ${CURVE}` }}
        >
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3.5">
            <h3 id={`${id}-title`} className="text-[14px] font-medium tracking-[-0.01em]">
              {label}
            </h3>
            {unread.length > 0 && (
              <button type="button" onClick={markRead} className={cx(GHOST_XS, "-mr-1.5 text-brand hover:text-brand")}>
                Mark all as read
              </button>
            )}
          </div>
          {latest.length === 0 ? (
            <p className="px-4 pb-8 pt-6 text-center text-[13px] text-mute">No updates yet. New releases will show up here.</p>
          ) : (
            <ul className="flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
              {latest.map((e) => {
                const first = e.body.find((b) => b.type === "p");
                const fresh = isUnread(e, seen);
                return (
                  <li key={e.id} className="relative rounded-[10px] px-2.5 py-2.5 transition-colors duration-150 hover:bg-paper-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-mute">
                      <span className="font-mono font-medium text-ink-2">{e.version}</span>
                      <span aria-hidden>·</span>
                      <time dateTime={isoDay(e.date)}>{dateFmt(e.date)}</time>
                      {fresh && (
                        <span className="ml-auto">
                          <Unread />
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[13.5px] font-medium leading-snug">{e.title}</p>
                    {first?.type === "p" && (
                      <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-relaxed text-mute">
                        <Rich text={first.text} />
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {e.tags.map((t) => (
                        <WhatsNewTagChip key={t} tag={t} />
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {(href || onOpenAll) && (
            <div className="border-t border-ink/8 p-2">
              {href ? (
                <a href={href} className={cx(GHOST, "w-full")}>
                  See all updates
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    close();
                    onOpenAll?.();
                  }}
                  className={cx(GHOST, "w-full")}
                >
                  See all updates
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WhatsNew;
