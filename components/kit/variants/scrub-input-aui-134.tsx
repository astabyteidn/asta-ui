"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui134-num { from { opacity: .4; transform: translateY(2px) } }
@media (prefers-reduced-motion: reduce) { .aui134 * { animation: none !important; transition-duration: 0s !important } }`;

export interface RulerScrubProps {
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** A labelled long tick every N steps. Default 10. */
  majorEvery?: number;
  /** Pixels between two ticks. Default 10. */
  gap?: number;
  /** Shown after the number. */
  unit?: string;
  format?: (n: number) => string;
  /** Quick picks shown as buttons under the ruler. */
  presets?: number[];
  /** A line under the value, e.g. what it means in money. */
  caption?: (n: number) => string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/**
 * aui-134 · A ruler you drag under a fixed needle, like a camera dial. Each tick is one step, the big number
 * updates as it passes, and presets jump straight to common values. Arrow keys work on the ruler.
 */
export function RulerScrub({ label, value, defaultValue, onChange, min = 0, max = 100, step = 1, majorEvery = 10, gap = 10, unit, format, presets, caption, name, disabled, className }: RulerScrubProps) {
  const uid = useId();
  const drag = useRef<{ x: number; from: number } | null>(null);
  const [inner, setInner] = useState(defaultValue ?? min);
  const [dragging, setDragging] = useState(false);

  const v = value ?? inner;
  const dp = decimals(step);
  const show = (n: number) => (format ? format(n) : n.toFixed(dp));
  const count = Math.round((max - min) / step);
  // Very long rulers draw every Nth tick, so the DOM stays small.
  const every = Math.max(1, Math.ceil(count / 400));
  const index = Math.round((v - min) / step);

  const set = (n: number) => {
    const snapped = Number(Math.min(max, Math.max(min, Math.round((n - min) / step) * step + min)).toFixed(dp));
    if (snapped === v) return;
    if (value === undefined) setInner(snapped);
    onChange?.(snapped);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    drag.current = { x: e.clientX, from: v };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    // Pulling the ruler left brings bigger numbers under the needle.
    set(d.from - ((e.clientX - d.x) / gap) * step);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const keys = (e: KeyboardEvent) => {
    const big = e.shiftKey ? majorEvery : 1;
    const map: Record<string, number> = {
      ArrowRight: v + step * big,
      ArrowUp: v + step * big,
      ArrowLeft: v - step * big,
      ArrowDown: v - step * big,
      PageUp: v + step * majorEvery,
      PageDown: v - step * majorEvery,
      Home: min,
      End: max,
    };
    if (e.key in map) {
      e.preventDefault();
      set(map[e.key]!);
    }
  };

  const ticks = [];
  for (let i = 0; i <= count; i += every) {
    const major = i % majorEvery === 0;
    ticks.push(
      <span key={i} className="absolute bottom-0 flex flex-col items-center" style={{ left: i * gap, transform: "translateX(-50%)" }}>
        {major && <span className="mb-1.5 text-[10.5px] tabular-nums text-mute">{show(min + i * step)}</span>}
        <span className={cx("w-px rounded-full", major ? "h-4 bg-[color-mix(in_srgb,var(--color-ink)_45%,transparent)]" : "h-2.5 bg-[color-mix(in_srgb,var(--color-ink)_20%,transparent)]")} />
      </span>,
    );
  }

  return (
    <div className={cx("aui134 w-full", disabled && "opacity-50", className)}>
      <style href="asta-aui134" precedence="asta">{CSS}</style>
      {name && <input type="hidden" name={name} value={v} />}
      <div className="flex items-baseline justify-between gap-3">
        <span id={`${uid}-l`} className="text-[12px] text-mute">
          {label}
        </span>
        <span className="whitespace-nowrap text-right">
          <span key={v} className="inline-block text-[28px] font-medium leading-none tabular-nums tracking-[-0.035em] text-ink" style={{ animation: dragging ? undefined : "aui134-num .25s cubic-bezier(.16,1,.3,1) both" }}>
            {show(v)}
          </span>
          {unit && <span className="ml-0.5 text-[15px] text-mute">{unit}</span>}
        </span>
      </div>
      {caption && <p className="mt-1.5 text-right text-[12px] tabular-nums text-mute">{caption(v)}</p>}

      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={`${uid}-l`}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={v}
        aria-valuetext={`${show(v)}${unit ?? ""}`}
        aria-disabled={disabled || undefined}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
        className={cx(
          "relative mt-3 h-[60px] touch-none select-none rounded-[10px] bg-paper-2 outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50",
          disabled ? "cursor-not-allowed" : dragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        {/* The strip starts at the centre and slides under the needle. Edges fade inside the well. */}
        <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[10px] [mask-image:linear-gradient(90deg,transparent,black_18%,black_82%,transparent)]">
        <div
          className={cx("absolute bottom-2 left-1/2 top-0 ease-[cubic-bezier(.16,1,.3,1)] will-change-transform", dragging ? "transition-none" : "transition-[transform] duration-300 motion-reduce:transition-none")}
          style={{ transform: `translateX(${-index * gap}px)`, width: count * gap }}
        >
          {ticks}
        </div>
        </div>
        <span aria-hidden className="absolute bottom-1.5 left-1/2 top-3 w-[2px] -translate-x-1/2 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]" />
        <span aria-hidden className="absolute left-1/2 top-1.5 h-0 w-0 -translate-x-1/2 border-x-[4px] border-t-[5px] border-x-transparent border-t-brand" />
      </div>

      {presets && presets.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-0.5 rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:w-fit" role="group" aria-label={`${label} presets`}>
          {presets.map((p) => {
            const on = p === v;
            return (
              <button
                key={p}
                type="button"
                disabled={disabled}
                aria-pressed={on}
                onClick={() => set(p)}
                className={cx(
                  "h-7 flex-1 whitespace-nowrap rounded-[6px] px-2.5 text-[12px] font-medium tabular-nums outline-none transition-[background-color,color,box-shadow,transform] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[.97] sm:flex-none",
                  on ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-mute hover:text-ink",
                )}
              >
                {show(p)}
                {unit}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default RulerScrub;
