"use client";

import { useId, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";

export interface ReadoutPoint {
  /** Short axis label, e.g. "Mon". */
  label: string;
  /** Long label in the tooltip, e.g. "Monday 2 December". Falls back to `label`. */
  detail?: string;
  value: number;
}

export interface BarReadoutProps {
  data?: ReadoutPoint[];
  title?: string;
  /** Formats a value for the tooltip and the summary. */
  format?: (n: number) => string;
  /** Word after the value, e.g. "requests". */
  unit?: string;
  /** Index shown when nothing is hovered. Defaults to the last bar. */
  defaultActive?: number;
  loading?: boolean;
  /** Plot height in px. */
  height?: number;
  className?: string;
}

const DATA: ReadoutPoint[] = [
  { label: "M", detail: "Monday 25 Nov", value: 18240 },
  { label: "T", detail: "Tuesday 26 Nov", value: 21410 },
  { label: "W", detail: "Wednesday 27 Nov", value: 19880 },
  { label: "T", detail: "Thursday 28 Nov", value: 24630 },
  { label: "F", detail: "Friday 29 Nov", value: 22970 },
  { label: "S", detail: "Saturday 30 Nov", value: 11020 },
  { label: "S", detail: "Sunday 1 Dec", value: 9470 },
  { label: "M", detail: "Monday 2 Dec", value: 23110 },
  { label: "T", detail: "Tuesday 3 Dec", value: 26840 },
  { label: "W", detail: "Wednesday 4 Dec", value: 25390 },
];

const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * aui-100 · A tooltip that reads out a bar chart. It follows the pointer from bar to bar with a guide line and
 * says the value and the change from the bar before, with a sign and an arrow. Focus the chart and use the arrow
 * keys, Home and End for the same readout.
 */
export function BarReadout({
  data = DATA,
  title = "API requests",
  format = fmt,
  unit = "requests",
  defaultActive,
  loading,
  height = 180,
  className,
}: BarReadoutProps) {
  const id = useId();
  const n = data.length;
  const rest = defaultActive ?? n - 1;
  const [hover, setHover] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const [kb, setKb] = useState(rest);
  const active = hover ?? (focused ? kb : null);
  const shown = active ?? rest;
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0);

  const onKey = (e: KeyboardEvent) => {
    const next = { ArrowRight: kb + 1, ArrowLeft: kb - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setHover(null);
    setKb(Math.min(n - 1, Math.max(0, next)));
  };

  const p = data[shown];
  const prev = shown > 0 ? data[shown - 1] : null;
  const delta = p && prev && prev.value ? ((p.value - prev.value) / prev.value) * 100 : null;
  // Anchor the bubble at the bar centre, but keep it inside the plot at the edges.
  const x = n ? ((shown + 0.5) / n) * 100 : 0;
  const align = shown < n * 0.2 ? "0%" : shown > n * 0.8 - 1 ? "-100%" : "-50%";

  return (
    <figure
      className={cx(
        "w-full max-w-[560px] rounded-[14px] bg-paper p-5 text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6",
        className,
      )}
    >
      <figcaption>
        <span className="block text-[12px] text-mute">{title}</span>
        <span className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="whitespace-nowrap text-[28px] font-medium leading-none tracking-[-0.035em] text-ink tabular-nums">{loading ? "—" : format(total)}</span>
          <span className="text-[13px] text-mute">
            {unit} in {n} days
          </span>
        </span>
      </figcaption>

      {!loading && n === 0 ? (
        <p className="grid place-items-center text-[13px] text-mute" style={{ height: height + 64 }}>
          No {unit} in this period yet.
        </p>
      ) : (
        <div className="relative mt-4 pt-14">
          {/* The readout. It rides a full-width layer that slides with transform only. */}
          {!loading && p && (
            <div
              aria-hidden
              className={cx(
                "pointer-events-none absolute inset-x-0 top-0 transition-[transform,opacity] duration-300 motion-reduce:transition-none",
                active === null && "opacity-70",
              )}
              style={{ transform: `translateX(${x}%)`, transitionTimingFunction: EASE }}
            >
              <div
                className="inline-block whitespace-nowrap rounded-[9px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.1),transparent)] px-2.5 py-1.5 text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.2),0_10px_24px_-8px_rgb(0_0_0/0.4)] transition-transform duration-300 motion-reduce:transition-none"
                style={{ transform: `translateX(${align})`, transitionTimingFunction: EASE }}
              >
                <span className="block text-[11px] text-paper/70">{p.detail ?? p.label}</span>
                <span className="flex items-baseline gap-2 text-[13px]">
                  <span className="font-medium tabular-nums">
                    {format(p.value)} {unit}
                  </span>
                  {delta !== null && (
                    <span className="text-[11.5px] tabular-nums text-paper/80">
                      {delta >= 0 ? "↑ +" : "↓ −"}
                      {Math.abs(delta).toFixed(1)}%
                    </span>
                  )}
                </span>
              </div>
            </div>
          )}

          <div
            role="group"
            tabIndex={loading ? -1 : 0}
            aria-label={`${title}, ${n} bars. Use the arrow keys to read each one.`}
            aria-describedby={`${id}-live`}
            onKeyDown={onKey}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onPointerLeave={() => setHover(null)}
            className="relative flex items-end gap-1.5 rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-4 focus-visible:ring-offset-paper sm:gap-2"
            style={{ height }}
          >
            {/* Grid lines at half and full scale. */}
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-[color-mix(in_srgb,var(--color-ink)_7%,transparent)]" />
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[color-mix(in_srgb,var(--color-ink)_7%,transparent)]" />
            {(loading ? Array.from({ length: n || 10 }, () => null) : data).map((d, i) => (
              <div key={i} className="relative flex h-full flex-1 items-end" onPointerEnter={() => !loading && setHover(i)}>
                {i === active && <span aria-hidden className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ink/20" />}
                <span
                  className={cx(
                    "relative block h-full w-full origin-bottom rounded-t-[5px] rounded-b-[2px] transition-[transform,background-color] duration-500 motion-reduce:transition-none",
                    loading ? "animate-pulse bg-paper-2" : i === shown ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_12%,var(--color-paper))] hover:bg-[color-mix(in_srgb,var(--color-ink)_20%,var(--color-paper))]",
                  )}
                  style={{ transform: `scaleY(${loading ? 0.3 + ((i * 37) % 50) / 100 : Math.max(0.02, (d?.value ?? 0) / max)})`, transitionTimingFunction: EASE }}
                />
              </div>
            ))}
          </div>
          <div aria-hidden className="mt-2 flex gap-1.5 sm:gap-2">
            {data.map((d, i) => (
              <span key={i} className={cx("flex-1 text-center text-[11px] tabular-nums", i === shown ? "font-medium text-ink" : "text-mute")}>
                {d.label}
              </span>
            ))}
          </div>
          <p id={`${id}-live`} className="sr-only" aria-live="polite">
            {active !== null && p ? `${p.detail ?? p.label}: ${format(p.value)} ${unit}${delta !== null ? `, ${delta >= 0 ? "up" : "down"} ${Math.abs(delta).toFixed(1)}%` : ""}` : ""}
          </p>
        </div>
      )}
    </figure>
  );
}

export default BarReadout;
