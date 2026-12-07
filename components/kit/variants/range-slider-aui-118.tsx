"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const DAY = 1440;

export type TimeWindow = [number, number];

export interface BusyBlock {
  /** Minutes after midnight. */
  from: number;
  to: number;
  /** e.g. "Peak traffic". */
  label: string;
}

export interface TimeWindowSliderProps {
  /** Start and end in minutes after midnight. */
  value?: TimeWindow;
  defaultValue?: TimeWindow;
  onChange?: (value: TimeWindow) => void;
  /** Fires when a drag ends, a key is pressed or a preset is picked. */
  onCommit?: (value: TimeWindow) => void;
  /** Minutes per step. Default 15. */
  step?: number;
  /** Shortest window in minutes. Default 30. */
  minLength?: number;
  /** Longest window in minutes. Default 240. */
  maxLength?: number;
  /** Hours to avoid. Drawn hatched on the track and named in a warning when the window overlaps them. */
  busy?: BusyBlock[];
  presets?: { label: string; value: TimeWindow }[];
  label?: string;
  /** Shown after the times, e.g. "WIB". */
  zone?: string;
  className?: string;
}

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const len = (m: number) => (m % 60 ? (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`) : `${m / 60}h`);
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

const BUSY: BusyBlock[] = [
  { from: 11 * 60, to: 13 * 60, label: "Lunch orders" },
  { from: 18 * 60, to: 22 * 60, label: "Peak traffic" },
];
const PRESETS = [
  { label: "Night", value: [60, 180] as TimeWindow },
  { label: "Early morning", value: [300, 390] as TimeWindow },
  { label: "After peak", value: [1350, 1440] as TimeWindow },
];

type Part = "start" | "end" | "band";

/**
 * aui-118 · Pick a time window inside one day, e.g. for scheduled maintenance. Drag either edge or the whole
 * window, which keeps its length. Busy hours are hatched on the track and the summary warns, in words, when the
 * window overlaps them. Each edge and the window are sliders: arrows move 15 minutes, Shift moves an hour.
 */
export function TimeWindowSlider({
  value,
  defaultValue = [120, 270],
  onChange,
  onCommit,
  step = 15,
  minLength = 30,
  maxLength = 240,
  busy = BUSY,
  presets = PRESETS,
  label = "Maintenance window",
  zone = "WIB",
  className,
}: TimeWindowSliderProps) {
  const uid = useId();
  const [inner, setInner] = useState<TimeWindow>(defaultValue);
  const [a, b] = value ?? inner;
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ part: Part; left: number; width: number; grab: number; a: number; b: number } | null>(null);
  const [active, setActive] = useState<Part | null>(null);

  const set = (next: TimeWindow) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const snap = (m: number) => Math.round(m / step) * step;

  const apply = (part: Part, s: number, e: number, m: number): TimeWindow => {
    if (part === "band") {
      const w = e - s;
      const ns = clamp(snap(m), 0, DAY - w);
      return [ns, ns + w];
    }
    if (part === "start") return [clamp(snap(m), Math.max(0, e - maxLength), e - minLength), e];
    return [s, clamp(snap(m), s + minLength, Math.min(DAY, s + maxLength))];
  };

  const toMin = (x: number, d: { left: number; width: number }) => ((x - d.left) / d.width) * DAY;

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !track.current) return;
    const r = track.current.getBoundingClientRect();
    const part = ((e.target as HTMLElement).closest("[data-part]") as HTMLElement | null)?.dataset.part as Part | undefined;
    const m = toMin(e.clientX, r);
    // A press on the bare track moves the nearest edge there.
    const p: Part = part ?? (Math.abs(m - a) < Math.abs(m - b) ? "start" : "end");
    drag.current = { part: p, left: r.left, width: r.width, grab: m - a, a, b };
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(p);
    if (!part) set(apply(p, a, b, m));
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const m = toMin(e.clientX, d);
    set(apply(d.part, d.a, d.b, d.part === "band" ? m - d.grab : m));
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    setActive(null);
    onCommit?.([a, b]);
  };

  const onKey = (part: Part) => (e: KeyboardEvent<HTMLElement>) => {
    const big = e.shiftKey ? 60 : step;
    const delta = { ArrowLeft: -big, ArrowDown: -big, ArrowRight: big, ArrowUp: big, PageDown: -60, PageUp: 60 }[e.key];
    let next: TimeWindow | null = null;
    if (delta !== undefined) next = apply(part, a, b, (part === "end" ? b : a) + delta);
    else if (e.key === "Home") next = apply(part, a, b, 0);
    else if (e.key === "End") next = apply(part, a, b, DAY);
    if (!next) return;
    e.preventDefault();
    set(next);
    onCommit?.(next);
  };

  const pct = (m: number) => `${(m / DAY) * 100}%`;
  const hits = busy.filter((x) => a < x.to && b > x.from);
  const handle = (part: "start" | "end") => (
    <span
      data-part={part}
      role="slider"
      tabIndex={0}
      aria-label={part === "start" ? "Window start" : "Window end"}
      aria-valuemin={0}
      aria-valuemax={DAY}
      aria-valuenow={part === "start" ? a : b}
      aria-valuetext={`${hhmm(part === "start" ? a : b)} ${zone}`}
      onKeyDown={onKey(part)}
      className={cx(
        "absolute top-1/2 z-20 flex h-10 w-5 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-[7px] bg-paper outline-none shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_4px_10px_-2px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] transition-[transform,box-shadow] duration-150 [touch-action:none] focus-visible:shadow-[0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_25%,transparent)]",
        active === part && "scale-105",
      )}
      style={{ left: pct(part === "start" ? a : b) }}
    >
      <span className="h-4 w-[3px] rounded-full border-x border-[color-mix(in_srgb,var(--color-ink)_35%,transparent)]" aria-hidden />
    </span>
  );

  return (
    <div role="group" aria-labelledby={`${uid}-l`} className={cx("w-full", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p id={`${uid}-l`} className="text-[12px] font-medium text-mute">
          {label}
        </p>
        <p className="text-[12px] text-mute">
          {len(minLength)} to {len(maxLength)}
        </p>
      </div>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 whitespace-nowrap" aria-live="polite">
        <span className="text-[28px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">
          {hhmm(a)}
          <span className="mx-1.5 text-mute">–</span>
          {hhmm(b)}
        </span>
        <span className="text-[13px] font-medium text-mute">{zone}</span>
        <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{len(b - a)}</span>
      </p>

      <div
        ref={track}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="relative mt-5 h-12 select-none rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] [touch-action:none]"
      >
        {busy.map((x) => (
          <span
            key={x.from}
            aria-hidden
            className="absolute inset-y-0 bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-ink)_13%,transparent)_0_2px,transparent_2px_7px)]"
            style={{ left: pct(x.from), width: pct(x.to - x.from) }}
          />
        ))}
        {Array.from({ length: 23 }, (_, i) => (
          <span key={i} aria-hidden className={cx("absolute bottom-0 w-px bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)]", (i + 1) % 6 ? "h-1.5" : "h-3")} style={{ left: pct((i + 1) * 60) }} />
        ))}
        <span
          data-part="band"
          role="slider"
          tabIndex={0}
          aria-label="Move the whole window"
          aria-valuemin={0}
          aria-valuemax={DAY - (b - a)}
          aria-valuenow={a}
          aria-valuetext={`${hhmm(a)} to ${hhmm(b)} ${zone}`}
          onKeyDown={onKey("band")}
          className={cx(
            "absolute inset-y-1 z-10 rounded-[7px] bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] shadow-[inset_0_0_0_1.5px_var(--color-brand),inset_0_1px_0_var(--color-highlight)] outline-none [touch-action:none] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
            active === "band" ? "cursor-grabbing" : "cursor-grab",
          )}
          style={{ left: pct(a), width: pct(b - a) }}
        />
        {handle("start")}
        {handle("end")}
      </div>
      <div className="relative mt-1.5 h-4 text-[11px] tabular-nums text-mute" aria-hidden>
        {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
          <span key={h} className={cx("absolute -translate-x-1/2", h % 6 !== 0 && "max-sm:hidden", h === 0 && "translate-x-0", h === 24 && "-translate-x-full")} style={{ left: pct(h * 60) }}>
            {String(h).padStart(2, "0")}
          </span>
        ))}
      </div>

      <p className="mt-4 flex items-start gap-2 text-pretty text-[13px] leading-[1.5]" aria-live="polite">
        {hits.length ? (
          <>
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-paper" aria-hidden>
              !
            </span>
            <span className="text-ink">
              Overlaps {hits.map((x) => `${x.label.toLowerCase()} (${hhmm(x.from)}–${hhmm(x.to)})`).join(" and ")}. Customers may see slow pages.
            </span>
          </>
        ) : (
          <>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden>
              <path d="m3.5 8.5 3 3 6-6.5" />
            </svg>
            <span className="text-ink-2">Clear of busy hours.</span>
          </>
        )}
      </p>

      {presets.length > 0 && (
        <div className="mt-5 flex w-fit max-w-full flex-wrap gap-0.5 rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" role="group" aria-label="Presets">
          {presets.map((p) => {
            const on = p.value[0] === a && p.value[1] === b;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  set(p.value);
                  onCommit?.(p.value);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-[6px] px-2.5 text-[12.5px] text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] aria-pressed:text-ink"
              >
                <span className="font-medium">{p.label}</span>
                <span className="tabular-nums text-mute">
                  {hhmm(p.value[0])}–{hhmm(p.value[1])}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default TimeWindowSlider;
