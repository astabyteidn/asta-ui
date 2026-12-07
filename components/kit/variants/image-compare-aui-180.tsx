"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const TAG =
  "absolute inline-flex items-center gap-1 rounded-[7px] bg-paper/95 px-2 py-1 text-[11.5px] font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_2px_8px_-2px_rgb(0_0_0/0.25)]";

export interface WipeCompareProps {
  /** Image URL used for both layers. Style each layer with `topFilter` / `bottomFilter`, or pass two URLs. */
  src?: string;
  /** A second image for the bottom layer. Defaults to `src`. */
  bottomSrc?: string;
  alt?: string;
  width?: number;
  height?: number;
  /** CSS filter for the top layer, e.g. the "before" state. */
  topFilter?: string;
  bottomFilter?: string;
  topLabel?: string;
  bottomLabel?: string;
  /** Divider position from the top, 0–100. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Positions the divider snaps to from the buttons. */
  stops?: number[];
  label?: string;
  className?: string;
}

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/**
 * aui-180 · A top-to-bottom wipe for tall or layered pictures: drag the bar up and down, use the arrow keys, or
 * jump with the buttons below. Only transforms move: the top layer sits in a window that slides down while the
 * picture inside slides up, so nothing is clipped or repainted.
 */
export function WipeCompare({
  src = "/lab/art/parasol.webp",
  bottomSrc,
  alt = "Woman with a parasol on a hill",
  width = 900,
  height = 1115,
  topFilter = "sepia(.75) brightness(.78) contrast(.9) saturate(.8)",
  bottomFilter,
  topLabel = "Before cleaning",
  bottomLabel = "After cleaning",
  value,
  defaultValue = 45,
  onValueChange,
  stops = [0, 50, 100],
  label = "Wipe position",
  className,
}: WipeCompareProps) {
  const [inner, setInner] = useState(defaultValue);
  const pos = clamp(value ?? inner);
  const [drag, setDrag] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const rect = useRef<{ top: number; h: number } | null>(null);

  const set = (n: number) => {
    const v = Math.round(clamp(n) * 10) / 10;
    if (v === pos) return;
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };

  // Measure once per press, not per move.
  const start = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || !frame.current) return;
    // On touch, only the handle drags, so a swipe over the picture still scrolls the page.
    if (e.pointerType === "touch" && !(e.target as HTMLElement).closest("[data-wipe-handle]")) return;
    const r = frame.current.getBoundingClientRect();
    set(((e.clientY - r.top) / r.height) * 100);
    rect.current = { top: r.top, h: r.height };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(true);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    if (!drag || !rect.current) return;
    set(((e.clientY - rect.current.top) / rect.current.h) * 100);
  };
  const end = () => {
    setDrag(false);
    rect.current = null;
  };

  const onKey = (e: KeyboardEvent) => {
    const big = e.shiftKey ? 10 : 2;
    const next = { ArrowUp: pos - big, ArrowDown: pos + big, PageUp: pos - 20, PageDown: pos + 20, Home: 0, End: 100 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    set(next);
  };

  const glide = drag ? "none" : `transform .45s ${EASE}`;
  const img = (s: string, filter?: string, a = "") => (
    <img src={s} alt={a} width={width} height={height} loading="lazy" decoding="async" draggable={false} className="pointer-events-none h-full w-full select-none object-cover" style={{ filter }} />
  );

  return (
    <div className={cx("w-full", className)}>
      <div
        ref={frame}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className="relative w-full cursor-row-resize select-none overflow-hidden rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <div className="absolute inset-0">{img(bottomSrc ?? src, bottomFilter, `${alt}, ${bottomLabel.toLowerCase()}`)}</div>
        {/* Window down by (pos − 100)%, picture inside up by the same amount: the top pos% shows the top layer. */}
        <div className="absolute inset-0 overflow-hidden motion-reduce:!transition-none" style={{ transform: `translateY(${pos - 100}%)`, transition: glide }}>
          <div className="absolute inset-0 motion-reduce:!transition-none" style={{ transform: `translateY(${100 - pos}%)`, transition: glide }}>
            {img(src, topFilter, `${alt}, ${topLabel.toLowerCase()}`)}
          </div>
        </div>

        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[10px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" />
        <span className={cx(TAG, "left-3 top-3 transition-opacity duration-200", pos < 12 && "opacity-0")}>
          <svg viewBox="0 0 16 16" className="h-3 w-3 text-mute" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m4 10 4-4 4 4" />
          </svg>
          {topLabel}
        </span>
        <span className={cx(TAG, "bottom-3 left-3 transition-opacity duration-200", pos > 88 && "opacity-0")}>
          <svg viewBox="0 0 24 24" className="h-3 w-3 text-brand" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m6 9 6 6 6-6" />
          </svg>
          {bottomLabel}
        </span>

        {/* The divider rides a full-height layer that moves with transform. */}
        <div className="pointer-events-none absolute inset-0 motion-reduce:!transition-none" style={{ transform: `translateY(${pos}%)`, transition: glide }}>
          <div className="absolute inset-x-0 top-0 h-0.5 -translate-y-1/2 bg-paper shadow-[0_0_0_0.5px_rgb(0_0_0/0.2),0_2px_8px_rgb(0_0_0/0.25)]" />
          <div
            role="slider"
            data-wipe-handle
            tabIndex={0}
            aria-label={label}
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pos)}
            aria-valuetext={`${Math.round(pos)}% ${topLabel.toLowerCase()}`}
            onKeyDown={onKey}
            className={cx(
              "pointer-events-auto absolute right-4 top-0 grid h-8 w-11 cursor-grab touch-none -translate-y-1/2 place-items-center rounded-[9px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_0.5px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.12),0_8px_20px_-6px_rgb(0_0_0/0.45)] outline-none transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] focus-visible:ring-2 focus-visible:ring-brand/60 motion-reduce:transition-none",
              drag && "scale-[1.06] cursor-grabbing",
            )}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m7 9 5-5 5 5" />
              <path d="m7 15 5 5 5-5" />
            </svg>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div role="group" aria-label="Jump to" className="flex rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {stops.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={Math.round(pos) === s}
              onClick={() => set(s)}
              className="h-7 whitespace-nowrap rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
            >
              {s === 0 ? "All after" : s === 100 ? "All before" : `${s}%`}
            </button>
          ))}
        </div>
        <span className="whitespace-nowrap text-[12px] tabular-nums text-mute">
          <span className="font-medium text-ink">{Math.round(pos)}%</span> before
        </span>
      </div>
    </div>
  );
}

export default WipeCompare;
