"use client";

import type { ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "cubic-bezier(.16,1,.3,1)";

const KEYFRAMES = `@keyframes aui128-sweep { from { transform: scaleX(0) } }
@keyframes aui128-fade { from { opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .aui128, .aui128 * { animation: none !important; transition: none !important } }`;

export interface MeterTier {
  /** e.g. "Free", "Growth". */
  name: string;
  /** Where this tier ends. The last tier's end is the right edge of the bar. */
  upTo: number;
  /** Already formatted, e.g. "Rp 0" or "Rp 9 / email". */
  price: string;
}

export interface TierMeterProps {
  label: string;
  /** Usage so far. */
  value: number;
  /** Tiers in order, cheapest first. */
  tiers: MeterTier[];
  /** Month-end forecast. Shown as a dashed marker. */
  forecast?: number;
  /** Formats every number. Defaults to en-US grouping. */
  format?: (n: number) => string;
  /** Word after numbers, e.g. "emails". */
  unit?: string;
  /** Something on the right of the label, e.g. a "Set a cap" button. */
  action?: ReactNode;
  className?: string;
}

/**
 * Usage against price tiers. One bar with a tick at every tier boundary, a dashed marker for the month-end
 * forecast, and a row of tiers under it with the current one marked in words. It says how far it is to the
 * next tier and which tier the forecast lands in.
 */
export function TierMeter({ label, value, tiers, forecast, format = (n) => n.toLocaleString("en-US"), unit = "", action, className }: TierMeterProps) {
  const max = tiers[tiers.length - 1]?.upTo || 1;
  const share = Math.min(1, Math.max(0, value / max));
  const at = (n: number) => tiers.findIndex((t) => n <= t.upTo);
  const cur = at(value) === -1 ? tiers.length - 1 : at(value);
  const next = tiers[cur + 1];
  const toNext = tiers[cur] ? tiers[cur].upTo - value : 0;
  const lands = forecast === undefined ? -1 : at(forecast) === -1 ? tiers.length - 1 : at(forecast);
  const u = unit ? ` ${unit}` : "";

  return (
    <div className={cx("aui128 flex w-full flex-col gap-4", className)}>
      <style href="asta-aui128" precedence="asta">{KEYFRAMES}</style>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] text-mute">{label}</p>
          <p className="mt-2 whitespace-nowrap text-[32px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">
            {format(value)}
            <span className="ml-1.5 text-[13px] font-normal tracking-normal text-mute">{unit}</span>
          </p>
        </div>
        {action}
      </div>

      <div className="relative overflow-hidden py-1">
        <div
          role="meter"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={Math.min(value, max)}
          aria-valuetext={`${format(value)}${u}, ${tiers[cur]?.name ?? ""} tier${forecast !== undefined ? `. Forecast ${format(forecast)}${u}` : ""}`}
          className="relative h-2.5 overflow-hidden rounded-full bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
        >
          <span className="absolute inset-0 origin-left animate-[aui128-sweep_1s_cubic-bezier(.16,1,.3,1)_both]">
            <span
              className="absolute inset-0 origin-left rounded-full bg-brand bg-[image:linear-gradient(rgb(255_255_255/0.18),transparent)] transition-transform duration-700"
              style={{ transform: `scaleX(${share})`, transitionTimingFunction: EASE }}
            />
          </span>
          {/* Tier boundaries cut through the fill as thin paper lines. */}
          {tiers.slice(0, -1).map((t) => (
            <span key={t.name} aria-hidden className="absolute inset-y-0 w-[2px] -translate-x-1/2 bg-paper" style={{ left: `${(t.upTo / max) * 100}%` }} />
          ))}
        </div>
        {forecast !== undefined && (
          // A full-width layer slides by a share of its own width, so the dashed line lands on the forecast.
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 animate-[aui128-fade_.5s_.6s_both] transition-transform duration-700"
            style={{ transform: `translateX(${Math.min(0.996, Math.max(0.004, forecast / max)) * 100}%)`, transitionTimingFunction: EASE }}
          >
            <span className="absolute inset-y-0 left-0 -ml-px border-l-[1.5px] border-dashed border-ink" />
          </span>
        )}
      </div>

      <ol className="grid gap-1 rounded-[11px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" style={{ gridTemplateColumns: `repeat(${tiers.length}, minmax(0, 1fr))` }}>
        {tiers.map((t, i) => {
          const from = i === 0 ? 0 : tiers[i - 1].upTo;
          const now = i === cur;
          return (
            <li
              key={t.name}
              aria-current={now ? "step" : undefined}
              className={cx(
                "flex min-w-0 flex-col gap-0.5 rounded-[8px] px-2.5 py-2 transition-[background-color,box-shadow] duration-300",
                now ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "",
              )}
            >
              <p className="flex items-center gap-1.5 truncate text-[12.5px] font-medium tracking-[-0.01em] text-ink">
                {t.name}
                {now && (
                  <span className="inline-flex items-center gap-1 rounded-[5px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1 text-[10.5px] font-medium text-brand max-[420px]:sr-only">
                    <span aria-hidden className="h-1 w-1 rounded-full bg-brand" />
                    Now
                  </span>
                )}
              </p>
              <p className="truncate text-[11.5px] tabular-nums text-mute">
                {i === tiers.length - 1 ? `${format(from)}+` : `to ${format(t.upTo)}`}
              </p>
              <p className="truncate whitespace-nowrap text-[12px] tabular-nums text-ink-2">{t.price}</p>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-col gap-1 text-[12px] sm:flex-row sm:items-center sm:justify-between">
        <p className="tabular-nums text-ink-2" aria-live="polite">
          {next ? (
            <>
              <span className="font-medium text-ink">{format(Math.max(0, toNext))}</span>
              {u} until {next.name}
            </>
          ) : (
            <>You are on the top tier</>
          )}
        </p>
        {forecast !== undefined && (
          <p className="flex items-center gap-1.5 tabular-nums text-mute">
            <span aria-hidden className="h-3 w-0 border-l-[1.5px] border-dashed border-ink" />
            Forecast {format(forecast)}
            {u}
            {lands > cur && <span className="font-medium text-ink"> · lands in {tiers[lands].name}</span>}
          </p>
        )}
      </div>
    </div>
  );
}

export default TierMeter;
