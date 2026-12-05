"use client";

import { Children, useEffect, useId, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface SnapRailProps {
  /** One child per card. */
  children: ReactNode;
  title: string;
  /** Muted line under the title. */
  description?: string;
  /** Card width as a Tailwind class. The next card always peeks in. */
  itemClassName?: string;
  /** A trailing link, e.g. "See all". */
  action?: ReactNode;
  className?: string;
}

const Arrow = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/**
 * A row of cards that scrolls natively, snaps card by card and lets the next one peek in. It is plain overflow
 * scrolling, so trackpads, touch and Shift+wheel feel like the platform. The arrows page by what fits, turn off at
 * the ends, and the header says which cards are in view. Visibility comes from an IntersectionObserver, not from
 * reading scroll positions.
 */
export function SnapRail({ children, title, description, itemClassName = "w-[78%] sm:w-[calc((100%-2rem)/3)]", action, className }: SnapRailProps) {
  const uid = useId();
  const rail = useRef<HTMLUListElement>(null);
  const items = Children.toArray(children);
  const n = items.length;
  const [visible, setVisible] = useState<number[]>([]);

  useEffect(() => {
    const root = rail.current;
    if (!root) return;
    const seen = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = Number((e.target as HTMLElement).dataset.i);
          if (e.isIntersecting) seen.add(i);
          else seen.delete(i);
        }
        setVisible([...seen].sort((a, b) => a - b));
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll("[data-i]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [n]);

  const first = visible[0] ?? 0;
  const last = visible[visible.length - 1] ?? 0;
  const atStart = !visible.length || first === 0;
  const atEnd = !visible.length || last === n - 1;

  const page = (dir: 1 | -1) => {
    const root = rail.current;
    if (!root) return;
    // Bring the card just past the visible ones to the leading edge.
    const target = root.querySelector<HTMLElement>(`[data-i="${dir === 1 ? Math.min(n - 1, last + 1) : Math.max(0, first - Math.max(1, visible.length))}"]`);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (target) root.scrollTo({ left: target.offsetLeft - 4, behavior: reduce ? "auto" : "smooth" });
  };

  const btn =
    "grid h-8 w-8 place-items-center rounded-[8px] text-ink outline-none transition-[background-color,opacity,transform] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.94] disabled:pointer-events-none disabled:opacity-35";

  return (
    <section aria-labelledby={`${uid}-t`} aria-roledescription="carousel" className={cx("w-full", className)}>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h3>
          <p className="mt-0.5 text-[13px] text-mute">
            {description && <span>{description} · </span>}
            <span aria-live="polite" className="tabular-nums">
              {visible.length ? (first === last ? `${first + 1} of ${n}` : `${first + 1}–${last + 1} of ${n}`) : `${n} items`}
            </span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          <div className="flex items-center gap-0.5 rounded-[10px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <button type="button" aria-label="Previous cards" aria-controls={`${uid}-r`} disabled={atStart} onClick={() => page(-1)} className={btn}>
            <Arrow d="M10 3.5 5.5 8l4.5 4.5" />
          </button>
          <button type="button" aria-label="Next cards" aria-controls={`${uid}-r`} disabled={atEnd} onClick={() => page(1)} className={btn}>
            <Arrow d="m6 3.5 4.5 4.5L6 12.5" />
          </button>
          </div>
        </div>
      </div>
      <ul
        ref={rail}
        id={`${uid}-r`}
        className="relative -mx-1 mt-4 flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto overscroll-x-contain px-1 pb-2 pt-1 [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        {items.map((child, i) => (
          <li key={i} data-i={i} aria-roledescription="slide" aria-label={`${i + 1} of ${n}`} className={cx("shrink-0 snap-start", itemClassName)}>
            {child}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SnapRail;
