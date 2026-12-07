"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@media (prefers-reduced-motion: reduce) { .aui161 * { transition-duration: 0s !important } }`;

export interface GalleryImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Shown under the stage, e.g. "Detail, lower left". */
  caption?: string;
}

export interface ThumbGalleryProps {
  images: GalleryImage[];
  /** Accessible name, e.g. "Product photos". */
  label?: string;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (i: number) => void;
  /** Stage shape. Images are cropped to it with object-cover. */
  aspect?: string;
  className?: string;
}

const Arrow = ({ dir }: { dir: "prev" | "next" }) => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={dir === "prev" ? "M10 3.5 5.5 8l4.5 4.5" : "m6 3.5 4.5 4.5L6 12.5"} />
  </svg>
);

/**
 * A product gallery: one large stage and a strip of thumbnails. Photos cross-fade instead of sliding, so the eye
 * stays put. Swipe the stage, use the arrows or the Left and Right keys, or pick a thumbnail. The strip scrolls to
 * keep the current one in view. Only the current photo and its neighbours load.
 */
export function ThumbGallery({ images, label = "Photos", index, defaultIndex = 0, onIndexChange, aspect = "4/3", className }: ThumbGalleryProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultIndex);
  const n = images.length;
  const cur = Math.min(Math.max(0, index ?? inner), Math.max(0, n - 1));
  const strip = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  // Photos that have been near the current one stay mounted so going back is instant.
  const [seen, setSeen] = useState(() => new Set([cur]));
  const want = [cur, (cur + 1) % n, (cur - 1 + n) % n].filter((i) => !seen.has(i));
  if (n && want.length) setSeen((s) => new Set([...s, ...want]));

  const go = (i: number) => {
    const next = (i + n) % n;
    if (index === undefined) setInner(next);
    onIndexChange?.(next);
  };

  // Keep the current thumbnail in view. Measured once per change, never per frame.
  useEffect(() => {
    const box = strip.current;
    const el = box?.children[cur] as HTMLElement | undefined;
    if (!box || !el) return;
    const left = el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2;
    box.scrollTo({ left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [cur]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(cur + 1);
    else if (e.key === "ArrowLeft") go(cur - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(n - 1);
    else return;
    e.preventDefault();
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(cur + (dx < 0 ? 1 : -1));
  };

  if (!n) return <p className="text-[13px] text-mute">No photos yet.</p>;
  const img = images[cur];
  const navBtn =
    "absolute top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-paper/95 text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_6px_16px_-6px_color-mix(in_srgb,var(--color-ink)_30%,transparent),inset_0_1px_0_var(--color-highlight)] outline-none transition-[opacity,transform,background-color] duration-200 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.94] sm:opacity-0 sm:group-hover/stage:opacity-100 sm:focus-visible:opacity-100";

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cx("aui161 w-full", className)}>
      <style href="asta-carousel-aui-161" precedence="asta">{CSS}</style>
      <div
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={() => (start.current = null)}
        aria-describedby={`${uid}-c`}
        className="group/stage relative touch-pan-y select-none overflow-hidden rounded-[12px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        style={{ aspectRatio: aspect }}
      >
        {images.map((m, i) =>
          seen.has(i) ? (
            <img key={m.src} width={m.width} height={m.height}
              src={m.src}
              alt={i === cur ? m.alt : ""}
              aria-hidden={i !== cur}
              loading={i === cur ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className={cx(
                "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)]",
                i === cur ? "scale-100 opacity-100" : "scale-[1.02] opacity-0",
              )}
            />
          ) : null,
        )}
        <span className="absolute bottom-2.5 right-2.5 rounded-[6px] bg-paper/95 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]" aria-hidden>
          {cur + 1} / {n}
        </span>
        {n > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => go(cur - 1)} className={cx(navBtn, "left-2.5")}>
              <Arrow dir="prev" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => go(cur + 1)} className={cx(navBtn, "right-2.5")}>
              <Arrow dir="next" />
            </button>
          </>
        )}
      </div>
      <p id={`${uid}-c`} className="mt-3 min-h-[18px] truncate text-[13px] text-mute" aria-live="polite">
        <span className="sr-only">
          Photo {cur + 1} of {n}.{" "}
        </span>
        {img.caption ?? img.alt}
      </p>
      {n > 1 && (
        <div ref={strip} role="group" aria-label="Thumbnails" className="-mx-1 mt-2 flex gap-2 overflow-x-auto overscroll-x-contain px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {images.map((m, i) => (
            <button
              key={m.src}
              type="button"
              aria-label={`Show photo ${i + 1}: ${m.alt}`}
              aria-current={i === cur || undefined}
              onClick={() => go(i)}
              className={cx(
                "relative h-14 w-[72px] shrink-0 overflow-hidden rounded-[8px] bg-paper-2 outline-none transition-[opacity,box-shadow,transform] duration-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50",
                i === cur ? "opacity-100 shadow-[0_0_0_2px_var(--color-paper),0_0_0_3.5px_var(--color-ink)]" : "opacity-55 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:opacity-100",
              )}
            >
              <img src={m.src} alt="" width={m.width} height={m.height} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export default ThumbGallery;
