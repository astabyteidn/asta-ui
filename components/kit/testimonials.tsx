"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/kit/avatar";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes asta-tm-left { to { transform: translateX(-50%) } }
@keyframes asta-tm-right { from { transform: translateX(-50%) } to { transform: none } }
@keyframes asta-tm-in { from { opacity: 0; transform: translateY(14px) scale(.98) } }
.asta-tm-root[data-paused] .asta-tm-track { animation-play-state: paused }
.asta-tm-card { transition: opacity .35s cubic-bezier(.16,1,.3,1) }
@media (hover: hover) { .asta-tm-row:hover .asta-tm-card:not(:hover), .asta-tm-still:hover .asta-tm-card:not(:hover) { opacity: .5 } }
@media (prefers-reduced-motion: reduce) { .asta-tm-marquee { display: none !important } .asta-tm-still { display: grid !important } .asta-tm-cell { animation: none !important } }`;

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

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className="asta-tm-card flex h-full flex-col justify-between gap-6 rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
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
        <blockquote className="text-[15px] leading-relaxed tracking-[-0.01em] text-ink">“{t.quote}”</blockquote>
      </div>
      <figcaption className="flex items-center gap-3">
        <Avatar name={t.name} src={t.avatar} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-[13.5px] font-medium">{t.name}</span>
          {t.title && <span className="block truncate text-[12.5px] text-mute">{t.title}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/** One drifting row. Under the pointer it eases to a stop instead of freezing, and eases back up after. */
function Row({ animation, children }: { animation: string; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const glide = (to: number) => {
    const a = track.current?.getAnimations()[0];
    if (!a) return;
    cancelAnimationFrame(raf.current);
    const step = () => {
      const next = a.playbackRate + (to - a.playbackRate) * 0.1;
      const there = Math.abs(to - next) < 0.02;
      a.playbackRate = there ? to : next;
      if (!there) raf.current = requestAnimationFrame(step);
    };
    step();
  };

  return (
    <div className="asta-tm-row -my-6 overflow-hidden py-6" onPointerEnter={() => glide(0)} onPointerLeave={() => glide(1)}>
      <ul ref={track} className="asta-tm-track flex w-max will-change-transform" style={{ animation }}>
        {children}
      </ul>
    </div>
  );
}

/**
 * Customer quotes. The marquee runs two rows in opposite directions with soft faded edges. Hovering a row eases
 * it to a stop and dims the other cards, and it rests whenever it is off screen or the tab is hidden. The grid variant, and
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
        <div key={t.name + i} className="asta-tm-cell" style={variant === "grid" ? { animation: `asta-tm-in .6s cubic-bezier(.16,1,.3,1) ${Math.min(i, 8) * 45}ms both` } : undefined}>
          <Card t={t} />
        </div>
      ))}
    </div>
  );

  return (
    <section ref={root} aria-label={label} data-paused={paused || undefined} className={cx("asta-tm-root @container w-full", className)}>
      <style href="asta-testimonials" precedence="asta">{KEYFRAMES}</style>
      {variant === "marquee" && (
        <div className="asta-tm-marquee -my-6 flex flex-col gap-3 py-6 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          {rows.map((row, r) => (
            // Two copies side by side; the track slides by one copy and starts over without a seam.
            <Row key={r} animation={`${r ? "asta-tm-right" : "asta-tm-left"} ${speed}s linear infinite`}>
              {[0, 1].map((copy) =>
                row.map((t, i) => (
                  <li key={`${copy}-${i}`} aria-hidden={copy === 1 || undefined} className="w-[300px] shrink-0 pr-3 sm:w-[340px]">
                    <Card t={t} />
                  </li>
                )),
              )}
            </Row>
          ))}
        </div>
      )}
      {grid}
    </section>
  );
}

export default Testimonials;
