"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const SPRING = "linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938,1.077 20.4%,1.121 22.5%,1.149 25.5%,1.163,1.154 34.6%,1.017 52.2%,.993 62.5%,.998 85%,1)";

export interface Segment {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
}

export interface SegmentedControlProps {
  segments: Segment[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  size?: "sm" | "md";
  /** Stretch to the parent's width, segments sharing it evenly. */
  full?: boolean;
  label?: string;
  className?: string;
}

/**
 * A pill slides between options with a small squash. Grab it and drag: it follows the finger and snaps to the nearest
 * option when you let go. Built on Base UI Radio Group, so ← → move and select.
 */
export function SegmentedControl({ segments, value, defaultValue, onChange, size = "md", full, label, className }: SegmentedControlProps) {
  const [inner, setInner] = useState(defaultValue ?? segments[0]?.value);
  const current = value ?? inner;
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState<{ x: number; w: number }[]>([]);
  const [squash, setSquash] = useState(false);
  const index = Math.max(0, segments.findIndex((s) => s.value === current));

  useLayoutEffect(() => {
    const measure = () => {
      setSlots(refs.current.filter((el) => el !== null).map((el) => ({ x: el.offsetLeft, w: el.offsetWidth })));
    };
    // ResizeObserver reports once right after layout, so there is no layout read while the page mounts.
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [index]);

  const pick = (v: string) => {
    if (v === current) return;
    setSquash(true);
    setTimeout(() => setSquash(false), 180);
    if (value === undefined) setInner(v);
    onChange?.(v);
  };

  // Dragging the pill. `grab` is null until it is held, then the x of its centre.
  const [grab, setGrab] = useState<number | null>(null);
  const from = useRef({ x: 0, centre: 0, moved: false });
  const centres = slots.map((s) => s.x + s.w / 2);
  // The option under the pill, which is what you get when you let go.
  const over = grab === null ? index : centres.reduce((best, c, i) => (Math.abs(c - grab) < Math.abs(centres[best] - grab) ? i : best), 0);
  const last = slots[slots.length - 1];
  const pill = slots[over] && {
    w: slots[over].w,
    x: grab === null ? slots[over].x : Math.min(last.x + last.w - slots[over].w, Math.max(slots[0].x, grab - slots[over].w / 2)),
  };

  const drag = {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0 || slots.length < 2 || !refs.current[index]?.contains(e.target as Node)) return;
      from.current = { x: e.clientX, centre: centres[index], moved: false };
      setGrab(centres[index]);
    },
    onPointerMove: (e: PointerEvent) => {
      if (grab === null) return;
      const dx = e.clientX - from.current.x;
      if (!from.current.moved) {
        if (Math.abs(dx) < 4) return;
        from.current.moved = true;
        // Capturing sends the closing click to the group, so it doesn't pick whatever is under the finger.
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      setGrab(from.current.centre + dx);
    },
    onPointerUp: () => {
      if (grab === null) return;
      setGrab(null);
      if (over !== index) pick(segments[over].value);
    },
    onPointerCancel: () => setGrab(null),
    onPointerLeave: () => !from.current.moved && setGrab(null),
  };

  const h = size === "sm" ? "h-8 text-[13px]" : "h-10 text-[14px]";

  return (
    <RadioGroup
      ref={box}
      value={current}
      onValueChange={(v) => pick(String(v))}
      {...drag}
      aria-label={label}
      className={cx(
        "relative inline-flex touch-pan-y rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
        full && "flex w-full",
        className,
      )}
    >
      {pill && (
        <span
          aria-hidden
          // perf-ok: a small indicator whose size follows the item under it, once per change.
          className="absolute left-0 top-1 bottom-1 rounded-[7px] bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.08),0_3px_10px_-4px_rgb(0_0_0/0.18),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] motion-reduce:!transition-none"
          style={{
            translate: `${pill.x}px`,
            width: pill.w,
            scale: grab !== null ? "0.96 0.9" : squash ? "1 0.86" : "1",
            transition: `${grab !== null ? "" : `translate .5s ${EASE}, `}width .3s ${EASE}, scale .5s ${grab !== null ? EASE : SPRING}`,
          }}
        />
      )}
      {segments.map((s, i) => {
        const on = i === index;
        return (
          <Radio.Root
            key={s.value}
            value={s.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={cx(
              "relative z-10 inline-flex select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-[7px] font-medium tracking-[-0.01em] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-brand/50 [&_svg]:h-[1.05em] [&_svg]:w-[1.05em]",
              h,
              size === "sm" ? "px-3" : "px-4",
              full && "flex-1",
              i === over ? "text-ink" : "text-mute hover:text-ink",
              on ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
            )}
          >
            {s.icon}
            {s.label}
          </Radio.Root>
        );
      })}
    </RadioGroup>
  );
}

export default SegmentedControl;
