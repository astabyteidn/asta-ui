"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui217-in { from { opacity: 0; transform: translateX(var(--aui217-dx, 12px)) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui217 * { animation: none !important } }
`;

export interface AgendaEvent {
  id: string;
  title: string;
  /** The day, as "YYYY-MM-DD" or a Date. */
  date: string | Date;
  /** "HH:MM". Leave out for all-day events. */
  start?: string;
  end?: string;
  location?: string;
  /** Draw it in the accent colour, e.g. for your own events. */
  accent?: boolean;
}

export interface WeekAgendaProps {
  events: AgendaEvent[];
  /** Override "today", handy for demos and tests. */
  today?: string | Date;
  /** 0 = Sunday, 1 = Monday. Default 1. */
  weekStartsOn?: 0 | 1;
  /** BCP 47 locale for day and month names. */
  locale?: string;
  onEventClick?: (event: AgendaEvent) => void;
  /** Shows "Add event" on empty days. */
  onAdd?: (day: Date) => void;
  className?: string;
}

const toDate = (d: string | Date) => {
  if (d instanceof Date) return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day);
};
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const startOfWeek = (d: Date, ws: number) => addDays(d, -((d.getDay() - ws + 7) % 7));
const mins = (t?: string) => (t ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)) : -1);

/**
 * aui-217 · A week at a glance: a strip of seven days with event counts over one scrolling agenda for the whole
 * week. Pick a day to jump to it, step weeks with the arrows or go back to today. ← → move along the strip,
 * Home and End jump to the week’s ends. Empty days say so instead of disappearing.
 */
export function WeekAgenda({ events, today: todayProp, weekStartsOn = 1, locale = "en-GB", onEventClick, onAdd, className }: WeekAgendaProps) {
  const uid = useId();
  const [today] = useState(() => toDate(todayProp ?? new Date()));
  const [week, setWeek] = useState(() => startOfWeek(today, weekStartsOn));
  const [selected, setSelected] = useState(today);
  const [dir, setDir] = useState(1);
  const list = useRef<HTMLDivElement>(null);
  const groups = useRef(new Map<string, HTMLElement>());
  const dayBtns = useRef<(HTMLButtonElement | null)[]>([]);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(week, i)), [week]);
  const byDay = useMemo(() => {
    const m = new Map<string, AgendaEvent[]>();
    for (const e of events) {
      const k = key(toDate(e.date));
      m.set(k, [...(m.get(k) ?? []), e]);
    }
    for (const v of m.values()) v.sort((a, b) => mins(a.start) - mins(b.start));
    return m;
  }, [events]);

  const fmt = (o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(locale, o).format(d);
  const range = `${fmt({ day: "numeric", month: "short" }, days[0])} – ${fmt({ day: "numeric", month: "short", year: "numeric" }, days[6])}`;
  const total = days.reduce((n, d) => n + (byDay.get(key(d))?.length ?? 0), 0);

  // Scroll the agenda only (never the page) so the day’s heading sits at the top.
  const scrollTo = (d: Date, smooth: boolean) => {
    const g = groups.current.get(key(d));
    const box = list.current;
    if (!g || !box) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: g.offsetTop, behavior: smooth && !still ? "smooth" : "auto" });
  };
  const jump = (d: Date) => {
    setSelected(d);
    scrollTo(d, true);
  };
  // A week change renders new groups first, then scrolls to the picked day.
  const pending = useRef<Date | null>(null);
  useEffect(() => {
    if (!pending.current) return;
    scrollTo(pending.current, false);
    pending.current = null;
  }, [week]);
  const shift = (n: number) => {
    const next = addDays(week, n * 7);
    const inWeek = key(startOfWeek(today, weekStartsOn)) === key(next);
    const day = inWeek ? today : next;
    setDir(n);
    setWeek(next);
    setSelected(day);
    pending.current = day;
  };

  const onStripKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = days.findIndex((d) => key(d) === key(selected));
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? 6 : null;
    if (n === null) return;
    e.preventDefault();
    if (n < 0 || n > 6) {
      shift(n < 0 ? -1 : 1);
      return;
    }
    jump(days[n]);
    dayBtns.current[n]?.focus();
  };

  const navBtn = "flex size-8 items-center justify-center rounded-[7px] text-ink-2 outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui217 flex w-full flex-col overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]", className)}>
      <style href="asta-aui217" precedence="asta">{CSS}</style>
      <header className="flex items-center gap-2 px-4 pb-2 pt-3.5">
        <div className="min-w-0 flex-1">
          <h2 id={`${uid}-h`} className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink" aria-live="polite">
            {range}
          </h2>
          <p className="text-[12px] text-mute">
            {total} {total === 1 ? "event" : "events"} this week
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const w = startOfWeek(today, weekStartsOn);
            setDir(w > week ? 1 : -1);
            setSelected(today);
            if (key(w) === key(week)) scrollTo(today, true);
            else {
              pending.current = today;
              setWeek(w);
            }
          }}
          disabled={key(startOfWeek(today, weekStartsOn)) === key(week) && key(selected) === key(today)}
          className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] transition-[background-color] duration-150 hover:bg-paper-2 disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          Today
        </button>
        <button type="button" aria-label="Previous week" onClick={() => shift(-1)} className={navBtn}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
            <path d="M10 3.5 5.5 8l4.5 4.5" />
          </svg>
        </button>
        <button type="button" aria-label="Next week" onClick={() => shift(1)} className={navBtn}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
            <path d="m6 3.5 4.5 4.5L6 12.5" />
          </svg>
        </button>
      </header>

      <div role="group" aria-label="Days of the week" onKeyDown={onStripKey} key={key(week)} style={{ ["--aui217-dx" as string]: `${dir * 12}px` }} className="grid grid-cols-7 gap-1 px-3 pb-3 animate-[aui217-in_.35s_cubic-bezier(.16,1,.3,1)_both]">
        {days.map((d, i) => {
          const n = byDay.get(key(d))?.length ?? 0;
          const sel = key(d) === key(selected);
          const isToday = key(d) === key(today);
          return (
            <button
              key={key(d)}
              ref={(el) => {
                dayBtns.current[i] = el;
              }}
              type="button"
              aria-pressed={sel}
              tabIndex={sel ? 0 : -1}
              aria-label={`${fmt({ weekday: "long", day: "numeric", month: "long" }, d)}${isToday ? ", today" : ""}, ${n} ${n === 1 ? "event" : "events"}`}
              onClick={() => jump(d)}
              className={cx(
                "flex flex-col items-center gap-0.5 rounded-[9px] py-1.5 outline-none transition-[background-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
                sel ? "bg-ink text-paper" : "text-ink hover:bg-paper-2",
              )}
            >
              <span className={cx("text-[11px] uppercase tracking-[0.04em]", sel ? "text-paper/80" : "text-mute")}>{fmt({ weekday: "short" }, d).slice(0, 2)}</span>
              <span className={cx("flex size-7 items-center justify-center rounded-full text-[14px] tabular-nums", isToday && !sel && "shadow-[inset_0_0_0_1.5px_var(--color-brand)] font-medium text-brand")}>{d.getDate()}</span>
              <span className={cx("text-[10.5px] tabular-nums", sel ? "text-paper/80" : "text-mute")}>{n ? n : "–"}</span>
            </button>
          );
        })}
      </div>

      <div ref={list} className="relative max-h-[300px] overflow-y-auto overscroll-contain border-t border-line">
        {days.map((d) => {
          const evs = byDay.get(key(d)) ?? [];
          const isToday = key(d) === key(today);
          return (
            <section
              key={key(d)}
              ref={(el) => {
                if (el) groups.current.set(key(d), el);
                else groups.current.delete(key(d));
              }}
              aria-label={fmt({ weekday: "long", day: "numeric", month: "long" }, d)}
            >
              <h3 className={cx("sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-paper px-4 py-1.5 text-[12px] font-medium", key(d) === key(selected) ? "text-ink" : "text-mute")}>
                {fmt({ weekday: "short", day: "numeric", month: "short" }, d)}
                {isToday && <span className="rounded-[4px] bg-brand px-1.5 text-[10.5px] leading-[16px] text-on-brand">Today</span>}
              </h3>
              {evs.length === 0 ? (
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <p className="text-[13px] text-mute">Nothing scheduled</p>
                  {onAdd && (
                    <button type="button" onClick={() => onAdd(d)} className="rounded-[6px] px-1.5 py-1 text-[12.5px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
                      Add event
                    </button>
                  )}
                </div>
              ) : (
                <ul className="py-1">
                  {evs.map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => onEventClick?.(e)}
                        className="flex w-full items-stretch gap-3 px-4 py-2 text-left outline-none transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,transparent)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50"
                      >
                        <span className="w-[74px] shrink-0 pt-px text-[12.5px] tabular-nums text-ink-2">
                          {e.start ? (
                            <>
                              {e.start}
                              {e.end && <span className="block text-[11.5px] text-mute">{e.end}</span>}
                            </>
                          ) : (
                            "All day"
                          )}
                        </span>
                        <span aria-hidden className={cx("w-[3px] shrink-0 rounded-full", e.accent ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_25%,transparent)]")} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-medium text-ink">{e.title}</span>
                          {e.location && <span className="block truncate text-[12px] text-mute">{e.location}</span>}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}

export default WeekAgenda;
