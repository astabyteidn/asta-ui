"use client";

import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

export interface EventCalendarItem {
  id: string;
  title: string;
  /** The day it happens. Only the date part is used. */
  date: Date;
  /** Already formatted, e.g. "09:30" or "All day". */
  time?: string;
  /** Highlight it in the accent colour. */
  accent?: boolean;
  /** Optional detail shown in the day list. */
  note?: string;
}

export interface EventCalendarProps {
  events: EventCalendarItem[];
  /** The selected day. Pass with `onSelect` to control it. */
  selected?: Date;
  defaultSelected?: Date;
  onSelect?: (day: Date) => void;
  /** Override "today", handy for demos and tests. */
  today?: Date;
  /** BCP 47 locale for month and weekday names. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday. */
  weekStartsOn?: 0 | 1;
  onEventClick?: (event: EventCalendarItem) => void;
  className?: string;
}

const KEYFRAMES = `@keyframes kit-ec-next { from { opacity: 0; transform: translateX(32px) } }
@keyframes kit-ec-prev { from { opacity: 0; transform: translateX(-32px) } }
@keyframes kit-ec-up { from { opacity: 0; transform: translateY(6px) } }
@media (prefers-reduced-motion: reduce) { .kit-ec, .kit-ec * { animation: none !important; transition-duration: 0s !important; } }`;

const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const month0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const addMonths = (d: Date, n: number) => {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
};
const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
/** Minutes after midnight for a sort. "All day" and untimed events give -1 so they come first. */
const minutesOf = (e: EventCalendarItem) => {
  const m = /(\d{1,2})(?:[:.](\d{2}))?\s*([ap])?\.?\s*m?\b/i.exec(e.time ?? "");
  if (!m) return -1;
  let h = Number(m[1]) % 24;
  const ap = m[3]?.toLowerCase();
  if (ap === "p" && h < 12) h += 12;
  if (ap === "a" && h === 12) h = 0;
  return h * 60 + Number(m[2] ?? 0);
};

// "Today" is only known in the browser (the server may sit in another time zone). The server snapshot is
// null and the client fills it in after hydration, so the markup always matches. Read once per day key.
const noop = () => () => {};
const todayStamp = () => day0(new Date()).getTime();
/** Stand-in month for the first render before today is known. The grid keeps its size but stays hidden. */
const PLACEHOLDER = new Date(2000, 0, 1);

function Arrow({ dir }: { dir: 1 | -1 }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === 1 ? "M9.5 6l6 6-6 6" : "M14.5 6l-6 6 6 6"} />
    </svg>
  );
}

const navBtn =
  "grid h-8 w-8 place-items-center rounded-lg text-ink-2 outline-none transition-[background-color,color,scale] duration-150 active:scale-90 pointer-coarse:h-11 pointer-coarse:w-11 hover:bg-ink/6 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50";

/**
 * A month calendar with a dot per event (titles once it is wide) and a list for the selected day. The blue
 * tile glides to the day you pick and months slide in from the side you moved to. Arrow keys move by day and week, Home and End jump to the week's ends, Page Up and Page
 * Down change the month, and Enter selects.
 */
export function EventCalendar({ events, selected, defaultSelected, onSelect, today: todayProp, locale, weekStartsOn = 1, onEventClick, className }: EventCalendarProps) {
  const stamp = useSyncExternalStore(noop, todayStamp, () => null);
  const now = stamp === null ? null : new Date(stamp);
  const today = todayProp ? day0(todayProp) : now;
  const [inner, setInner] = useState<Date | null>(() => {
    const d = defaultSelected ?? todayProp;
    return d ? day0(d) : null;
  });
  // Null only on the server and the first client render when nothing pins a date.
  const known = selected ? day0(selected) : (inner ?? today);
  const ready = known !== null;
  const sel = known ?? PLACEHOLDER;
  const [viewState, setView] = useState<Date | null>(() => (known ? month0(known) : null));
  const view = viewState ?? month0(sel);
  const [focusState, setFocusDay] = useState<Date | null>(null);
  const focusDay = focusState ?? sel;
  const [dir, setDir] = useState<1 | -1 | 0>(0);
  const grid = useRef<HTMLDivElement>(null);
  const wantFocus = useRef(false);

  // A controlled `selected` that lands in another month brings that month into view.
  const [seen, setSeen] = useState(ready ? keyOf(sel) : "");
  if (ready && seen !== keyOf(sel)) {
    setSeen(keyOf(sel));
    setFocusDay(sel);
    if (!viewState) setView(month0(sel));
    else if (!sameMonth(sel, viewState)) {
      setDir(sel > view ? 1 : -1);
      setView(month0(sel));
    }
  }

  const byDay = useMemo(() => {
    const m = new Map<string, EventCalendarItem[]>();
    for (const e of events) {
      const k = keyOf(e.date);
      m.set(k, [...(m.get(k) ?? []), e]);
    }
    // Timed events in order; "All day" and untimed ones first.
    m.forEach((list) => list.sort((a, b) => minutesOf(a) - minutesOf(b)));
    return m;
  }, [events]);

  const fmt = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      long: new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
      head: new Intl.DateTimeFormat(locale, { weekday: "long", month: "short", day: "numeric" }),
    }),
    [locale],
  );

  // The weeks the month needs. The grid keeps one height, so it never jumps between months.
  const offset0 = (view.getDay() - weekStartsOn + 7) % 7;
  const start = addDays(view, -offset0);
  const weeks = Math.ceil((offset0 + new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate()) / 7);
  const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
  const weekdays = days.slice(0, 7).map((d) => fmt.weekday.format(d));
  // The focusable cell: the focused day if it's on screen, else the 1st of the month.
  const tabDay = days.some((d) => keyOf(d) === keyOf(focusDay)) ? focusDay : view;

  useLayoutEffect(() => {
    if (!wantFocus.current) return;
    wantFocus.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${keyOf(focusDay)}"]`)?.focus();
  }, [focusDay, view]);

  const goMonth = (n: number) => {
    setDir(n > 0 ? 1 : -1);
    setView(addMonths(view, n));
  };

  const pick = (d: Date, focus = true) => {
    if (selected === undefined) setInner(d);
    onSelect?.(d);
    setFocusDay(d);
    if (!sameMonth(d, view)) {
      // The grid re-mounts for the new month, so put focus back on the picked day.
      wantFocus.current = focus;
      setDir(d > view ? 1 : -1);
      setView(month0(d));
    }
  };

  const moveFocus = (d: Date) => {
    wantFocus.current = true;
    setFocusDay(d);
    if (!sameMonth(d, view)) {
      setDir(d > view ? 1 : -1);
      setView(month0(d));
    }
  };

  const onKey = (e: KeyboardEvent, d: Date) => {
    const offset = (d.getDay() - weekStartsOn + 7) % 7;
    const to: Record<string, () => Date> = {
      ArrowLeft: () => addDays(d, -1),
      ArrowRight: () => addDays(d, 1),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -offset),
      End: () => addDays(d, 6 - offset),
      PageUp: () => addMonths(d, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(d, e.shiftKey ? 12 : 1),
    };
    if (to[e.key]) {
      e.preventDefault();
      moveFocus(to[e.key]());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(d);
    }
  };

  const dayEvents = byDay.get(keyOf(sel)) ?? [];
  const rows = Array.from({ length: weeks }, (_, r) => days.slice(r * 7, r * 7 + 7));
  const at = days.findIndex((d) => keyOf(d) === keyOf(sel));
  // Quiet days also list what comes next, so there is always something to read.
  const next = dayEvents.length < 3 ? events.filter((e) => day0(e.date) > sel).sort((a, b) => day0(a.date).getTime() - day0(b.date).getTime() || minutesOf(a) - minutesOf(b)).slice(0, 3) : [];

  return (
    <div className={cx("kit-ec @container w-full", !ready && "invisible", className)} aria-hidden={!ready || undefined}>
      <style href="asta-event-calendar" precedence="asta">{KEYFRAMES}</style>
      <div className="grid overflow-hidden rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] @2xl:grid-cols-[minmax(0,1fr)_264px]">
        <div className="min-w-0 p-4 @md:p-5">
          <header className="mb-3 flex items-center gap-1">
            <h3 className="mr-auto pl-1 text-[17px] font-medium tracking-[-0.02em] text-ink" aria-live="polite">
              {fmt.month.format(view)}
            </h3>
            <button
              type="button"
              onClick={() => today && pick(today, false)}
              className="h-8 rounded-lg px-3 text-[13px] font-medium text-ink-2 outline-none transition-colors duration-150 hover:bg-ink/6 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 pointer-coarse:h-11"
            >
              Today
            </button>
            <button type="button" aria-label="Previous month" onClick={() => goMonth(-1)} className={navBtn}>
              <Arrow dir={-1} />
            </button>
            <button type="button" aria-label="Next month" onClick={() => goMonth(1)} className={navBtn}>
              <Arrow dir={1} />
            </button>
          </header>

          <div ref={grid} role="grid" aria-label={fmt.month.format(view)} className="overflow-hidden">
            <div role="row" className="grid grid-cols-7 pb-1">
              {weekdays.map((w) => (
                <span key={w} role="columnheader" className="text-center text-[12px] font-medium text-mute @4xl:px-2.5 @4xl:text-left">
                  {w}
                </span>
              ))}
            </div>
            <div
              key={keyOf(view)}
              role="rowgroup"
              className="relative grid h-[318px] @4xl:h-[560px]"
              style={{ gridTemplateRows: `repeat(${weeks}, minmax(0, 1fr))`, animation: dir ? `${dir > 0 ? "kit-ec-next" : "kit-ec-prev"} .45s ${CURVE}` : undefined }}
            >
              {/* One tile for the picked day. It glides from day to day. */}
              {at >= 0 && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-0 top-0 p-0.5 transition-transform duration-400 ease-[cubic-bezier(.16,1,.3,1)]"
                  style={{ width: `${100 / 7}%`, height: `${100 / weeks}%`, transform: `translate(${(at % 7) * 100}%, ${Math.floor(at / 7) * 100}%)` }}
                >
                  <span className="mx-auto block h-full max-w-[56px] rounded-xl bg-brand shadow-[0_6px_14px_-6px_color-mix(in_srgb,var(--color-brand)_60%,transparent)] @4xl:max-w-none @4xl:bg-[color-mix(in_srgb,var(--color-brand)_9%,transparent)] @4xl:shadow-[inset_0_0_0_1.5px_var(--color-brand)]" />
                </span>
              )}
              {rows.map((week, r) => (
                <div key={r} role="row" className="relative grid grid-cols-7">
                  {week.map((d) => {
                    const k = keyOf(d);
                    const list = byDay.get(k) ?? [];
                    const out = !sameMonth(d, view);
                    const isToday = !!today && k === keyOf(today);
                    const isSel = k === keyOf(sel);
                    const label = `${fmt.long.format(d)}${isToday ? ", today" : ""}, ${list.length ? `${list.length} event${list.length > 1 ? "s" : ""}` : "no events"}`;
                    return (
                      <button
                        key={k}
                        type="button"
                        role="gridcell"
                        data-day={k}
                        aria-label={label}
                        aria-selected={isSel}
                        aria-current={isToday ? "date" : undefined}
                        tabIndex={k === keyOf(tabDay) ? 0 : -1}
                        onClick={() => pick(d)}
                        onKeyDown={(e) => onKey(e, d)}
                        onFocus={() => {
                          if (k !== keyOf(focusDay)) setFocusDay(d);
                        }}
                        className="group relative flex min-w-0 flex-col items-center justify-center gap-1 p-0.5 outline-none @4xl:items-stretch @4xl:justify-start @4xl:p-2"
                      >
                        <span
                          aria-hidden
                          className={cx(
                            "absolute inset-0.5 mx-auto max-w-[56px] rounded-xl transition-colors duration-150 group-focus-visible:shadow-[inset_0_0_0_2px_color-mix(in_srgb,var(--color-brand)_55%,transparent)] @4xl:max-w-none",
                            !isSel && "group-hover:bg-ink/6",
                            !isSel && isToday && "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-brand)_45%,transparent)]",
                            isSel && "group-focus-visible:shadow-[inset_0_0_0_2px_var(--color-brand),inset_0_0_0_3.5px_var(--color-paper)]",
                          )}
                        />
                        <span
                          className={cx(
                            "relative text-[14px] leading-none tabular-nums transition-colors duration-200 @4xl:px-0.5 @4xl:text-left @4xl:text-[13px]",
                            isSel ? "font-medium text-on-brand @4xl:text-brand" : isToday ? "font-medium text-brand" : out ? "text-mute/60" : "text-ink",
                          )}
                        >
                          {d.getDate()}
                        </span>
                        {/* Dots on a small calendar, titles on a wide one. */}
                        <span className="relative flex h-[5px] gap-[3px] @4xl:hidden" aria-hidden>
                          {list.slice(0, 3).map((ev) => (
                            <span key={ev.id} className={cx("h-[5px] w-[5px] rounded-full transition-colors duration-200", isSel ? "bg-on-brand" : ev.accent ? "bg-brand" : "bg-ink/30", out && "opacity-50")} />
                          ))}
                        </span>
                        <span className="relative mt-1 hidden min-w-0 flex-col gap-0.5 text-left @4xl:flex" aria-hidden>
                          {list.slice(0, 2).map((ev) => (
                            <span
                              key={ev.id}
                              className={cx(
                                "truncate rounded-[5px] px-1.5 text-[11.5px] leading-[19px]",
                                ev.accent ? "bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] text-brand" : "bg-ink/6 text-ink-2",
                                out && "opacity-50",
                              )}
                            >
                              {ev.title}
                            </span>
                          ))}
                          {list.length > 2 && <span className="px-1.5 text-[11.5px] leading-4 text-mute">{list.length - 2} more</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside aria-label="Selected day" className="min-w-0 border-t border-ink/8 bg-[color-mix(in_srgb,var(--color-paper-2)_55%,var(--color-paper))] p-4 @md:p-5 @2xl:border-l @2xl:border-t-0">
          <div key={keyOf(sel)} style={{ animation: `kit-ec-up .4s ${CURVE}` }}>
            <p className={cx("text-[12.5px] font-medium", today && keyOf(sel) === keyOf(today) ? "text-brand" : "text-mute")}>{today && keyOf(sel) === keyOf(today) ? "Today" : "Selected"}</p>
            <h4 className="mt-0.5 text-[17px] font-medium tracking-[-0.02em] text-ink">{fmt.head.format(sel)}</h4>
            {dayEvents.length ? (
              <ul className="mt-4 flex flex-col gap-1.5">
                {dayEvents.map((ev, i) => {
                  const body = (
                    <>
                      <span aria-hidden className={cx("absolute inset-y-2.5 left-2 w-[3px] rounded-full", ev.accent ? "bg-brand" : "bg-ink/20")} />
                      <span className="block truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{ev.title}</span>
                      <span className="mt-0.5 block text-[12.5px] tabular-nums text-mute">
                        {ev.time ?? "All day"}
                        {ev.note && `, ${ev.note}`}
                      </span>
                    </>
                  );
                  const cls =
                    "relative block w-full rounded-[10px] bg-paper py-2.5 pl-5 pr-3 text-left shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent),0_1px_2px_rgb(0_0_0/0.05)]";
                  return (
                    <li key={ev.id} style={{ animation: `kit-ec-up .4s ${CURVE} ${i * 45}ms both` }}>
                      {onEventClick ? (
                        <button
                          type="button"
                          onClick={() => onEventClick(ev)}
                          className={cx(cls, "outline-none transition-[background-color,scale] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_4%,var(--color-paper))] active:scale-[.985] focus-visible:ring-2 focus-visible:ring-brand/50")}
                        >
                          {body}
                        </button>
                      ) : (
                        <div className={cls}>{body}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 rounded-[10px] border border-dashed border-ink/15 px-3 py-3 text-[13.5px] text-mute">Nothing planned.</p>
            )}
            {next.length > 0 && (
              <>
                <p className="mt-5 text-[12.5px] font-medium text-mute">Coming up</p>
                <ul className="-mx-2 mt-1 flex flex-col">
                  {next.map((ev, i) => (
                    <li key={ev.id} style={{ animation: `kit-ec-up .4s ${CURVE} ${(dayEvents.length + i) * 45}ms both` }}>
                      <button
                        type="button"
                        onClick={() => pick(day0(ev.date), false)}
                        className="flex w-full items-center gap-3 rounded-[10px] px-2 py-1.5 text-left outline-none transition-colors duration-150 hover:bg-ink/6 focus-visible:ring-2 focus-visible:ring-brand/50"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-content-center rounded-lg bg-paper text-center shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                          <span className="text-[10.5px] leading-3 text-mute">{fmt.weekday.format(ev.date)}</span>
                          <span className="text-[14px] font-medium leading-4 tabular-nums text-ink">{ev.date.getDate()}</span>
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13.5px] text-ink">{ev.title}</span>
                          <span className="block text-[12.5px] tabular-nums text-mute">{ev.time ?? "All day"}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default EventCalendar;
