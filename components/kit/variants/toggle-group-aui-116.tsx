"use client";

import { useId, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

export interface FilterChip {
  value: string;
  label: string;
  /** Matching results, shown after the label. */
  count?: number;
  icon?: ReactNode;
}

export interface FilterChipGroupProps {
  options: FilterChip[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Visible label, e.g. "Category". */
  label?: string;
  /** Chips shown before "+N more". All show when there are this many or fewer. */
  visible?: number;
  /** Label of the chip that clears every filter. */
  allLabel?: string;
  className?: string;
}

const Check = ({ on }: { on: boolean }) => (
  <span aria-hidden className={cx("grid overflow-hidden transition-[opacity,transform] duration-200", on ? "w-3.5 opacity-100" : "w-0 -translate-x-1 opacity-0")} style={{ transitionTimingFunction: EASE }}>
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
    </svg>
  </span>
);

/**
 * aui-116 · Filter chips. Signature: an "All" chip that clears the rest, chips that gain a tick as you press them,
 * live result counts that grey out empty filters, and a "+N more" chip so long lists stay on one or two lines.
 */
export function FilterChipGroup({ options, value, defaultValue = [], onChange, label = "Filter", visible = 6, allLabel = "All", className }: FilterChipGroupProps) {
  const id = useId();
  const [inner, setInner] = useState<string[]>(defaultValue);
  const [more, setMore] = useState(false);
  const picked = value ?? inner;
  const set = (next: string[]) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const toggle = (v: string) => set(picked.includes(v) ? picked.filter((x) => x !== v) : [...picked, v]);

  // Picked chips always stay visible, even when they sit past the fold.
  const overflow = options.length > visible;
  const shown = !overflow || more ? options : options.filter((o, i) => i < visible - 1 || picked.includes(o.value));
  const hidden = options.length - shown.length;
  const total = options.reduce((n, o) => n + (o.count ?? 0), 0);

  const chip = (on: boolean, empty = false) =>
    cx(
      "inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 text-[13px] font-medium tracking-[-0.01em] transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[.97] [&_svg]:shrink-0",
      on
        ? "bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.12),transparent)] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(0_0_0/0.22),0_1px_2px_color-mix(in_srgb,var(--color-ink)_16%,transparent),0_4px_12px_-4px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]"
        : cx(
            "bg-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.9),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))] hover:text-ink",
            empty ? "text-mute" : "text-ink-2",
          ),
      FOCUS,
    );

  return (
    <div className={cx("flex w-full flex-col gap-2", className)}>
      <span id={`${id}-l`} className="text-[12px] font-medium text-mute">
        {label}
      </span>
      <div role="group" aria-labelledby={`${id}-l`} className="flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={!picked.length} onClick={() => set([])} className={chip(!picked.length)}>
          {allLabel}
          {total > 0 && <span className={cx("text-[12px] tabular-nums", picked.length ? "text-mute" : "text-paper/70")}>{total}</span>}
        </button>
        <span aria-hidden className="mx-0.5 h-5 w-px bg-line" />
        {shown.map((o) => {
          const on = picked.includes(o.value);
          const empty = o.count === 0;
          return (
            <button key={o.value} type="button" aria-pressed={on} onClick={() => toggle(o.value)} className={chip(on, empty)} aria-label={o.count !== undefined ? `${o.label}, ${o.count} results` : undefined}>
              <Check on={on} />
              {o.icon}
              {o.label}
              {o.count !== undefined && <span className={cx("text-[12px] tabular-nums", on ? "text-paper/70" : "text-mute")}>{o.count}</span>}
            </button>
          );
        })}
        {overflow && (
          <button
            type="button"
            aria-expanded={more}
            onClick={() => setMore((m) => !m)}
            className={cx("inline-flex h-8 items-center gap-1 rounded-[8px] px-2.5 text-[13px] font-medium text-ink-2 transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink", FOCUS)}
          >
            {more ? "Show less" : `+${hidden} more`}
          </button>
        )}
        {picked.length > 1 && (
          <button type="button" onClick={() => set([])} className={cx("ml-auto inline-flex h-8 items-center rounded-[8px] px-2 text-[12.5px] font-medium text-mute transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink", FOCUS)}>
            Clear {picked.length}
          </button>
        )}
      </div>
    </div>
  );
}

export default FilterChipGroup;
