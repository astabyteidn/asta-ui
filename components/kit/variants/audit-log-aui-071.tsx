"use client";

import { useId, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui071-in { from { opacity: 0; transform: translateY(-8px) } to { opacity: 1; transform: none } }
@keyframes aui071-ping { 0% { transform: scale(1); opacity: .55 } 100% { transform: scale(2.6); opacity: 0 } }
.aui071-in { animation: aui071-in .45s ${EASE} both }
.aui071-ping { animation: aui071-ping 1.8s ${EASE} infinite }
@media (prefers-reduced-motion: reduce) { .aui071-in { animation: none } .aui071-ping { animation: none; opacity: 0 } }
`;

export type FeedCategory = "members" | "billing" | "security" | "api";

export interface FeedEvent {
  id: string;
  actor: { name: string };
  /** The verb phrase, e.g. "invited" or "changed the plan to". */
  action: string;
  /** What it happened to, e.g. "dimas@astabyte.com" or "Team". */
  target?: string;
  category: FeedCategory;
  /** ISO date-time. */
  at: string;
  /** A short extra fact, e.g. an IP or "API key ab_live_…3f2". */
  meta?: string;
}

export interface LiveAuditFeedProps {
  /** Newest first. Push new events to the front as they arrive. */
  events: FeedEvent[];
  title?: string;
  /** Starts paused. */
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  onOpen?: (event: FeedEvent) => void;
  /** IANA time zone for times. Fixed so server and browser agree. */
  timeZone?: string;
  /** Shown while there are no events yet. */
  loading?: boolean;
  className?: string;
}

const CAT: Record<FeedCategory, string> = { members: "Members", billing: "Billing", security: "Security", api: "API" };
const initials = (n: string) =>
  n
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/**
 * A live tail of workspace activity for a dashboard side panel. New events slide in at the top. Scroll down to read
 * and the list holds still, with a "3 new" pill to jump back up. Pause freezes the feed and counts what arrives
 * meanwhile. Filter chips narrow it to one kind of event.
 */
export function LiveAuditFeed({ events, title = "Activity", defaultPaused = false, onPausedChange, onOpen, timeZone = "Asia/Jakarta", loading = false, className }: LiveAuditFeedProps) {
  const uid = useId();
  const [filter, setFilter] = useState<FeedCategory | "all">("all");
  const [frozen, setFrozen] = useState<string | null>(defaultPaused ? (events[0]?.id ?? "") : null);
  const [anchor, setAnchor] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const paused = frozen !== null;

  // While paused, show what was there when the pause started.
  const cut = paused ? events.findIndex((e) => e.id === frozen) : 0;
  const arrived = paused ? (cut < 0 ? events.length : cut) : 0;
  const visible = (paused ? events.slice(cut < 0 ? events.length : cut) : events).filter((e) => filter === "all" || e.category === filter);
  const unseen = anchor ? Math.max(0, visible.findIndex((e) => e.id === anchor)) : 0;
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone });

  const setPaused = (p: boolean) => {
    setFrozen(p ? (events[0]?.id ?? "") : null);
    onPausedChange?.(p);
  };

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "flex w-full max-w-[420px] flex-col overflow-hidden rounded-[14px] bg-paper",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui071" precedence="asta">
        {CSS}
      </style>
      <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-5">
        <div className="min-w-0">
          <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h3>
          <p className="mt-0.5 text-[13px] text-mute">Every change in the workspace</p>
        </div>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="inline-flex h-8 shrink-0 items-center gap-2 rounded-[8px] bg-paper px-2.5 text-[12px] font-medium text-ink outline-none shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          <span aria-hidden className="relative grid h-2 w-2 place-items-center">
            {!paused && <span className="aui071-ping absolute inset-0 rounded-full bg-brand" />/* perf-ok: a live dot ripple */}
            {paused ? <span className="flex gap-[2px]"><span className="h-2 w-[2.5px] rounded-[1px] bg-ink-2" /><span className="h-2 w-[2.5px] rounded-[1px] bg-ink-2" /></span> : <span className="relative h-2 w-2 rounded-full bg-brand" />}
          </span>
          {paused ? "Paused" : "Live"}
          <span className="sr-only">. {paused ? "Resume the feed" : "Pause the feed"}</span>
        </button>
      </div>

      <div className="px-5 pb-4">
      <div role="radiogroup" aria-label="Filter events" className="flex gap-0.5 overflow-x-auto rounded-[10px] bg-paper-2 p-0.5 [scrollbar-width:none] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {(["all", "members", "billing", "security", "api"] as const).map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={filter === c}
            onClick={() => setFilter(c)}
            className={cx(
              "h-7 flex-1 shrink-0 rounded-[8px] px-2.5 text-[12px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
              filter === c ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] text-ink" : "text-mute hover:text-ink",
            )}
          >
            {c === "all" ? "All" : CAT[c]}
          </button>
        ))}
      </div>
      </div>

      <div className="relative border-t border-line">
        {(unseen > 0 || arrived > 0) && (
          <div className="pointer-events-none absolute inset-x-0 top-2 z-10 flex justify-center">
            <button
              type="button"
              onClick={() => {
                if (paused) setPaused(false);
                list.current?.scrollTo({ top: 0, behavior: "smooth" });
                setAnchor(null);
              }}
              className="aui071-in pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[8px] bg-brand px-2.5 text-[12px] font-medium tabular-nums text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(0_0_0/0.15),0_8px_20px_-8px_color-mix(in_srgb,var(--color-brand)_70%,transparent)] outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2"
            >
              <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 20V4" />
                <path d="m6 10 6-6 6 6" />
              </svg>
              {paused ? `${arrived} new · Resume` : `${unseen} new`}
            </button>
          </div>
        )}
        <ul
          ref={list}
          aria-live={paused || anchor ? "off" : "polite"}
          aria-busy={loading}
          onScroll={(e) => {
            const top = e.currentTarget.scrollTop;
            if (top > 12 && !anchor && visible[0]) setAnchor(visible[0].id);
            else if (top <= 12 && anchor) setAnchor(null);
          }}
          className="h-[312px] overflow-y-auto overscroll-contain px-2 py-1.5 [overflow-anchor:auto]"
        >
          {loading && visible.length === 0 &&
            Array.from({ length: 5 }, (_, i) => (
              <li key={i} aria-hidden className="flex gap-3 px-3 py-3">
                <span className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-paper-2 motion-reduce:animate-none" />
                <span className="flex-1 space-y-2 pt-1">
                  <span className="block h-2.5 w-4/5 animate-pulse rounded-[4px] bg-paper-2 motion-reduce:animate-none" />
                  <span className="block h-2.5 w-1/3 animate-pulse rounded-[4px] bg-paper-2 motion-reduce:animate-none" />
                </span>
              </li>
            ))}
          {!loading && visible.length === 0 && (
            <li className="flex flex-col items-center px-6 py-14 text-center">
              <span aria-hidden className="mb-3 grid h-8 w-8 place-items-center rounded-[8px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h4l2.5-7 5 14 2.5-7h4" /></svg>
              </span>
              <p className="text-[13.5px] font-medium text-ink">Nothing yet</p>
              <p className="mt-1 text-[12.5px] text-mute">{filter === "all" ? "New activity shows up here as it happens." : `No ${CAT[filter].toLowerCase()} events so far.`}</p>
            </li>
          )}
          {visible.map((e) => (
            <li key={e.id} className="aui071-in">
              <button
                type="button"
                onClick={() => onOpen?.(e)}
                className="flex min-h-[52px] w-full gap-3 rounded-[10px] px-3 py-2.5 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                  {initials(e.actor.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-pretty text-[13px] leading-snug text-ink-2">
                    <span className="font-medium text-ink">{e.actor.name}</span> {e.action}
                    {e.target && <span className="font-medium text-ink"> {e.target}</span>}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] text-mute">
                    <span className="rounded-[5px] bg-paper-2 px-1.5 py-px text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{CAT[e.category]}</span>
                    <time dateTime={e.at} className="tabular-nums">
                      {time.format(new Date(e.at))}
                    </time>
                    {e.meta && (
                      <>
                        <span aria-hidden>·</span>
                        <span className="max-w-[160px] truncate font-mono text-[11px]">{e.meta}</span>
                      </>
                    )}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default LiveAuditFeed;
