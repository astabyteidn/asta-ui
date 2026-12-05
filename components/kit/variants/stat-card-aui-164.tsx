"use client";

import { useId, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface StripMetric {
  id: string;
  label: string;
  /** Number format for the value. */
  format?: Intl.NumberFormatOptions;
  /** Lower is better, e.g. churn or response time. Flips what counts as good. */
  invert?: boolean;
  /** Per period id: the value, the previous period's value and a few bars, oldest first. */
  periods: Record<string, { value: number; previous: number; bars: number[] }>;
}

export interface StatStripProps {
  metrics?: StripMetric[];
  periods?: { id: string; label: string; compare: string }[];
  /** Selected period (controlled). */
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  locale?: string;
  /** Shows placeholders in the final layout. */
  loading?: boolean;
  title?: string;
  className?: string;
}

const CSS = `
@keyframes aui164-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@keyframes aui164-bar { from { transform: scaleY(0.04) } to { transform: scaleY(var(--aui164-h)) } }
@media (prefers-reduced-motion: reduce) { .aui164 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";

const P = (value: number, previous: number, bars: number[]) => ({ value, previous, bars });
const METRICS: StripMetric[] = [
  { id: "visitors", label: "Visitors", periods: { "7d": P(48_210, 42_900, [5, 6, 7, 6, 8, 7, 9]), "30d": P(196_400, 201_800, [8, 7, 9, 8, 6, 7, 8, 7]), "90d": P(612_000, 540_300, [5, 6, 6, 7, 8, 8, 9, 9]) } },
  { id: "signups", label: "Sign-ups", periods: { "7d": P(1_284, 1_102, [4, 5, 5, 6, 6, 8, 9]), "30d": P(5_120, 4_870, [6, 6, 7, 7, 8, 7, 8, 9]), "90d": P(14_900, 12_100, [4, 5, 6, 6, 7, 8, 8, 9]) } },
  { id: "conversion", label: "Conversion", format: { style: "percent", maximumFractionDigits: 1 }, periods: { "7d": P(0.0266, 0.0257, [6, 6, 7, 6, 7, 7, 8]), "30d": P(0.0261, 0.0241, [5, 6, 6, 7, 7, 7, 8, 8]), "90d": P(0.0243, 0.0224, [5, 5, 6, 6, 6, 7, 7, 8]) } },
  { id: "churn", label: "Churn", invert: true, format: { style: "percent", maximumFractionDigits: 1 }, periods: { "7d": P(0.006, 0.006, [5, 5, 5, 5, 5, 5, 5]), "30d": P(0.021, 0.018, [4, 5, 5, 6, 6, 7, 7, 8]), "90d": P(0.058, 0.066, [8, 8, 7, 7, 6, 6, 5, 5]) } },
];
const PERIODS = [
  { id: "7d", label: "7 days", compare: "vs previous 7 days" },
  { id: "30d", label: "30 days", compare: "vs previous 30 days" },
  { id: "90d", label: "90 days", compare: "vs previous 90 days" },
];

/**
 * aui-164 · Several KPIs in one joined strip with a period switch. Each cell has the value, the change against the
 * last period with an arrow, a sign and a word, and small bars. `invert` makes "down" the good direction.
 */
export function StatStrip({ metrics = METRICS, periods = PERIODS, period, defaultPeriod, onPeriodChange, locale = "en-US", loading, title = "Overview", className }: StatStripProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultPeriod ?? periods[0].id);
  const active = period ?? inner;
  const p = periods.find((x) => x.id === active) ?? periods[0];
  const set = (id: string) => {
    if (period === undefined) setInner(id);
    onPeriodChange?.(id);
  };

  return (
    <section aria-labelledby={`${uid}-h`} aria-busy={loading} className={cx("aui164 w-full overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]", className)}>
      <style href="asta-stat-card-aui-164" precedence="asta">
        {CSS}
      </style>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <div>
          <h2 id={`${uid}-h`} className="text-[15px] font-medium tracking-[-0.01em] text-ink">
            {title}
          </h2>
          <p className="text-[12px] text-mute">{p.compare}</p>
        </div>
        <div role="radiogroup" aria-label="Period" className="inline-flex rounded-[9px] bg-paper-2 p-0.5">
          {periods.map((x) => {
            const on = x.id === active;
            return (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => set(x.id)}
                onKeyDown={(e) => {
                  const i = periods.indexOf(x);
                  const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                  if (!d) return;
                  e.preventDefault();
                  const next = periods[(i + d + periods.length) % periods.length];
                  set(next.id);
                  (e.currentTarget.parentElement?.children[periods.indexOf(next)] as HTMLElement | undefined)?.focus();
                }}
                className={cx(
                  "h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 sm:px-3",
                  on ? "bg-paper text-ink shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_rgb(0_0_0/0.08)]" : "text-mute hover:text-ink",
                )}
              >
                {x.label}
              </button>
            );
          })}
        </div>
      </header>

      <dl className="grid grid-cols-2 lg:grid-cols-4">
        {metrics.map((m, i) => {
          const d = m.periods[active];
          const fmt = new Intl.NumberFormat(locale, m.format ?? { notation: "compact", maximumFractionDigits: 1 });
          const change = d && d.previous ? (d.value - d.previous) / d.previous : 0;
          const flat = Math.abs(change) < 0.0005;
          const up = change > 0;
          const good = flat ? null : up !== !!m.invert;
          const max = d ? Math.max(...d.bars, 1) : 1;
          return (
            <div
              key={m.id}
              className={cx(
                "flex flex-col gap-2 px-4 py-4 sm:px-5",
                // Hairlines between cells: right edge except the last in a row, top edge on the second row.
                i % 2 === 0 && "shadow-[inset_-1px_0_0_var(--color-line)]",
                i >= 2 && "border-t border-line lg:border-t-0",
                i % 2 === 1 && i < metrics.length - 1 && "lg:shadow-[inset_-1px_0_0_var(--color-line)]",
              )}
            >
              <dt className="text-[12.5px] text-mute">{m.label}</dt>
              {loading || !d ? (
                <dd className="flex flex-col gap-2" aria-label="Loading">
                  <span className="block h-7 w-20 rounded-[7px] bg-paper-2" />
                  <span className="block h-4 w-24 rounded-[5px] bg-paper-2" />
                  <span className="block h-7 w-full rounded-[5px] bg-paper-2" />
                </dd>
              ) : (
                <dd key={active} className="flex flex-col gap-2" style={{ animation: `aui164-in .4s ${EASE} ${i * 40}ms both` }}>
                  <span className="text-[24px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">{fmt.format(d.value)}</span>
                  <span className="flex flex-wrap items-center gap-x-1.5 text-[12px]">
                    <span className={cx("inline-flex items-center gap-0.5 font-medium tabular-nums", good ? "text-brand" : good === false ? "text-ink" : "text-mute")}>
                      {!flat && (
                        <svg viewBox="0 0 24 24" className={cx("h-3 w-3", !up && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M12 20V5M6 11l6-6 6 6" />
                        </svg>
                      )}
                      {flat ? "No change" : `${up ? "+" : "−"}${Math.abs(change * 100).toFixed(1)}%`}
                    </span>
                    {good !== null && <span className="text-mute">{good ? "better" : "worse"}</span>}
                  </span>
                  <span className="mt-1 flex h-7 items-end gap-[3px]" aria-hidden>
                    {d.bars.map((b, j) => (
                      <span
                        key={j}
                        className={cx("h-full flex-1 origin-bottom rounded-[2px]", j === d.bars.length - 1 ? (good === false ? "bg-ink" : "bg-brand") : "bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]")}
                        style={{ transform: `scaleY(${b / max})`, ["--aui164-h" as string]: b / max, animation: `aui164-bar .6s ${EASE} ${i * 40 + j * 25}ms both` }}
                      />
                    ))}
                  </span>
                </dd>
              )}
            </div>
          );
        })}
      </dl>
    </section>
  );
}

export default StatStrip;
