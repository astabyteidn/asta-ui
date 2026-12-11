"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as Group } from "@base-ui/react/radio-group";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  /** Shown on the right of a card, e.g. a price. */
  aside?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** `cards` (default): option cards with a ring that glides to the selection. `list`: compact rows with a tint that glides. */
  variant?: "cards" | "list";
  /** Cards per row when there is room. Narrow boxes stack them. */
  columns?: 1 | 2 | 3;
  label?: string;
  name?: string;
  className?: string;
}

const RING = "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_rgb(0_0_0/0.05)]";

/** Choose one, on Base UI Radio Group: arrow keys move and select (roving focus) like native radios, and `name` submits with a form. */
export function RadioGroup({ options, value, defaultValue, onChange, variant = "cards", columns = 3, label, name, className }: RadioGroupProps) {
  const [inner, setInner] = useState(defaultValue ?? options.find((o) => !o.disabled)?.value ?? "");
  const current = value ?? inner;
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const [glide, setGlide] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  const pick = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };

  const index = Math.max(0, options.findIndex((o) => o.value === current));

  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[index];
      if (el) setGlide({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    };
    // ResizeObserver reports once right after layout, so there is no layout read while the page mounts.
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [index]);

  // By the width of the group itself, not the screen, so three cards in a narrow column stack.
  const grid = columns === 1 ? "" : columns === 2 ? "@sm:grid-cols-2" : "@lg:grid-cols-3";

  return (
    <Group
      value={current}
      onValueChange={(v) => pick(String(v))}
      name={name}
      aria-label={label}
      className={cx("@container w-full", className)}
    >
      <div ref={box} className={cx("relative", variant === "cards" ? `grid gap-2.5 ${grid}` : `flex flex-col rounded-xl bg-paper p-1 ${RING}`)}>
      {glide && (
        <span
          aria-hidden
          className={cx(
            // perf-ok: a small indicator whose size follows the item under it, once per change.
            "pointer-events-none absolute left-0 top-0 transition-[transform,width,height] duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none",
            variant === "cards"
              ? "z-10 rounded-xl shadow-[inset_0_0_0_2px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]"
              : "rounded-lg bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_24%,transparent)]",
          )}
          style={{ transform: `translate(${glide.x}px, ${glide.y}px)`, width: glide.w, height: glide.h }}
        />
      )}
      {options.map((o, i) => {
        const on = o.value === current;
        return (
          <Radio.Root
            key={o.value}
            value={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            disabled={o.disabled}
            className={cx(
              "group/radio relative flex cursor-pointer select-none text-left outline-none transition-[background-color,box-shadow,opacity,scale] duration-200 ease-out active:scale-[0.985] motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-brand/50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45 data-[disabled]:!scale-100",
              variant === "cards"
                ? cx("flex-col gap-1.5 rounded-xl p-4", RING, on ? "bg-[color-mix(in_srgb,var(--color-brand)_7%,var(--color-paper))]" : "bg-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_4%,var(--color-paper))]")
                : cx("flex-col gap-0.5 rounded-lg px-3 py-2.5", !on && "hover:bg-ink/4"),
            )}
          >
            <span className="flex w-full items-center gap-2.5">
              <Dot on={on} />
              <span className="min-w-0 flex-1 text-[14px] font-medium tracking-[-0.01em] text-ink">{o.label}</span>
              {o.aside && <span className={cx("text-[13px] tabular-nums", on ? "font-medium text-ink" : "text-ink-2")}>{o.aside}</span>}
            </span>
            {o.description && <span className={cx("pl-[26px] text-[13px] leading-snug text-mute", variant === "cards" && columns === 3 && "@lg:pl-0")}>{o.description}</span>}
          </Radio.Root>
        );
      })}
      </div>
    </Group>
  );
}

const SPRING = "duration-[600ms] ease-[linear(0,.009,.035_2.1%,.141_4.4%,.723_12.9%,.938,1.077_20.4%,1.121_22.5%,1.149_25.5%,1.163,1.154_34.6%,1.017_52.2%,.993_62.5%,.998_85%,1)]";

/** The radio circle: it sinks under the press, then springs back while the dot pops in. */
export function Dot({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "relative flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow,scale] group-active/radio:scale-75 group-active/radio:duration-100 motion-reduce:transition-none",
        SPRING,
        on ? "bg-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" : "bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_24%,transparent)] group-hover/radio:shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_40%,transparent)]",
      )}
    >
      <span
        className={cx(
          "h-1.5 w-1.5 rounded-full bg-on-brand transition-[scale,opacity] motion-reduce:transition-none",
          on ? cx(SPRING, "scale-100") : "scale-25 opacity-0 duration-100",
        )}
      />
    </span>
  );
}

export default RadioGroup;
