"use client";

import { Fragment, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "cubic-bezier(.16,1,.3,1)";

const KEYFRAMES = `@keyframes aui187-rank { from { opacity: 0; transform: translateY(40%) } }`;

export interface RankedListProps<T extends { id: string }> {
  items: T[];
  onReorder: (items: T[]) => void;
  renderItem: (item: T, state: { rank: number; above: boolean }) => ReactNode;
  /** Accessible name of the list. */
  label: string;
  /** Text used in buttons and announcements. Defaults to the id. */
  getLabel?: (item: T) => string;
  /** Draws a line under this many rows, e.g. 3 for "the top three ship". */
  cutoff?: number;
  /** Words on the line. */
  cutoffLabel?: ReactNode;
  disabled?: boolean;
  className?: string;
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = list.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
};

const Arrow = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const BTN =
  "grid h-9 w-9 shrink-0 place-items-center rounded-[7px] text-mute outline-none transition-[background-color,color,transform,opacity] duration-150 hover:bg-paper-2 hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-25 sm:h-8 sm:w-8";

/**
 * A ranking you set with buttons instead of dragging: up, down and to the top. It works the same with a thumb,
 * a mouse or a keyboard (Alt + arrows inside a row), shows each rank as a number, and can draw a cut-off line.
 * Rows glide to their new places and every move is announced.
 */
export function RankedList<T extends { id: string }>({ items, onReorder, renderItem, label, getLabel = (it) => it.id, cutoff, cutoffLabel = "Above the line makes the cut", disabled, className }: RankedListProps<T>) {
  const rows = useRef(new Map<string, HTMLLIElement>());
  const flip = useRef<Map<string, number> | null>(null);
  const refocus = useRef<{ id: string; dir: "up" | "down" } | null>(null);
  const [say, setSay] = useState("");

  useLayoutEffect(() => {
    const m = flip.current;
    flip.current = null;
    if (m && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rows.current.forEach((el, id) => {
        const old = m.get(id);
        if (old === undefined) return;
        const d = old - el.getBoundingClientRect().top;
        if (Math.abs(d) > 0.5) el.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 380, easing: EASE });
      });
    }
    // A row that reached an end loses the button it was using: hand focus to the one still enabled.
    const r = refocus.current;
    refocus.current = null;
    if (!r) return;
    const row = rows.current.get(r.id);
    const active = document.activeElement as HTMLButtonElement | null;
    if (row && (!active || active.disabled || !row.contains(active))) {
      const btn = row.querySelector<HTMLButtonElement>(`[data-dir="${r.dir}"]:not(:disabled)`) ?? row.querySelector<HTMLButtonElement>("button:not(:disabled)");
      btn?.focus();
    }
  }, [items]);

  const go = (from: number, to: number, dir: "up" | "down") => {
    if (disabled || to < 0 || to >= items.length || to === from) return;
    const m = new Map<string, number>();
    rows.current.forEach((el, id) => m.set(id, el.getBoundingClientRect().top));
    flip.current = m;
    const it = items[from];
    refocus.current = { id: it.id, dir: to === 0 ? "down" : to === items.length - 1 ? "up" : dir };
    onReorder(move(items, from, to));
    const crossed = cutoff !== undefined && (from < cutoff) !== (to < cutoff);
    setSay(`${getLabel(it)} moved to ${to + 1} of ${items.length}${crossed ? (to < cutoff ? ", above the line" : ", below the line") : ""}.`);
  };

  const onRowKey = (e: KeyboardEvent, i: number) => {
    if (!e.altKey) return;
    if (e.key === "ArrowUp") go(i, i - 1, "up");
    else if (e.key === "ArrowDown") go(i, i + 1, "down");
    else return;
    e.preventDefault();
  };

  return (
    <div className={cx("w-full", className)}>
      <style href="asta-aui187" precedence="asta">{KEYFRAMES}</style>
      <ol aria-label={label} className="flex flex-col gap-1.5">
        {items.map((it, i) => {
          const name = getLabel(it);
          const above = cutoff !== undefined && i < cutoff;
          return (
            <Fragment key={it.id}>
              <li
                ref={(el) => {
                  if (el) rows.current.set(it.id, el);
                  else rows.current.delete(it.id);
                }}
                onKeyDown={(e) => onRowKey(e, i)}
                className={cx(
                  "relative flex min-h-[56px] items-center gap-3 rounded-[10px] bg-paper py-2 pl-2.5 pr-1.5 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] focus-within:ring-2 focus-within:ring-brand/30",
                  disabled && "opacity-60",
                )}
              >
                <span
                  aria-hidden
                  className={cx(
                    "grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-[8px] text-[13px] font-medium tabular-nums transition-[background-color,color] duration-200",
                    above
                      ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]"
                      : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
                  )}
                >
                  <span key={i} className="block animate-[aui187-rank_.36s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:animate-none">
                    {i + 1}
                  </span>
                </span>
                <div className="min-w-0 flex-1">{renderItem(it, { rank: i + 1, above })}</div>
                <div className="flex shrink-0 items-center">
                  <button type="button" data-dir="top" aria-label={`Move ${name} to the top`} disabled={disabled || i === 0} onClick={() => go(i, 0, "up")} className={cx(BTN, "max-sm:hidden")}>
                    <Arrow d="M4 3h8M8 13V6.5M5 9.5l3-3 3 3" />
                  </button>
                  <button type="button" data-dir="up" aria-label={`Move ${name} up`} disabled={disabled || i === 0} onClick={() => go(i, i - 1, "up")} className={BTN}>
                    <Arrow d="M8 12.5v-9M4.5 7 8 3.5 11.5 7" />
                  </button>
                  <button type="button" data-dir="down" aria-label={`Move ${name} down`} disabled={disabled || i === items.length - 1} onClick={() => go(i, i + 1, "down")} className={BTN}>
                    <Arrow d="M8 3.5v9M4.5 9 8 12.5 11.5 9" />
                  </button>
                </div>
              </li>
              {cutoff !== undefined && i === cutoff - 1 && i < items.length - 1 && (
                <li aria-hidden className="flex items-center gap-2.5 px-1 py-1.5">
                  <span className="h-px flex-1 [background:repeating-linear-gradient(90deg,color-mix(in_srgb,var(--color-brand)_55%,transparent)_0_4px,transparent_4px_8px)]" />
                  <span className="shrink-0 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">{cutoffLabel}</span>
                  <span className="h-px flex-1 [background:repeating-linear-gradient(90deg,color-mix(in_srgb,var(--color-brand)_55%,transparent)_0_4px,transparent_4px_8px)]" />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
      <p aria-live="assertive" className="sr-only">
        {say}
      </p>
    </div>
  );
}

export default RankedList;
