"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";

export interface RangeOption {
  value: string;
  /** Short label, e.g. "1W". */
  label: string;
  /** Read out instead of the short label, e.g. "1 week". */
  spoken?: string;
  /** Not available, e.g. no data that far back. Give a reason in `reason`. */
  disabled?: boolean;
  reason?: string;
}

export interface RangeSegmentedProps {
  options?: RangeOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Names the control for screen readers. */
  label?: string;
  /** Stretch to the parent's width. */
  full?: boolean;
  className?: string;
}

const OPTIONS: RangeOption[] = [
  { value: "1d", label: "1D", spoken: "1 day" },
  { value: "1w", label: "1W", spoken: "1 week" },
  { value: "1m", label: "1M", spoken: "1 month" },
  { value: "3m", label: "3M", spoken: "3 months" },
  { value: "1y", label: "1Y", spoken: "1 year" },
  { value: "all", label: "All", spoken: "All time" },
];

/**
 * aui-135 · A compact range switch for charts. Signature: equal-width ticks with a thin brand rule that glides
 * underneath on transform alone, ← → that skip disabled ranges, and a reason for every range you can't pick.
 */
export function RangeSegmented({ options = OPTIONS, value, defaultValue, onChange, label = "Time range", full, className }: RangeSegmentedProps) {
  const id = useId();
  const first = options.find((o) => !o.disabled)?.value ?? "";
  const [inner, setInner] = useState(defaultValue ?? first);
  const current = value ?? inner;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(0, options.findIndex((o) => o.value === current));
  const pick = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    const jump = e.key === "Home" ? 0 : e.key === "End" ? options.length - 1 : -1;
    if (!step && jump < 0) return;
    e.preventDefault();
    const len = options.length;
    let n = i;
    if (jump >= 0) {
      n = jump;
      const dir = jump === 0 ? 1 : -1;
      for (let t = 0; t < len && options[n].disabled; t++) n = (n + dir + len) % len;
    } else {
      for (let t = 0; t < len; t++) {
        n = (n + step + len) % len;
        if (!options[n].disabled) break;
      }
    }
    if (options[n].disabled) return;
    pick(options[n].value);
    refs.current[n]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx("relative grid rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]", full ? "w-full" : "w-fit", className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` } as CSSProperties}
    >
      {/* The rule: one column wide, moved by whole columns. */}
      <span aria-hidden className="pointer-events-none absolute inset-[3px]">
        <span
          className="absolute bottom-0 left-0 flex h-full justify-center transition-[transform] duration-300 motion-reduce:transition-none"
          style={{ width: `${100 / options.length}%`, transform: `translateX(${index * 100}%)`, transitionTimingFunction: EASE }}
        >
          <span className="absolute inset-0 rounded-[6px] bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" />
          <span className="absolute bottom-[3px] h-[2px] w-[36%] rounded-full bg-brand" />
        </span>
      </span>
      {options.map((o, i) => {
        const on = i === index;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={o.spoken}
            aria-describedby={o.disabled && o.reason ? `${id}-${i}` : undefined}
            disabled={o.disabled}
            title={o.disabled ? o.reason : o.spoken}
            tabIndex={on ? 0 : -1}
            onClick={() => pick(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cx(
              "relative z-[1] h-8 min-w-10 rounded-[6px] px-2.5 text-[12.5px] font-medium tracking-[-0.005em] tabular-nums outline-none transition-[color] duration-150",
              on ? "text-ink" : "text-mute hover:text-ink",
              "disabled:cursor-not-allowed disabled:text-mute disabled:line-through disabled:decoration-[1px]",
              "focus-visible:ring-2 focus-visible:ring-brand/50",
            )}
          >
            {o.label}
            {o.disabled && o.reason && (
              <span id={`${id}-${i}`} className="sr-only">
                {o.reason}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default RangeSegmented;
