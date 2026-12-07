"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { SnapRail } from "@/components/kit/variants/carousel-aui-162";

// Public-domain paintings, self-hosted as webp.
const ITEMS = [
  { src: "/lab/art/poppies.webp", w: 1200, h: 887, title: "Poppy field", meta: "Workshop · 6 seats left", price: 350000 },
  { src: "/lab/art/wheat.webp", w: 1200, h: 954, title: "Wheat in summer", meta: "Workshop · 2 seats left", price: 350000 },
  { src: "/lab/art/parasol.webp", w: 900, h: 1115, title: "Painting figures outdoors", meta: "Course · 4 weeks", price: 1200000 },
  { src: "/lab/art/bathers.webp", w: 1200, h: 796, title: "Water and reflections", meta: "Workshop · Full", price: 350000, full: true },
  { src: "/lab/art/grande-jatte.webp", w: 1200, h: 798, title: "Pointillism basics", meta: "Course · 3 weeks", price: 950000 },
  { src: "/lab/art/hoarfrost.webp", w: 1055, h: 742, title: "Winter light", meta: "Workshop · 9 seats left", price: 300000 },
];

export default function Demo() {
  const [saved, setSaved] = useState<string[]>([]);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[860px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6">
        <SnapRail
          title="Workshops this month"
          description="Astabyte Studio, Bandung"
          action={
            <Button href="#" variant="ghost" size="sm" onClick={(e) => e.preventDefault()} className="max-sm:hidden">
              See all
            </Button>
          }
        >
          {ITEMS.map((it) => {
            const on = saved.includes(it.title);
            return (
              <article key={it.title} className="group/card">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-paper-2 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                  <img src={it.src} alt="" width={it.w} height={it.h} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover/card:scale-[1.03] motion-reduce:transition-none" />
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={`${on ? "Remove" : "Save"} ${it.title}`}
                    onClick={() => setSaved((s) => (on ? s.filter((x) => x !== it.title) : [...s, it.title]))}
                    className="absolute right-2 top-2 z-[1] grid h-8 w-8 place-items-center rounded-full bg-paper/95 text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] outline-none transition-[transform,background-color] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.92]"
                  >
                    <svg viewBox="0 0 16 16" className="h-4 w-4" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
                      <path d="M4 2.5h8v11L8 10.5l-4 3z" />
                    </svg>
                  </button>
                </div>
                <h4 className="mt-3 truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{it.title}</h4>
                <p className="mt-0.5 truncate text-[12.5px] text-mute">{it.meta}</p>
                <p className={`mt-1.5 whitespace-nowrap text-[13.5px] font-medium tabular-nums ${it.full ? "text-mute line-through" : "text-ink"}`}>
                  Rp {it.price.toLocaleString("id-ID")}
                  {it.full && <span className="sr-only"> (sold out)</span>}
                </p>
              </article>
            );
          })}
        </SnapRail>
        <p className="mt-3 text-[12.5px] text-mute" aria-live="polite">
          {saved.length ? `${saved.length} saved for later.` : "Scroll sideways, or use the arrows."}
        </p>
      </div>
    </div>
  );
}
