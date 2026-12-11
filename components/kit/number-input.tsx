"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface NumberInputProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  /** Submits the value with a form through a hidden input. */
  name?: string;
  /** Text after the number, e.g. "seats" or "kg". */
  suffix?: ReactNode;
  size?: "sm" | "md";
  className?: string;
}

/** One digit as a vertical strip of 0–9 that rolls to its new position. */
function Digit({ d }: { d: number }) {
  return (
    <span className="relative inline-block h-[1.25em] w-[0.62em] overflow-hidden transition-[opacity,translate] duration-300 ease-[cubic-bezier(.16,1,.3,1)] [mask-image:linear-gradient(transparent,black_22%,black_78%,transparent)] starting:-translate-x-1 starting:opacity-0 motion-reduce:transition-none">
      <span
        className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
        style={{ transform: `translateY(${-d * 1.25}em)` }}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="flex h-[1.25em] items-center justify-center">
            {i}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * A stepper. Hold − or + and it repeats, faster the longer you hold. Arrow keys step, Page Up/Down step by
 * ten, Home/End jump to min/max, and typing digits enters a value.
 */
export function NumberInput({ value, defaultValue = 0, onChange, min = 0, max = 999, step = 1, label, name, suffix, size = "md", className }: NumberInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const latest = useRef(current);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typed = useRef({ text: "", at: 0 });
  const [bump, setBump] = useState<"min" | "max" | null>(null);

  useEffect(() => {
    latest.current = current;
  }, [current]);

  const set = (v: number) => {
    const next = Math.min(max, Math.max(min, v));
    if (next === latest.current) {
      // Already at a limit: nudge to say so.
      setBump(v < min ? "min" : v > max ? "max" : null);
      setTimeout(() => setBump(null), 260);
      return false;
    }
    latest.current = next;
    if (value === undefined) setInner(next);
    onChange?.(next);
    return true;
  };

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const hold = (dir: 1 | -1) => {
    stop();
    set(latest.current + dir * step);
    let delay = 380;
    const tick = () => {
      if (!set(latest.current + dir * step)) return stop();
      delay = Math.max(40, delay * 0.82);
      timer.current = setTimeout(tick, delay);
    };
    timer.current = setTimeout(tick, delay);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") set(current + step);
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") set(current - step);
    else if (e.key === "PageUp") set(current + step * 10);
    else if (e.key === "PageDown") set(current - step * 10);
    else if (e.key === "Home") set(min);
    else if (e.key === "End") set(max);
    else if (/^[0-9]$/.test(e.key)) {
      const now = e.timeStamp;
      const text = (now - typed.current.at > 900 ? "" : typed.current.text) + e.key;
      typed.current = { text, at: now };
      set(Number(text));
    } else return;
    e.preventDefault();
  };

  const digits = String(Math.abs(Math.round(current))).split("").map(Number);
  const big = size === "md";

  const btn = (dir: 1 | -1) => {
    const off = dir === 1 ? current >= max : current <= min;
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={dir === 1 ? "Increase" : "Decrease"}
        disabled={off}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          hold(dir);
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onContextMenu={(e) => e.preventDefault()}
        className={cx(
          "group/key relative flex shrink-0 select-none items-center justify-center bg-paper text-ink-2 outline-none transition-[background-color,color,box-shadow,scale,opacity] duration-150 [touch-action:manipulation] pointer-coarse:after:absolute pointer-coarse:after:-inset-2",
          "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_3px_rgb(0_0_0/0.14)] hover:text-brand active:scale-[.93] active:bg-[color-mix(in_srgb,var(--color-brand)_12%,var(--color-paper))] active:text-brand active:shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-brand)_30%,transparent)] disabled:bg-transparent disabled:text-mute disabled:opacity-40 disabled:shadow-none disabled:active:scale-100 motion-reduce:transition-none",
          big ? "h-10 w-10 rounded-lg" : "h-[26px] w-[26px] rounded-[5px]",
        )}
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {dir === 1 ? <path d="M12 5v14M5 12h14" /> : <path d="M5 12h14" />}
        </svg>
      </button>
    );
  };

  return (
    <div
      className={cx(
        "inline-flex items-center gap-1 bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
        big ? "h-12 rounded-xl p-1" : "h-8 rounded-lg p-[3px]",
        className,
      )}
    >
      {btn(-1)}
      <div
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuenow={current}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={onKey}
        className={cx(
          "flex h-full min-w-[3.25em] items-center justify-center gap-1.5 rounded-md px-1 font-medium tabular-nums tracking-[-0.02em] text-ink outline-none transition-transform duration-200 focus-visible:ring-2 focus-visible:ring-brand/50",
          big ? "text-[20px]" : "text-[14px]",
          bump === "max" && "-translate-y-0.5",
          bump === "min" && "translate-y-0.5",
        )}
      >
        <span className="inline-flex">
          {current < 0 && "−"}
          {digits.map((d, i) => (
            <Digit key={digits.length - i} d={d} />
          ))}
        </span>
        {suffix && <span className={cx("font-normal text-mute", big ? "text-[13px]" : "text-[12px]")}>{suffix}</span>}
      </div>
      {btn(1)}
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}

export default NumberInput;
