"use client";

import { useEffect, useId, useState, type MouseEvent, type PointerEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const KEY =
  "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";

export interface ComparePreset {
  id: string;
  name: string;
  /** A CSS filter that makes this look, e.g. "saturate(1.2) contrast(1.05)". */
  filter: string;
}

export interface HoldCompareProps {
  /** Image URL. */
  src?: string;
  alt?: string;
  /** Intrinsic size, so the frame keeps its shape while loading. */
  width?: number;
  height?: number;
  presets?: ComparePreset[];
  /** Picked preset id (controlled). */
  preset?: string;
  defaultPreset?: string;
  onPresetChange?: (id: string) => void;
  /** Key that shows the original while held. Defaults to backslash, like most photo editors. */
  holdKey?: string;
  className?: string;
}

const PRESETS: ComparePreset[] = [
  { id: "warm", name: "Warm", filter: "sepia(.28) saturate(1.25) contrast(1.04) brightness(1.03)" },
  { id: "matte", name: "Matte", filter: "contrast(.86) brightness(1.08) saturate(.85)" },
  { id: "vivid", name: "Vivid", filter: "saturate(1.55) contrast(1.12)" },
  { id: "mono", name: "Mono", filter: "grayscale(1) contrast(1.15)" },
];

/**
 * aui-179 · Compare an edit with the original by holding, the way photo editors do. Press and hold the photo or
 * the button, or hold the backslash key, and the original fades in; let go and the edit comes back. Pick a look
 * from the strip below.
 */
export function HoldCompare({
  src = "/lab/art/wheat.webp",
  alt = "Wheat field under a summer sky",
  width = 1200,
  height = 954,
  presets = PRESETS,
  preset,
  defaultPreset,
  onPresetChange,
  holdKey = "\\",
  className,
}: HoldCompareProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultPreset ?? presets[0]?.id);
  const cur = presets.find((p) => p.id === (preset ?? inner)) ?? presets[0];
  const [holding, setHolding] = useState(false);

  const pick = (pid: string) => {
    if (preset === undefined) setInner(pid);
    onPresetChange?.(pid);
  };

  // Hold the key anywhere on the page, unless the person is typing.
  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const down = (e: KeyboardEvent) => {
      if (e.key === holdKey && !typing(e.target)) setHolding(true);
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === holdKey) setHolding(false);
    };
    const reset = () => setHolding(false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", reset);
    };
  }, [holdKey]);

  const holdProps = {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return;
      setHolding(true);
    },
    onPointerUp: () => setHolding(false),
    onPointerLeave: () => setHolding(false),
    onPointerCancel: () => setHolding(false),
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
  };

  return (
    <div className={cx("w-full max-w-[520px]", className)}>
      <div
        {...holdProps}
        className="group/frame relative w-full cursor-pointer touch-manipulation select-none overflow-hidden rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] [-webkit-touch-callout:none]"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        {/* The original underneath, the edit on top. Holding fades the edit out with opacity only. */}
        <img src={src} alt={`${alt}, original`} width={width} height={height} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
        <img src={src} alt={holding ? "" : `${alt}, ${cur?.name ?? "edited"}`} width={width} height={height} loading="lazy" decoding="async" draggable={false}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none"
          style={{ filter: cur?.filter, opacity: holding ? 0 : 1, transitionTimingFunction: EASE }}
        />
        {/* A hairline inside the photo so bright skies keep an edge. */}
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[10px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" />
        <span
          aria-live="polite"
          className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-[7px] bg-paper/95 px-2 py-1 text-[11.5px] font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_2px_8px_-2px_rgb(0_0_0/0.25)]"
        >
          <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full transition-[background-color] duration-200", holding ? "bg-mute" : "bg-brand")} />
          {holding ? "Original" : (cur?.name ?? "Edited")}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          aria-pressed={holding}
          {...holdProps}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
              e.preventDefault();
              setHolding(true);
            }
          }}
          onKeyUp={(e) => (e.key === " " || e.key === "Enter") && setHolding(false)}
          onBlur={() => setHolding(false)}
          className="select-none aria-pressed:bg-paper-2"
          iconLeft={
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="2" y="3" width="12" height="10" rx="2" />
              <path d="M8 3v10" />
            </svg>
          }
        >
          Hold to see original
        </Button>
        <span className="text-[12px] text-mute max-sm:hidden">
          or hold{" "}
          <kbd className="ml-0.5 inline-grid h-5 min-w-5 place-items-center rounded-[5px] bg-paper px-1 font-mono text-[11px] text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_0_color-mix(in_srgb,var(--color-ink)_12%,transparent)]">
            {holdKey}
          </kbd>
        </span>
      </div>

      <div role="radiogroup" aria-labelledby={`${id}-l`} className="mt-5">
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <p id={`${id}-l`} className="text-[12px] text-mute">
            Look
          </p>
          <p className="text-[12px] text-mute max-sm:hidden">Arrow keys switch looks</p>
        </div>
        <div
          className="grid grid-cols-4 gap-1 rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
          onKeyDown={(e) => {
            const i = presets.findIndex((p) => p.id === cur?.id);
            const n = e.key === "ArrowRight" || e.key === "ArrowDown" ? i + 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? i - 1 : null;
            if (n === null || n < 0 || n >= presets.length) return;
            e.preventDefault();
            pick(presets[n].id);
            (e.currentTarget.children[n] as HTMLElement).focus();
          }}
        >
          {presets.map((p) => {
            const on = p.id === cur?.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => pick(p.id)}
                className={cx(
                  "min-w-0 rounded-[8px] p-1 text-left outline-none transition-[background-color,box-shadow,transform] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.98]",
                  on ? KEY : "hover:bg-paper/60",
                )}
              >
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[5px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]">
                  <img src={src} alt="" width={width} height={height} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover" style={{ filter: p.filter }} />
                </span>
                <span className={cx("mt-1.5 flex items-center gap-1 px-0.5 pb-0.5 text-[12px]", on ? "font-medium text-ink" : "text-mute")}>
                  <span className="truncate">{p.name}</span>
                  {on && (
                    <svg viewBox="0 0 24 24" className="h-3 w-3 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m4 12 5.5 5.5L20 7" />
                    </svg>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default HoldCompare;
