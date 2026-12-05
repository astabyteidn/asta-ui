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
        "flex w-full max-w-[400px] flex-col rounded-[14px] bg-paper",
        "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-20px_rgb(0_0_0/0.25)]",
        className,
      )}
    >
      <style href="asta-aui071" precedence="asta">
        {CSS}
      </style>
      <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3.5">
        <h3 id={`${uid}-t`} className="text-[15px] font-medium tracking-[-0.01em] text-ink">
          {title}
        </h3>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="inline-flex h-7 items-center gap-2 rounded-[7px] px-2.5 text-[12px] font-medium text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] transition-[background-color] hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          <span aria-hidden className="relative grid h-2 w-2 place-items-center">
            {!paused && <span className="aui071-ping absolute inset-0 rounded-full bg-brand" />}
            {paused ? <span className="flex gap-[2px]"><span className="h-2 w-[2.5px] rounded-[1px] bg-ink-2" /><span className="h-2 w-[2.5px] rounded-[1px] bg-ink-2" /></span> : <span className="relative h-2 w-2 rounded-full bg-brand" />}
          </span>
          {paused ? "Paused" : "Live"}
          <span className="sr-only">. {paused ? "Resume the feed" : "Pause the feed"}</span>
        </button>
      </div>

      <div role="radiogroup" aria-label="Filter events" className="flex gap-1 overflow-x-auto px-4 pb-3">
        {(["all", "members", "billing", "security", "api"] as const).map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={filter === c}
            onClick={() => setFilter(c)}
            className={cx(
              "h-7 shrink-0 rounded-[7px] px-2.5 text-[12px] font-medium outline-none transition-[background-color,color] focus-visible:ring-2 focus-visible:ring-brand/50",
              filter === c ? "bg-ink text-paper" : "bg-paper-2 text-ink-2 hover:text-ink",
            )}
          >
            {c === "all" ? "All" : CAT[c]}
          </button>
        ))}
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
              className="aui071-in pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[7px] bg-brand px-2.5 text-[12px] font-medium text-on-brand shadow-[0_6px_16px_-6px_rgb(0_0_0/0.4)] outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2"
            >
              <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M6 9.5v-7M2.8 5.5 6 2.3l3.2 3.2" />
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
          className="h-[300px] overflow-y-auto overscroll-contain [overflow-anchor:auto]"
        >
          {loading && visible.length === 0 &&
            Array.from({ length: 5 }, (_, i) => (
              <li key={i} aria-hidden className="flex gap-3 px-4 py-3">
                <span className="h-7 w-7 shrink-0 rounded-full bg-paper-2" />
                <span className="flex-1 space-y-1.5 pt-1">
                  <span className="block h-2.5 w-4/5 rounded bg-paper-2" />
                  <span className="block h-2.5 w-1/3 rounded bg-paper-2" />
                </span>
              </li>
            ))}
          {!loading && visible.length === 0 && (
            <li className="px-6 py-14 text-center">
              <p className="text-[13.5px] font-medium text-ink">Nothing yet</p>
              <p className="mt-1 text-[12.5px] text-mute">{filter === "all" ? "New activity shows up here as it happens." : `No ${CAT[filter].toLowerCase()} events so far.`}</p>
            </li>
          )}
          {visible.map((e) => (
            <li key={e.id} className="aui071-in border-b border-line last:border-b-0">
              <button
                type="button"
                onClick={() => onOpen?.(e)}
                className="flex w-full gap-3 px-4 py-2.5 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:bg-paper-2 focus-visible:shadow-[inset_2px_0_0_var(--color-brand)]"
              >
                <span aria-hidden className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[10.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                  {initials(e.actor.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] leading-snug text-ink-2">
                    <span className="font-medium text-ink">{e.actor.name}</span> {e.action}
                    {e.target && <span className="font-medium text-ink"> {e.target}</span>}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11.5px] text-mute">
                    <span>{CAT[e.category]}</span>
                    <span aria-hidden>·</span>
                    <time dateTime={e.at} className="tabular-nums">
                      {time.format(new Date(e.at))}
                    </time>
                    {e.meta && (
                      <>
                        <span aria-hidden>·</span>
                        <span className="truncate font-mono">{e.meta}</span>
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
