"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type HistogramRange = [number, number];

export interface HistogramRangeSliderProps {
  /** Every value in the set, e.g. each listing’s price. The bars and the match count come from these. */
  values?: number[];
  min?: number;
  max?: number;
  step?: number;
  value?: HistogramRange;
  defaultValue?: HistogramRange;
  /** Fires on every move. */
  onChange?: (value: HistogramRange) => void;
  /** Fires when a drag ends, a key is pressed or a field is committed. */
  onCommit?: (value: HistogramRange) => void;
  /** Number of bars. Default 28. */
  bins?: number;
  /** Format a value for the fields’ hint and screen readers. */
  format?: (n: number) => string;
  label?: string;
  /** Noun for the count, e.g. ["home", "homes"]. */
  unit?: [string, string];
  /** Form field names for the low and high values. */
  names?: [string, string];
  /** Short unit inside the fields, e.g. "k". */
  suffix?: string;
  /** Line under the fields explaining the unit. */
  hint?: string;
  className?: string;
}

// A skewed price set in thousands of rupiah per night, so the bars have a real shape.
const SAMPLE = Array.from({ length: 360 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const r = a - Math.floor(a);
  const b = Math.sin(i * 78.233) * 12345.678;
  const s = b - Math.floor(b);
  return Math.round(150 + Math.pow(r, 1.8) * 2600 + s * 300);
});

const THUMB =
  "pointer-events-none absolute left-[-10px] top-1/2 h-0 w-[calc(100%+20px)] -translate-y-1/2 appearance-none bg-transparent outline-none " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-paper [&::-webkit-slider-thumb]:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_4px_10px_-2px_color-mix(in_srgb,var(--color-ink)_22%,transparent)] [&::-webkit-slider-thumb]:transition-[transform,box-shadow] [&::-webkit-slider-thumb]:duration-150 active:[&::-webkit-slider-thumb]:scale-110 active:[&::-webkit-slider-thumb]:cursor-grabbing " +
  "focus-visible:[&::-webkit-slider-thumb]:shadow-[0_0_0_1px_var(--color-brand),0_0_0_5px_color-mix(in_srgb,var(--color-brand)_25%,transparent)] " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-paper [&::-moz-range-thumb]:shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_4px_10px_-2px_color-mix(in_srgb,var(--color-ink)_22%,transparent)] " +
  "focus-visible:[&::-moz-range-thumb]:shadow-[0_0_0_1px_var(--color-brand),0_0_0_5px_color-mix(in_srgb,var(--color-brand)_25%,transparent)] motion-reduce:[&::-webkit-slider-thumb]:transition-none";

const FIELD =
  "h-10 w-full rounded-[9px] bg-paper-2 pl-3 pr-7 text-[16px] font-medium tabular-nums tracking-[-0.01em] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow,background-color] duration-150 hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] focus:bg-paper focus:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)] sm:text-[14px]";

/**
 * aui-117 · A price filter with the shape of the data above it. Bars show how many items sit at each price and
 * light up inside the range, the count updates as you drag, and two number fields take exact values. The thumbs
 * are native range inputs, so arrows, Page Up/Down and Home/End work out of the box.
 */
export function HistogramRangeSlider({
  values = SAMPLE,
  min = 0,
  max = 3200,
  step = 50,
  value,
  defaultValue = [600, 1800],
  onChange,
  onCommit,
  bins = 28,
  format = (n) => `Rp ${n.toLocaleString("id-ID")}k`,
  label = "Price per night",
  unit = ["stay", "stays"],
  names = ["price_min", "price_max"],
  suffix = "k",
  hint = "In thousands of rupiah.",
  className,
}: HistogramRangeSliderProps) {
  const uid = useId();
  const [inner, setInner] = useState<HistogramRange>(defaultValue);
  const [lo, hi] = value ?? inner;
  const [drafts, setDrafts] = useState<[string | null, string | null]>([null, null]);
  const [top, setTop] = useState<0 | 1>(1);

  const set = (next: HistogramRange) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const bars = useMemo(() => {
    const out = new Array(bins).fill(0) as number[];
    for (const v of values) {
      if (v < min || v > max) continue;
      out[Math.min(bins - 1, Math.floor(((v - min) / (max - min)) * bins))]++;
    }
    const peak = Math.max(1, ...out);
    return out.map((n) => n / peak);
  }, [values, bins, min, max]);
  const count = useMemo(() => values.filter((v) => v >= lo && v <= hi).length, [values, lo, hi]);

  const pct = (n: number) => ((n - min) / (max - min)) * 100;
  const snap = (n: number) => Math.min(max, Math.max(min, Math.round((n - min) / step) * step + min));

  const move = (i: 0 | 1, raw: number) => {
    setTop(i);
    set(i === 0 ? [Math.min(raw, hi - step), hi] : [lo, Math.max(raw, lo + step)]);
  };

  const commitField = (i: 0 | 1) => {
    const d = drafts[i];
    if (d === null) return;
    const n = Number(d.replace(/[^\d]/g, ""));
    setDrafts((x) => (i === 0 ? [null, x[1]] : [x[0], null]));
    if (!d.trim() || Number.isNaN(n)) return;
    const s = snap(n);
    const next: HistogramRange = i === 0 ? [Math.min(s, hi - step), hi] : [lo, Math.max(s, lo + step)];
    set(next);
    onCommit?.(next);
  };
  const fieldKey = (i: 0 | 1) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitField(i);
    }
    if (e.key === "Escape") setDrafts((x) => (i === 0 ? [null, x[1]] : [x[0], null]));
  };

  const atFull = lo === min && hi === max;

  return (
    <fieldset className={cx("w-full", className)} aria-describedby={`${uid}-count`}>
      <div className="flex items-baseline justify-between gap-3">
        <legend className="text-[15px] font-medium tracking-[-0.015em] text-ink">{label}</legend>
        <Button
          variant="ghost"
          size="xs"
          disabled={atFull}
          onClick={() => {
            set([min, max]);
            onCommit?.([min, max]);
          }}
          className="-mr-1.5"
        >
          Reset
        </Button>
      </div>
      <p id={`${uid}-count`} className="mt-0.5 text-[13px] tabular-nums text-mute" aria-live="polite">
        <span className="font-medium tabular-nums text-ink">{count}</span> of {values.length} {count === 1 ? unit[0] : unit[1]}
      </p>

      {/* The bars sit on the same scale as the track, so a thumb lines up with the bar under it. */}
      <div className="mt-6 flex h-[72px] items-end gap-[2px] px-2.5" aria-hidden>
        {bars.map((h, i) => {
          const from = min + ((max - min) * i) / bins;
          const to = min + ((max - min) * (i + 1)) / bins;
          const inside = to > lo && from < hi;
          return (
            <span
              key={i}
              className={cx("flex-1 origin-bottom rounded-t-[3px] rounded-b-[1px] transition-[background-color,opacity] duration-200", inside ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]")}
              style={{ height: `${Math.max(4, h * 100)}%` }}
            />
          );
        })}
      </div>
      <div className="relative mx-2.5 h-6">
        <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_9%,transparent)]" />
        <span className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-brand" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={lo}
          name={names[0]}
          aria-label={`Minimum ${label.toLowerCase()}`}
          aria-valuetext={format(lo)}
          onChange={(e) => move(0, Number(e.target.value))}
          onPointerUp={() => onCommit?.([lo, hi])}
          onKeyUp={() => onCommit?.([lo, hi])}
          className={cx(THUMB, top === 0 ? "z-20" : "z-10")}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={hi}
          name={names[1]}
          aria-label={`Maximum ${label.toLowerCase()}`}
          aria-valuetext={format(hi)}
          onChange={(e) => move(1, Number(e.target.value))}
          onPointerUp={() => onCommit?.([lo, hi])}
          onKeyUp={() => onCommit?.([lo, hi])}
          className={cx(THUMB, top === 1 ? "z-20" : "z-10")}
        />
      </div>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2.5">
        {([0, 1] as const).map((i) => (
          <div key={i} className={i === 1 ? "col-start-3" : ""}>
            <label htmlFor={`${uid}-f${i}`} className="text-[12px] font-medium text-mute">
              {i === 0 ? "Minimum" : "Maximum"}
            </label>
            <div className="relative mt-1.5">
              <input
                id={`${uid}-f${i}`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={drafts[i] ?? String(i === 0 ? lo : hi)}
                onChange={(e) => setDrafts((x) => (i === 0 ? [e.target.value, x[1]] : [x[0], e.target.value]))}
                onBlur={() => commitField(i)}
                onKeyDown={fieldKey(i)}
                aria-describedby={`${uid}-u`}
                className={FIELD}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-mute">{suffix}</span>
            </div>
          </div>
        ))}
        <span className="col-start-2 row-start-1 pb-2.5 text-mute" aria-hidden>
          –
        </span>
      </div>
      <p id={`${uid}-u`} className="mt-2 text-[12px] text-mute">
        {hint} Values snap to {step}
        {suffix}.
      </p>
    </fieldset>
  );
}

export default HistogramRangeSlider;
