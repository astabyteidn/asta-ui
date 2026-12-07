"use client";

import { useId, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface ShadePick {
  /** Hue, 0–360. */
  hue: number;
  /** Step name of the picked shade, e.g. "600". */
  step: string;
  /** The picked shade as lowercase `#rrggbb`. */
  hex: string;
  /** The whole scale, step → hex. */
  scale: Record<string, string>;
}

export interface ShadeScalePickerProps {
  /** Hue, 0–360 (controlled). */
  hue?: number;
  defaultHue?: number;
  /** Picked step (controlled). */
  step?: string;
  defaultStep?: string;
  /** Saturation of the scale, 0–100. */
  saturation?: number;
  onChange?: (pick: ShadePick) => void;
  label?: string;
  className?: string;
}

const STEPS: [string, number][] = [
  ["50", 97],
  ["100", 93],
  ["200", 85],
  ["300", 74],
  ["400", 62],
  ["500", 52],
  ["600", 44],
  ["700", 36],
  ["800", 27],
  ["900", 19],
];

/** HSL (0–360, 0–100, 0–100) to lowercase `#rrggbb`. */
export function hslToHex(h: number, s: number, l: number) {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

/** WCAG contrast ratio between two hex colours. */
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const build = (hue: number, sat: number) => Object.fromEntries(STEPS.map(([k, l]) => [k, hslToHex(hue, sat, l)]));

/**
 * aui-119 · Build a brand colour from one hue. Slide the hue, get a ten-step scale, pick the shade for buttons
 * and see its contrast against white and black text, with a pass or fail word for each.
 */
export function ShadeScalePicker({ hue, defaultHue = 228, step, defaultStep = "600", saturation = 82, onChange, label = "Brand colour", className }: ShadeScalePickerProps) {
  const id = useId();
  const [innerHue, setInnerHue] = useState(defaultHue);
  const [innerStep, setInnerStep] = useState(defaultStep);
  const h = hue ?? innerHue;
  const st = step ?? innerStep;
  const scale = build(h, saturation);
  const hex = scale[st] ?? scale["600"];

  const emit = (nh: number, ns: string) => {
    const sc = build(nh, saturation);
    onChange?.({ hue: nh, step: ns, hex: sc[ns], scale: sc });
  };
  const setHue = (nh: number) => {
    if (hue === undefined) setInnerHue(nh);
    emit(nh, st);
  };
  const setStep = (ns: string) => {
    if (step === undefined) setInnerStep(ns);
    emit(h, ns);
  };

  const onWhite = contrast(hex, "#ffffff");
  const onBlack = contrast(hex, "#000000");
  const textOn = onWhite >= onBlack ? "#ffffff" : "#000000";
  const keys = STEPS.map(([k]) => k);

  return (
    <div
      role="group"
      aria-labelledby={`${id}-l`}
      className={cx(
        "w-full max-w-[460px] rounded-[14px] bg-paper p-5 text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p id={`${id}-l`} className="text-[15px] font-medium tracking-[-0.015em]">
          {label}
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-paper-2 py-0.5 pl-1 pr-1.5 font-mono text-[11.5px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <span aria-hidden className="h-3 w-3 rounded-[3px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] transition-[background-color] duration-200" style={{ backgroundColor: hex }} />
          {hex}
        </span>
      </div>

      {/* Preview: the shade as a real button and a link on white. */}
      <div className="mt-5 flex flex-wrap items-center gap-4 rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        <span
          className="inline-flex h-9 items-center rounded-[8px] bg-[image:linear-gradient(rgb(255_255_255/0.12),transparent)] px-3.5 text-[13.5px] font-medium tracking-[-0.01em] shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(0_0_0/0.18),0_1px_2px_rgb(0_0_0/0.12),0_4px_12px_-4px_rgb(0_0_0/0.25)] transition-[background-color,color] duration-200"
          style={{ backgroundColor: hex, color: textOn }}
        >
          Start free trial
        </span>
        <span className="text-[13.5px] font-medium underline decoration-1 underline-offset-[3px]" style={{ color: hex }}>
          View pricing
        </span>
      </div>

      <label htmlFor={`${id}-h`} className="mt-6 flex items-baseline justify-between text-[12px]">
        <span className="font-medium text-ink-2">Hue</span>
        <span className="tabular-nums text-mute">{h}°</span>
      </label>
      <input
        id={`${id}-h`}
        type="range"
        min={0}
        max={360}
        value={h}
        onChange={(e) => setHue(Number(e.target.value))}
        className={cx(
          "mt-2.5 h-3 w-full cursor-pointer appearance-none rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
          "[&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-paper [&::-webkit-slider-thumb]:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.14),0_4px_10px_-2px_rgb(0_0_0/0.22)]",
          "[&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-paper [&::-moz-range-thumb]:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.14),0_4px_10px_-2px_rgb(0_0_0/0.22)]",
        )}
        style={{ background: `linear-gradient(90deg, ${[0, 60, 120, 180, 240, 300, 360].map((x) => hslToHex(x, saturation, 52)).join(",")})` }}
      />

      <p className="mt-6 text-[12px] font-medium text-ink-2" id={`${id}-s`}>
        Shade for buttons
      </p>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-s`}
        className="mt-2.5 grid grid-cols-10 gap-[3px] rounded-[10px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
        onKeyDown={(e) => {
          const i = keys.indexOf(st);
          const n = e.key === "ArrowRight" || e.key === "ArrowDown" ? i + 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? i - 1 : null;
          if (n === null || n < 0 || n >= keys.length) return;
          e.preventDefault();
          setStep(keys[n]);
          (e.currentTarget.children[n] as HTMLElement).focus();
        }}
      >
        {STEPS.map(([k]) => {
          const c = scale[k];
          const picked = k === st;
          const ink = contrast(c, "#ffffff") >= contrast(c, "#000000") ? "#ffffff" : "#000000";
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={picked}
              aria-label={`${k}, ${c}`}
              tabIndex={picked ? 0 : -1}
              onClick={() => setStep(k)}
              className={cx(
                "relative grid h-12 place-items-end justify-center rounded-[6px] pb-1 text-[10px] font-medium tabular-nums outline-none transition-[background-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.16,1,.3,1)] focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 focus-visible:ring-offset-paper motion-reduce:transition-none",
                picked ? "z-[1] -translate-y-0.5 shadow-[0_0_0_2px_var(--color-paper),0_0_0_3px_color-mix(in_srgb,var(--color-ink)_30%,transparent),0_6px_14px_-6px_rgb(0_0_0/0.4)]" : "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] hover:-translate-y-px",
              )}
              style={{ backgroundColor: c, color: ink }}
            >
              {picked && (
                <svg strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className="absolute left-1/2 top-1.5 size-3.5 -translate-x-1/2" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="m4 12 5.5 5.5L20 7" />
                </svg>
              )}
              <span className="max-sm:hidden">{k}</span>
            </button>
          );
        })}
      </div>

      <dl className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 text-[12px]">
        {[
          { name: "White text", ratio: onWhite },
          { name: "Black text", ratio: onBlack },
        ].map((r) => {
          const pass = r.ratio >= 4.5;
          return (
            <div key={r.name} className="rounded-[10px] bg-paper-2 px-3.5 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <dt className="text-mute">{r.name}</dt>
              <dd className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                <span className="whitespace-nowrap text-[18px] font-medium leading-none tracking-[-0.02em] tabular-nums">{r.ratio.toFixed(2)}:1</span>
                <span className={cx("whitespace-nowrap rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium", pass ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]")}>
                  {pass ? "✓ AA pass" : "✕ Fails AA"}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export default ShadeScalePicker;
