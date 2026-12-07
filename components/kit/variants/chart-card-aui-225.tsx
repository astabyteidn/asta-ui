"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Chart, type ChartType } from "@/components/kit/chart-card";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui225-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui225 * { animation: none !important; transition: none !important } }`;

export interface TabMetric {
  id: string;
  label: string;
  /** The headline number, already formatted. */
  value: string;
  /** Change in percent against the previous period. */
  delta?: number;
  /** Set when a fall is good news, e.g. churn or response time. Flips which way reads as better. */
  lowerIsBetter?: boolean;
  /** One value per label. */
  data: number[];
  /** The same span last period, drawn muted. */
  previous?: number[];
  /** Formats axis and tooltip values. */
  format?: (n: number) => string;
  type?: ChartType;
}

export interface MetricTabsChartProps {
  title?: string;
  metrics?: TabMetric[];
  /** One label per point, shared by every metric. */
  labels?: string[];
  /** Controls on the right of the header, e.g. a range switch. */
  actions?: ReactNode;
  defaultMetric?: string;
  onMetricChange?: (id: string) => void;
  /** Plot height in px. */
  height?: number;
  className?: string;
}

const wave = (n: number, base: number, amp: number, seed: number, trend = 0) =>
  Array.from({ length: n }, (_, i) => Math.round(base + trend * i + amp * (Math.sin(i * 0.9 + seed) * 0.6 + Math.sin(i * 0.37 + seed * 2) * 0.4)));

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SAMPLE: TabMetric[] = [
  { id: "visitors", label: "Visitors", value: "18,420", delta: 9.2, data: wave(7, 2600, 500, 1, 40), previous: wave(7, 2400, 420, 4) },
  { id: "signups", label: "Sign-ups", value: "1,128", delta: 4.6, data: wave(7, 160, 30, 2, 3), previous: wave(7, 150, 26, 5) },
];

/** A sparkline drawn in a 64 × 20 box. */
function Spark({ data, on }: { data: number[]; on: boolean }) {
  if (data.length < 2) return null;
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const pts = data.map((v, i) => `${((i / (data.length - 1)) * 64).toFixed(1)},${(18 - ((v - lo) / (hi - lo || 1)) * 16).toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 64 20" className="h-5 w-16 shrink-0 overflow-visible" fill="none" aria-hidden>
      <polyline
        points={pts}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-[stroke] duration-300"
        style={{ stroke: on ? "var(--color-brand)" : "color-mix(in srgb, var(--color-ink) 28%, transparent)" }}
      />
    </svg>
  );
}

/**
 * aui-225 · One chart, several metrics. Each metric is a tab with its number, change and a sparkline; picking
 * one swaps the big chart below. Arrow keys move between tabs. A metric can say a fall is the good direction.
 */
export function MetricTabsChart({ title = "Overview", metrics = SAMPLE, labels = DAYS, actions, defaultMetric, onMetricChange, height = 210, className }: MetricTabsChartProps) {
  const uid = useId();
  const [sel, setSel] = useState(defaultMetric ?? metrics[0]?.id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = Math.max(0, metrics.findIndex((m) => m.id === sel));
  const m = metrics[idx];

  const pick = (i: number, focus = false) => {
    const next = metrics[(i + metrics.length) % metrics.length];
    setSel(next.id);
    onMetricChange?.(next.id);
    if (focus) tabs.current[(i + metrics.length) % metrics.length]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown") pick(idx + 1, true);
    else if (k === "ArrowLeft" || k === "ArrowUp") pick(idx - 1, true);
    else if (k === "Home") pick(0, true);
    else if (k === "End") pick(metrics.length - 1, true);
    else return;
    e.preventDefault();
  };

  if (!m)
    return (
      <div className={cx("rounded-[14px] bg-paper p-6 text-center text-[13px] text-mute shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>No metrics yet. Connect a source to see this chart.</div>
    );

  return (
    <section aria-label={title} className={cx("aui225 flex min-w-0 flex-col rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-aui225" precedence="asta">{CSS}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{title}</h3>
        {actions}
      </div>

      <div role="tablist" aria-label={`${title} metrics`} onKeyDown={onKey} className={cx("mx-3 mt-4 grid gap-1 rounded-[12px] bg-paper-2 p-1 sm:mx-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]", metrics.length > 2 ? "grid-cols-[repeat(2,minmax(0,1fr))] md:grid-cols-[repeat(4,minmax(0,1fr))]" : "grid-cols-[repeat(2,minmax(0,1fr))]")}>
        {metrics.map((x, i) => {
          const on = i === idx;
          const better = x.delta === undefined || x.delta === 0 ? null : (x.delta > 0) !== !!x.lowerIsBetter;
          return (
            <button
              key={x.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${x.id}`}
              aria-selected={on}
              aria-controls={`${uid}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(i)}
              className={cx(
                "@container relative min-w-0 rounded-[9px] px-3 py-2.5 text-left outline-none transition-[background-color,box-shadow] duration-200 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-brand/50 sm:px-3.5 sm:py-3",
                on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-[color-mix(in_srgb,var(--color-paper)_55%,transparent)]",
              )}
            >
                            <span className={cx("flex items-center gap-1.5 truncate text-[12px] transition-[color] duration-200", on ? "text-ink-2" : "text-mute")}>
                <span aria-hidden className={cx("h-1.5 w-1.5 shrink-0 rounded-full transition-[background-color] duration-200", on ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,transparent)]")} />
                {x.label}
              </span>
              <span className="mt-1.5 flex items-end justify-between gap-2">
                <span className="min-w-0">
                  <span className={cx("block truncate whitespace-nowrap text-[20px] font-medium leading-none tracking-[-0.035em] tabular-nums", on ? "text-ink" : "text-ink-2")}>{x.value}</span>
                  {x.delta !== undefined && (
                    <span className={cx("mt-1.5 block text-[11.5px] font-medium tabular-nums", better ? "text-brand" : "text-mute")}>
                      <span aria-hidden>{x.delta > 0 ? "▲" : x.delta < 0 ? "▼" : "•"} </span>
                      <span className="sr-only">{x.delta > 0 ? "Up" : x.delta < 0 ? "Down" : "No change"} </span>
                      {Math.abs(x.delta).toFixed(1)}%
                      {better !== null && <span className="sr-only">{better ? ", better" : ", worse"}</span>}
                    </span>
                  )}
                </span>
                <span className="hidden @[168px]:block">
                  <Spark data={x.data} on={on} />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${m.id}`} className="px-3 pb-4 pt-5 sm:px-4 sm:pb-5">
        <div key={m.id} style={{ animation: `aui225-in .45s ${EASE} both` }}>
          {m.previous && (
            <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-1 px-2 text-[12px] text-mute">
              <li className="flex items-center gap-1.5">
                <span aria-hidden className="h-[3px] w-3.5 rounded-full bg-brand" />
                This period
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden className="h-[3px] w-3.5 rounded-full bg-[linear-gradient(90deg,color-mix(in_srgb,var(--color-ink)_30%,transparent)_40%,transparent_0_60%,color-mix(in_srgb,var(--color-ink)_30%,transparent)_0)]" />
                Last period
              </li>
            </ul>
          )}
          <Chart
            type={m.type ?? "area"}
            label={`${m.label}, ${labels[0]} to ${labels[labels.length - 1]}`}
            labels={labels}
            series={m.previous ? [{ label: "This period", data: m.data }, { label: "Last period", data: m.previous }] : [{ label: m.label, data: m.data }]}
            format={m.format}
            height={height}
          />
        </div>
      </div>
    </section>
  );
}

export default MetricTabsChart;
