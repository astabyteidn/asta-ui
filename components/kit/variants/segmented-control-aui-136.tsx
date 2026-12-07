"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";

export interface CardSegment {
  value: string;
  title: string;
  /** One short line under the title, e.g. "1–2 days". */
  caption?: string;
  /** Pinned to the right of the title, e.g. a price or "Free". */
  meta?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface CardSegmentedProps {
  segments?: CardSegment[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Visible label above the control. */
  label?: string;
  /** Short help under the label. */
  hint?: string;
  className?: string;
}

const icon = (d: string) => (
  <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const SEGMENTS: CardSegment[] = [
  { value: "light", title: "Light", caption: "White paper, dark ink", icon: icon("M10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM10 2v1.5M10 16.5V18M2 10h1.5M16.5 10H18M4.3 4.3l1.1 1.1M14.6 14.6l1.1 1.1M4.3 15.7l1.1-1.1M14.6 5.4l1.1-1.1") },
  { value: "dark", title: "Dark", caption: "Easier at night", icon: icon("M16 12.2A6.5 6.5 0 0 1 7.8 4 6.5 6.5 0 1 0 16 12.2Z") },
  { value: "system", title: "System", caption: "Follows your device", icon: icon("M3 4.5h14v9H3zM7 16.5h6M10 13.5v3") },
];

/**
 * aui-136 · A segmented control made of cards. Signature: each option has an icon, a title and a caption, and a
 * raised card slides under the pick. Side by side from tablet width, stacked on phones, and the card follows in
 * both directions with transform only.
 */
export function CardSegmented({ segments = SEGMENTS, value, defaultValue, onChange, label = "Appearance", hint, className }: CardSegmentedProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue ?? segments.find((s) => !s.disabled)?.value ?? "");
  const current = value ?? inner;
  const index = Math.max(0, segments.findIndex((s) => s.value === current));
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = segments.length;
  const pick = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    let j = i;
    for (let t = 0; t < n; t++) {
      j = (j + step + n) % n;
      if (!segments[j].disabled) break;
    }
    if (segments[j].disabled) return;
    pick(segments[j].value);
    refs.current[j]?.focus();
  };
  const vars = { "--n": n, "--i": index, transitionTimingFunction: EASE } as CSSProperties;

  return (
    <div className={cx("flex w-full max-w-[560px] flex-col gap-2", className)}>
      <div>
        <p className="text-[14px] font-medium tracking-[-0.01em] text-ink" id={id}>
          {label}
        </p>
        {hint && <p className="mt-0.5 text-[13px] text-mute">{hint}</p>}
      </div>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className="relative grid auto-rows-fr rounded-[12px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:auto-cols-fr sm:grid-flow-col sm:auto-rows-auto"
      >
        {/* The sliding card: one row tall on phones, one column wide from sm up. */}
        <span aria-hidden className="pointer-events-none absolute inset-1">
          <span
            className={cx(
              "absolute left-0 top-0 w-full rounded-[9px] bg-paper transition-[transform] duration-[380ms] motion-reduce:transition-none",
              "h-[calc(100%/var(--n))] translate-y-[calc(var(--i)*100%)] sm:h-full sm:w-[calc(100%/var(--n))] sm:translate-x-[calc(var(--i)*100%)] sm:translate-y-0",
              "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_8px_20px_-10px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]",
            )}
            style={vars}
          />
        </span>
        {segments.map((s, i) => {
          const on = i === index;
          return (
            <button
              key={s.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={s.disabled}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(s.value)}
              onKeyDown={(e) => onKey(e, i)}
              className="group relative z-[1] flex items-start gap-3 rounded-[9px] p-3 text-left outline-none transition-[opacity] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-col sm:gap-2.5 sm:p-3.5"
            >
              {s.icon && (
                <span className={cx("grid size-8 shrink-0 place-items-center rounded-[8px] [&_svg]:size-4 transition-[background-color,color] duration-200", on ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]")}>
                  {s.icon}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className={cx("text-[14px] font-medium tracking-[-0.01em] transition-[color] duration-150", on ? "text-ink" : "text-ink-2")}>{s.title}</span>
                  {s.meta && <span className="shrink-0 whitespace-nowrap text-[12.5px] font-medium tabular-nums text-ink">{s.meta}</span>}
                </span>
                {s.caption && <span className="mt-0.5 block text-[12.5px] leading-snug text-mute">{s.caption}</span>}
              </span>
              {/* A tick so the pick is not shown by the card alone. */}
              <span
                aria-hidden
                className={cx("grid size-[18px] shrink-0 place-items-center rounded-full bg-brand text-on-brand transition-[opacity,transform] duration-200 sm:absolute sm:right-3 sm:top-3", on ? "scale-100 opacity-100" : "scale-90 opacity-0")}
                style={{ transitionTimingFunction: EASE }}
              >
                <svg viewBox="0 0 24 24" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m4 12 5.5 5.5L20 7" />
                </svg>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CardSegmented;
