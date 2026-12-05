"use client";

import type { HTMLAttributes } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui092-in { from { opacity: 0; transform: translateY(45%) } to { opacity: 1; transform: none } }
.aui092-in { animation: aui092-in .45s cubic-bezier(.16,1,.3,1) both }
@media (prefers-reduced-motion: reduce) { .aui092-in { animation: none } }
`;

export interface DeltaBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The change. A percent by default, so 12.4 means +12.4%. */
  value: number;
  /** `percent` adds a %, `number` shows the raw change with `unit` after it. */
  format?: "percent" | "number";
  /** Decimals to show. */
  precision?: number;
  /** Unit after a `number` change, e.g. "ms" or " seats". */
  unit?: string;
  /** Changes smaller than this count as flat. */
  flatBelow?: number;
  /** For metrics where down is good (churn, latency, cost). Flips which way gets the blue. */
  invert?: boolean;
  /** Spoken and shown after the value, e.g. "vs last week". */
  period?: string;
  /** Hide the period visually but keep it for screen readers. */
  hidePeriod?: boolean;
  size?: "sm" | "md";
}

type Trend = "up" | "down" | "flat";

function Arrow({ trend }: { trend: Trend }) {
  return (
    <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {trend === "up" && <path d="M6 9.5v-7M2.8 5.5 6 2.3l3.2 3.2" />}
      {trend === "down" && <path d="M6 2.5v7M2.8 6.5 6 9.7l3.2-3.2" />}
      {trend === "flat" && <path d="M2.5 6h7M7 3.5 9.5 6 7 8.5" />}
    </svg>
  );
}

/**
 * A change against an earlier period: an arrow, a sign and the amount. A better change is blue, a worse one is
 * neutral, and the arrow and sign always say which way it went. Set `invert` for metrics where lower is better.
 */
export function DeltaBadge({
  value,
  format = "percent",
  precision = 1,
  unit = "",
  flatBelow = 0.05,
  invert = false,
  period,
  hidePeriod = false,
  size = "md",
  className,
  ...rest
}: DeltaBadgeProps) {
  const trend: Trend = Math.abs(value) < flatBelow ? "flat" : value > 0 ? "up" : "down";
  const better = trend === "flat" ? null : (trend === "up") !== invert;
  const abs = Math.abs(value).toFixed(precision);
  const text = `${trend === "flat" ? "±" : trend === "up" ? "+" : "−"}${abs}${format === "percent" ? "%" : unit}`;
  const spoken = `${trend === "flat" ? "No change" : `${trend === "up" ? "Up" : "Down"} ${abs}${format === "percent" ? "%" : unit}`}${period ? ` ${period}` : ""}${better === null ? "" : better ? ", better" : ", worse"}`;

  return (
    <span {...rest} className={cx("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap", className)}>
      <style href="asta-aui092" precedence="asta">
        {CSS}
      </style>
      <span className="sr-only">{spoken}</span>
      <span
        aria-hidden
        data-trend={trend}
        className={cx(
          "inline-flex items-center gap-1 overflow-hidden rounded-[6px] font-medium tabular-nums tracking-[-0.01em]",
          size === "sm" ? "h-5 px-1.5 text-[11.5px]" : "h-6 px-2 text-[12.5px]",
          better === true && "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]",
          better === false && "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]",
          better === null && "bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]",
        )}
      >
        {/* Keyed on the value, so a new number rises into place instead of swapping. */}
        <span key={text} className="aui092-in inline-flex items-center gap-1">
          <Arrow trend={trend} />
          {text}
        </span>
      </span>
      {period && !hidePeriod && (
        <span aria-hidden className={cx("text-mute", size === "sm" ? "text-[11.5px]" : "text-[12.5px]")}>
          {period}
        </span>
      )}
    </span>
  );
}

export default DeltaBadge;
