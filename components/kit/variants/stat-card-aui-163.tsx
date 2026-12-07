"use client";

import { useId } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface GoalStatCardProps {
  label?: string;
  /** Where it stands now. */
  value?: number;
  /** The goal for the period. */
  target?: number;
  /** Days gone and days in the period, for the pace marker and forecast. */
  elapsed?: number;
  total?: number;
  /** Number format, e.g. `{ style: "currency", currency: "IDR", notation: "compact" }`. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** e.g. "December". */
  period?: string;
  /** Shows placeholders in the final layout. */
  loading?: boolean;
  /** Called by "Edit goal". Left out, the button is hidden. */
  onEditGoal?: () => void;
  className?: string;
}

const CSS = `
@keyframes aui163-fill { from { transform: scaleX(0.001) } to { transform: scaleX(var(--aui163-s)) } }
@keyframes aui163-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui163 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";

/**
 * aui-163 · A KPI measured against a goal. One bar shows how far along it is, a tick shows where it should be by
 * today, and a line in words says whether it's ahead, behind or done, with the forecast and what's needed per day.
 */
export function GoalStatCard({
  label = "Monthly recurring revenue",
  value = 186_400_000,
  target = 250_000_000,
  elapsed = 19,
  total = 31,
  format = { style: "currency", currency: "IDR", notation: "compact", maximumFractionDigits: 1 },
  locale = "id-ID",
  period = "December",
  loading,
  onEditGoal,
  className,
}: GoalStatCardProps) {
  const uid = useId();
  const fmt = new Intl.NumberFormat(locale, format);
  const share = target > 0 ? value / target : 0;
  const fill = Math.min(1, share);
  const pace = total > 0 ? Math.min(1, elapsed / total) : 0;
  const forecast = elapsed > 0 ? (value / elapsed) * total : value;
  const hit = value >= target;
  const ahead = share >= pace;
  const daysLeft = Math.max(0, total - elapsed);
  const perDay = daysLeft > 0 ? (target - value) / daysLeft : 0;
  const pct = Math.round(share * 100);

  const verdict = hit
    ? { word: "Goal reached", line: `${fmt.format(value - target)} over the goal with ${daysLeft} days to go.`, icon: "m3.5 8.5 3 3 6-7" }
    : ahead
      ? { word: "Ahead of pace", line: `On track for ${fmt.format(forecast)} by month end, ${Math.round((forecast / target) * 100)}% of goal.`, icon: "M8 12.5V4M4.5 7.5 8 4l3.5 3.5" }
      : { word: "Behind pace", line: `Needs ${fmt.format(perDay)} a day for ${daysLeft} more days to reach it.`, icon: "M8 3.5V12M4.5 8.5 8 12l3.5-3.5" };

  return (
    <section aria-labelledby={`${uid}-l`} aria-busy={loading} className={cx("aui163 w-full rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6", className)}>
      <style href="asta-stat-card-aui-163" precedence="asta">
        {CSS}
      </style>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={`${uid}-l`} className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">
            {label}
          </h3>
          <p className="mt-0.5 text-[13px] text-mute">
            {period} · day {elapsed} of {total}
          </p>
        </div>
        {onEditGoal && (
          <Button variant="outline" size="xs" onClick={onEditGoal} className="-mt-0.5">
            Edit goal
          </Button>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        {loading ? (
          <span className="block h-8 w-32 rounded-[8px] bg-paper-2" />
        ) : (
          <>
            <p className="whitespace-nowrap text-[32px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">{fmt.format(value)}</p>
            <p className="whitespace-nowrap text-[13px] text-mute">
              of {fmt.format(target)} · <span className="font-medium tabular-nums text-ink">{pct}%</span>
            </p>
          </>
        )}
      </div>

      {/* The bar: fill = progress, the tick = where it should be today. */}
      <div className="mt-4">
        <div
          role="meter"
          aria-label={`${label} toward goal`}
          aria-valuemin={0}
          aria-valuemax={target}
          aria-valuenow={Math.min(value, target)}
          aria-valuetext={`${fmt.format(value)} of ${fmt.format(target)}, ${pct}%. Expected by today: ${Math.round(pace * 100)}%.`}
          className="relative h-2.5 rounded-full bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
        >
          {[0.25, 0.5, 0.75].map((x) => (
            <span key={x} aria-hidden className="absolute top-0 z-[1] h-full w-px bg-paper/80" style={{ left: `${x * 100}%` }} />
          ))}
          {!loading && (
            <span
              aria-hidden
              className={cx("absolute inset-0 origin-left rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]", hit || ahead ? "bg-brand" : "bg-ink")}
              style={{ transform: `scaleX(${fill})`, ["--aui163-s" as string]: fill, animation: `aui163-fill 1s ${EASE} .1s both` }}
            />
          )}
          {!hit && (
            <span aria-hidden className="absolute -top-[5px] z-[2] h-5 w-[3px] -translate-x-1/2 rounded-full bg-ink shadow-[0_0_0_2px_var(--color-paper),0_1px_3px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]" style={{ left: `${pace * 100}%` }} />
          )}
        </div>
        <div className="relative mt-2 h-4 text-[11px] tabular-nums text-mute" aria-hidden>
          <span className="absolute left-0">0</span>
          {!hit && (
            <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${Math.min(0.85, Math.max(0.15, pace)) * 100}%` }}>
              Today
            </span>
          )}
          <span className="absolute right-0">Goal</span>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-[10px] bg-paper-2 px-3.5 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" style={loading ? undefined : { animation: `aui163-in .45s ${EASE} .5s both` }}>
        {loading ? (
          <span className="block h-4 w-3/4 rounded bg-paper" />
        ) : (
          <>
            <span aria-hidden className={cx("mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full", hit || ahead ? "bg-brand text-on-brand" : "bg-ink text-paper")}>
              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={verdict.icon} />
              </svg>
            </span>
            <p className="text-pretty text-[13px] leading-snug text-ink-2">
              <span className="font-medium text-ink">{verdict.word}.</span> {verdict.line}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export default GoalStatCard;
