"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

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

  const navBtn = "flex size-7 items-center justify-center rounded-[6px] text-ink-2 outline-none transition-[background-color,box-shadow,color] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui217 flex w-full flex-col overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-aui217" precedence="asta">{CSS}</style>
      <header className="flex items-center gap-2 px-5 pb-3 pt-5">
        <div className="min-w-0 flex-1">
          <h2 id={`${uid}-h`} className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink" aria-live="polite">
            {range}
          </h2>
          <p className="mt-0.5 text-[13px] tabular-nums text-mute">
            {total} {total === 1 ? "event" : "events"} this week
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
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
        >
          Today
        </Button>
        <div className="flex items-center gap-0.5 rounded-[8px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <button type="button" aria-label="Previous week" onClick={() => shift(-1)} className={navBtn}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
              <path d="m15 6-6 6 6 6" />
            </svg>
          </button>
          <button type="button" aria-label="Next week" onClick={() => shift(1)} className={navBtn}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        </div>
      </header>

      <div className="px-4 pb-4 sm:px-5">
      <div role="group" aria-label="Days of the week" onKeyDown={onStripKey} key={key(week)} style={{ ["--aui217-dx" as string]: `${dir * 12}px` }} className="grid grid-cols-7 gap-0.5 rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] animate-[aui217-in_.35s_cubic-bezier(.16,1,.3,1)_both]">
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
                "flex min-w-0 flex-col items-center gap-0.5 rounded-[8px] py-1.5 outline-none transition-[background-color,box-shadow,color] duration-200 ease-[cubic-bezier(.16,1,.3,1)] focus-visible:ring-2 focus-visible:ring-brand/50",
                sel ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-ink-2 hover:text-ink",
              )}
            >
              <span className="text-[11px] text-mute">{fmt({ weekday: "short" }, d).slice(0, 2)}</span>
              <span className={cx("flex size-7 items-center justify-center rounded-full text-[14px] font-medium tabular-nums", isToday && "bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]")}>{d.getDate()}</span>
              <span aria-hidden className="flex h-1.5 items-center gap-0.5">
                {Array.from({ length: Math.min(n, 3) }, (_, j) => (
                  <span key={j} className={cx("size-1 rounded-full", sel ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_30%,transparent)]")} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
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
              <h3 className={cx("sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-paper/95 px-5 py-2 text-[12px] font-medium tabular-nums", key(d) === key(selected) ? "text-ink" : "text-mute")}>
                {fmt({ weekday: "short", day: "numeric", month: "short" }, d)}
                {isToday && <span className="rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-px text-[11px] text-brand">Today</span>}
                {evs.length > 0 && <span className="ml-auto font-normal text-mute">{evs.length}</span>}
              </h3>
              {evs.length === 0 ? (
                <div className="flex min-h-[44px] items-center justify-between gap-3 px-5 py-2">
                  <p className="text-[13px] text-mute">Nothing scheduled</p>
                  {onAdd && (
                    <Button variant="ghost" size="xs" onClick={() => onAdd(d)} className="text-brand" iconLeft={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M12 4v16" /><path d="M4 12h16" /></svg>}>
                      Add event
                    </Button>
                  )}
                </div>
              ) : (
                <ul className="px-2 py-1.5">
                  {evs.map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => onEventClick?.(e)}
                        className="flex min-h-[48px] w-full items-stretch gap-3 rounded-[8px] px-3 py-2 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50"
                      >
                        <span className="w-[64px] shrink-0 pt-px text-[12.5px] font-medium tabular-nums text-ink-2">
                          {e.start ? (
                            <>
                              {e.start}
                              {e.end && <span className="block text-[11.5px] font-normal text-mute">{e.end}</span>}
                            </>
                          ) : (
                            "All day"
                          )}
                        </span>
                        <span aria-hidden className={cx("w-[3px] shrink-0 rounded-full", e.accent ? "bg-brand shadow-[0_0_0_2px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,transparent)]")} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{e.title}</span>
                          {e.location && <span className="mt-0.5 block truncate text-[12px] text-mute">{e.location}</span>}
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
