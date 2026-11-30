"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/kit/avatar";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes asta-tm-left { to { transform: translateX(-50%) } }
@keyframes asta-tm-right { from { transform: translateX(-50%) } to { transform: none } }
.asta-tm-root[data-paused] .asta-tm-track, .asta-tm-row:hover .asta-tm-track, .asta-tm-row:focus-within .asta-tm-track { animation-play-state: paused }
@media (prefers-reduced-motion: reduce) { .asta-tm-marquee { display: none !important } .asta-tm-still { display: grid !important } }`;

export interface Testimonial {
  quote: string;
  name: string;
  /** Role and company, e.g. "Head of Product, Juniper Goods". */
  title?: string;
  avatar?: string;
  /** 1–5. Shows stars when set. */
  rating?: number;
}

export interface TestimonialsProps {
  items: Testimonial[];
  /** Two rows drifting in opposite directions, or a still grid. Reduced motion always gets the grid. */
  variant?: "marquee" | "grid";
  /** Seconds for one full loop of a row. */
  speed?: number;
  label?: string;
  className?: string;
}

function Card({ t, className }: { t: Testimonial; className?: string }) {
  return (
    <figure className={cx("flex flex-col justify-between gap-5 rounded-[12px] bg-paper-2 p-5", className)}>
      <div className="flex flex-col gap-3">
        {t.rating ? (
          <span className="flex gap-0.5 text-brand" role="img" aria-label={`${t.rating} out of 5`}>
            {Array.from({ length: 5 }, (_, i) => (
              <svg key={i} viewBox="0 0 24 24" className={cx("h-3.5 w-3.5", i >= t.rating! && "opacity-25")} fill="currentColor" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden>
                <path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8Z" />
              </svg>
            ))}
          </span>
        ) : null}
        <blockquote className="text-[14px] leading-relaxed text-ink">“{t.quote}”</blockquote>
      </div>
      <figcaption className="flex items-center gap-3">
        <Avatar name={t.name} src={t.avatar} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-medium">{t.name}</span>
          {t.title && <span className="block truncate text-[12px] text-mute">{t.title}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * Customer quotes. The marquee runs two rows in opposite directions with soft faded edges; hovering or focusing a row
 * stops it so it can be read, and it rests whenever it is off screen or the tab is hidden. The grid variant, and
 * anyone who prefers reduced motion, gets the same cards standing still.
 */
export function Testimonials({ items, variant = "marquee", speed = 60, label = "What customers say", className }: TestimonialsProps) {
  const root = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const el = root.current;
    if (!el || variant !== "marquee") return;
    let seen = false;
    const sync = () => setPaused(!seen || document.hidden);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [variant]);

  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half).length ? items.slice(half) : items.slice(0, half)];
  const grid = (
    <div className={cx("asta-tm-still grid gap-3 @min-[560px]:grid-cols-2 @min-[860px]:grid-cols-3", variant === "marquee" && "hidden")}>
      {items.map((t, i) => (
        <Card key={t.name + i} t={t} />
      ))}
    </div>
  );

  return (
    <section ref={root} aria-label={label} data-paused={paused || undefined} className={cx("asta-tm-root @container w-full", className)}>
      <style href="asta-testimonials" precedence="asta">{KEYFRAMES}</style>
      {variant === "marquee" && (
        <div className="asta-tm-marquee flex flex-col gap-3 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          {rows.map((row, r) => (
            <div key={r} className="asta-tm-row overflow-hidden">
              {/* Two copies side by side; the track slides by one copy and starts over without a seam. */}
              <ul
                className="asta-tm-track flex w-max will-change-transform"
                style={{ animation: `${r ? "asta-tm-right" : "asta-tm-left"} ${speed}s linear infinite` }}
              >
                {[0, 1].map((copy) =>
                  row.map((t, i) => (
                    <li key={`${copy}-${i}`} aria-hidden={copy === 1 || undefined} className="w-[300px] shrink-0 pr-3 sm:w-[340px]">
                      <Card t={t} className="h-full" />
                    </li>
                  )),
                )}
              </ul>
            </div>
          ))}
        </div>
      )}
      {grid}
    </section>
  );
}

export default Testimonials;
