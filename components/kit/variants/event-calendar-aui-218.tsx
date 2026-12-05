"use client";

import { useId, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui218-in { from { opacity: 0; transform: scale(.96) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui218 * { animation: none !important } }
`;

export interface TimelineEvent {
  id: string;
  title: string;
  /** "HH:MM". */
  start: string;
  /** "HH:MM", after `start`. */
  end: string;
  /** A second line, e.g. who booked it. */
  subtitle?: string;
  /** Draw it in the accent colour, e.g. your own bookings. */
  accent?: boolean;
  /** Pencilled in: hatched and labelled "Hold". */
  tentative?: boolean;
}

export interface DayTimelineProps {
  events: TimelineEvent[];
  /** The heading, e.g. "Thursday 5 December". */
  title: ReactNode;
  /** A line under the heading, e.g. the room name. */
  subtitle?: ReactNode;
  /** First and last hour shown. Default 8 and 19. */
  startHour?: number;
  endHour?: number;
  /** Current time as "HH:MM". Draws the now line and scrolls to it on mount. Leave out for other days. */
  now?: string;
  /** Pixels per hour. Default 56. */
  hourHeight?: number;
  /** Called with minutes after midnight when a free half hour is picked. */
  onSlot?: (minutes: number) => void;
  onEventClick?: (event: TimelineEvent) => void;
  onPrev?: () => void;
  onNext?: () => void;
  className?: string;
}

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Side-by-side columns for events that overlap. */
function layout(events: TimelineEvent[]) {
  const sorted = [...events].sort((a, b) => toMin(a.start) - toMin(b.start) || toMin(b.end) - toMin(a.end));
  const out = new Map<string, { col: number; cols: number }>();
  let group: TimelineEvent[] = [];
  let groupEnd = -1;
  const flush = () => {
    const ends: number[] = [];
    const cols = new Map<string, number>();
    for (const e of group) {
      let c = ends.findIndex((end) => end <= toMin(e.start));
      if (c < 0) c = ends.length;
      ends[c] = toMin(e.end);
      cols.set(e.id, c);
    }
    for (const e of group) out.set(e.id, { col: cols.get(e.id)!, cols: ends.length });
    group = [];
  };
  for (const e of sorted) {
    if (toMin(e.start) >= groupEnd && group.length) flush();
    group.push(e);
    groupEnd = Math.max(groupEnd, toMin(e.end));
  }
  if (group.length) flush();
  return out;
}

/**
 * aui-218 · One day as a timeline, for booking a room or a person. Events sit at their real times and overlapping
 * ones share the row side by side. A line marks the current time, and any free half hour is a button that books
 * it. Tentative holds are hatched and labelled, so nothing relies on colour alone.
 */
export function DayTimeline({ events, title, subtitle, startHour = 8, endHour = 19, now, hourHeight = 56, onSlot, onEventClick, onPrev, onNext, className }: DayTimelineProps) {
  const uid = useId();
  const box = useRef<HTMLDivElement>(null);
  const cols = useMemo(() => layout(events), [events]);
  const from = startHour * 60;
  const to = endHour * 60;
  const y = (m: number) => ((m - from) / 60) * hourHeight;
  const nowMin = now ? toMin(now) : null;
  const busy = (m: number) => events.some((e) => toMin(e.start) < m + 30 && toMin(e.end) > m);

  // Start scrolled so "now" sits near the top third. Scrolls the timeline only.
  useLayoutEffect(() => {
    if (nowMin === null || !box.current) return;
    box.current.scrollTop = Math.max(0, y(nowMin) - box.current.clientHeight / 3);
    // Only on mount and when the day changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  const slots: number[] = [];
  for (let m = from; m < to; m += 30) slots.push(m);
  const navBtn = "flex size-7 items-center justify-center rounded-[6px] text-ink-2 outline-none transition-[background-color,box-shadow,color] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_#fff] focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui218 flex w-full flex-col overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-aui218" precedence="asta">{CSS}</style>
      <header className="flex items-center gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 id={`${uid}-h`} className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink" aria-live="polite">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 truncate text-[13px] text-mute">{subtitle}</p>}
        </div>
        {(onPrev || onNext) && (
          <div className="flex shrink-0 items-center gap-0.5 rounded-[8px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {onPrev && (
              <button type="button" aria-label="Previous day" onClick={onPrev} className={navBtn}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
                  <path d="M10 3.5 5.5 8l4.5 4.5" />
                </svg>
              </button>
            )}
            {onNext && (
              <button type="button" aria-label="Next day" onClick={onNext} className={navBtn}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
                  <path d="m6 3.5 4.5 4.5L6 12.5" />
                </svg>
              </button>
            )}
          </div>
        )}
      </header>
      <div ref={box} className="relative max-h-[360px] overflow-y-auto overscroll-contain">
        <div className="relative ml-14 mr-3" style={{ height: y(to) + 12 }}>
          {/* Hour lines and labels. */}
          {Array.from({ length: endHour - startHour + 1 }, (_, i) => (
            <div key={i} aria-hidden className="absolute inset-x-0 border-t border-[color-mix(in_srgb,var(--color-ink)_7%,transparent)]" style={{ top: i * hourHeight + 6 }}>
              <span className="absolute -left-12 -top-2 w-9 text-right text-[11px] tabular-nums text-mute">{hhmm((startHour + i) * 60)}</span>
            </div>
          ))}
          {/* Free half hours you can book. Busy ones aren’t buttons. */}
          {onSlot &&
            slots.map((m) =>
              busy(m) ? null : (
                <button
                  key={m}
                  type="button"
                  onClick={() => onSlot(m)}
                  aria-label={`Book ${hhmm(m)} to ${hhmm(m + 30)}`}
                  className="group/sl absolute inset-x-0 flex items-center rounded-[7px] px-2 text-[12px] font-medium tabular-nums text-brand outline-none transition-[background-color,box-shadow] duration-150 hover:bg-[color-mix(in_srgb,var(--color-brand)_6%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_30%,transparent)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50"
                  style={{ top: y(m) + 7, height: hourHeight / 2 - 2 }}
                >
                  <span className="opacity-0 transition-opacity duration-150 group-hover/sl:opacity-100 group-focus-visible/sl:opacity-100">+ Book {hhmm(m)}</span>
                </button>
              ),
            )}
          {events.map((e) => {
            const c = cols.get(e.id) ?? { col: 0, cols: 1 };
            const s = Math.max(from, toMin(e.start));
            const en = Math.min(to, toMin(e.end));
            if (en <= s) return null;
            const h = y(en) - y(s) - 2;
            const short = h < 34;
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => onEventClick?.(e)}
                aria-label={`${e.title}, ${e.start} to ${e.end}${e.tentative ? ", on hold" : ""}${e.subtitle ? `, ${e.subtitle}` : ""}`}
                className={cx(
                  "absolute z-10 flex overflow-hidden rounded-[8px] pl-2.5 pr-2 text-left outline-none transition-[box-shadow,transform] duration-200 ease-[cubic-bezier(.16,1,.3,1)] animate-[aui218-in_.3s_cubic-bezier(.16,1,.3,1)_both] hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-1 focus-visible:ring-offset-paper",
                  short ? "items-center gap-1.5" : "flex-col gap-0.5 py-1.5",
                  e.accent
                    ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,var(--color-paper))] shadow-[inset_3px_0_0_var(--color-brand),inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]"
                    : "bg-paper shadow-[inset_3px_0_0_color-mix(in_srgb,var(--color-ink)_30%,transparent),0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_7%,transparent)]",
                  e.tentative && "bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-ink)_6%,transparent)_0_3px,transparent_3px_8px)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
                )}
                style={{ top: y(s) + 7, height: h, left: `calc(${(c.col / c.cols) * 100}% + 2px)`, width: `calc(${100 / c.cols}% - 4px)` }}
              >
                <span className="truncate text-[12.5px] font-medium tracking-[-0.005em] text-ink">
                  {e.tentative && <span className="mr-1.5 rounded-[4px] bg-paper px-1 py-px text-[10.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]">Hold</span>}
                  {e.title}
                </span>
                {!short && (
                  <span className="truncate text-[11.5px] tabular-nums text-ink-2">
                    {e.start}–{e.end}
                    {e.subtitle && ` · ${e.subtitle}`}
                  </span>
                )}
              </button>
            );
          })}
          {nowMin !== null && nowMin >= from && nowMin <= to && (
            <div aria-hidden className="pointer-events-none absolute inset-x-0 z-20 flex items-center" style={{ top: y(nowMin) + 6 }}>
              <span className="absolute -left-[52px] w-10 rounded-[5px] bg-brand py-px text-center text-[10.5px] font-medium tabular-nums text-on-brand shadow-[0_2px_6px_-2px_color-mix(in_srgb,var(--color-brand)_60%,transparent)]">{now}</span>
              <span className="-ml-1 size-2 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
              <span className="h-[1.5px] flex-1 bg-brand" />
            </div>
          )}
        </div>
      </div>
      {now && (
        <p className="sr-only">
          It is now {now}. {events.filter((e) => toMin(e.start) <= nowMin! && toMin(e.end) > nowMin!).map((e) => `${e.title} is in progress.`).join(" ")}
        </p>
      )}
    </section>
  );
}

export default DayTimeline;
