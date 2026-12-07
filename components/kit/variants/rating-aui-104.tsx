"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface RatingBreakdownProps {
  /** Review counts by star, index 0 = 1 star … index 4 = 5 stars. */
  counts?: [number, number, number, number, number];
  /** Selected star filter (controlled). `null` shows all. */
  filter?: number | null;
  defaultFilter?: number | null;
  onFilterChange?: (stars: number | null) => void;
  /** Called by the "Write a review" button. Left out, the button is hidden. */
  onWriteReview?: () => void;
  /** Shows placeholder bars in the final layout. */
  loading?: boolean;
  title?: string;
  className?: string;
}

const CSS = `
@keyframes aui104-grow { from { transform: scaleX(0) } to { transform: scaleX(var(--aui104-w)) } }
@media (prefers-reduced-motion: reduce) { .aui104 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";
const STAR = "m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8Z";

function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className={cx("relative block", size)}>
            <svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full text-[color-mix(in_srgb,var(--color-ink)_13%,transparent)]">
              <path d={STAR} fill="currentColor" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
            </svg>
            <svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full text-brand" style={{ clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }}>
              <path d={STAR} fill="currentColor" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
            </svg>
          </span>
        );
      })}
    </span>
  );
}

const nf = new Intl.NumberFormat("en-US");

/**
 * aui-104 · A review summary: the average with partial stars, the total, and one bar per star level. Each bar is
 * a filter button, so the list below can show only 2-star reviews, with the share in words beside it.
 */
export function RatingBreakdown({
  counts = [18, 9, 41, 212, 486],
  filter,
  defaultFilter = null,
  onFilterChange,
  onWriteReview,
  loading,
  title = "Customer reviews",
  className,
}: RatingBreakdownProps) {
  const uid = useId();
  const [inner, setInner] = useState<number | null>(defaultFilter);
  const active = filter === undefined ? inner : filter;
  const set = (v: number | null) => {
    if (filter === undefined) setInner(v);
    onFilterChange?.(v);
  };

  const total = counts.reduce((a, b) => a + b, 0);
  const avg = total ? counts.reduce((s, n, i) => s + n * (i + 1), 0) / total : 0;
  const positive = total ? Math.round(((counts[3] + counts[4]) / total) * 100) : 0;

  return (
    <section aria-labelledby={`${uid}-h`} aria-busy={loading} className={cx("aui104 w-full rounded-[14px] bg-paper p-5 sm:p-6 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-rating-aui-104" precedence="asta">
        {CSS}
      </style>
      <h2 id={`${uid}-h`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
        {title}
      </h2>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
        <div className="flex flex-row items-center gap-4 rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:flex-col sm:items-start sm:gap-3">
          {loading ? (
            <span className="block h-9 w-16 rounded-[8px] bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]" />
          ) : (
            <p className="text-[36px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">
              {total ? avg.toFixed(1) : "—"}
              <span className="sr-only"> out of 5 stars</span>
            </p>
          )}
          <div className="flex flex-col gap-1">
            <Stars value={loading ? 0 : avg} />
            <p className="text-[12px] leading-snug text-mute">{loading ? "Loading reviews…" : total ? `${nf.format(total)} reviews · ${positive}% positive` : "No reviews yet"}</p>
          </div>
        </div>

        <div>
          <ul className="flex flex-col gap-0.5" aria-label="Filter by rating">
            {[5, 4, 3, 2, 1].map((stars, row) => {
              const n = counts[stars - 1];
              const share = total ? n / total : 0;
              const pct = Math.round(share * 100);
              const on = active === stars;
              const dim = active !== null && !on;
              return (
                <li key={stars}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={loading || n === 0}
                    onClick={() => set(on ? null : stars)}
                    aria-label={`${stars} star${stars > 1 ? "s" : ""}: ${nf.format(n)} reviews, ${pct}%. ${on ? "Showing only these. Press to show all." : "Show only these."}`}
                    className={cx(
                      "group grid min-h-9 w-full grid-cols-[40px_minmax(0,1fr)_40px] items-center gap-3 rounded-[8px] px-2 py-1.5 text-left outline-none transition-[background-color,box-shadow,opacity] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:cursor-default",
                      on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper-2/70",
                      dim && "opacity-55 hover:opacity-100",
                    )}
                  >
                    <span className="flex items-center gap-1 text-[13px] tabular-nums text-ink">
                      {stars}
                      <svg viewBox="0 0 24 24" className="h-3 w-3 text-mute" aria-hidden>
                        <path d={STAR} fill="currentColor" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span className="relative block h-2 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
                      {!loading && (
                        <span
                          className={cx("absolute inset-0 origin-left rounded-full", on || active === null ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,transparent)]")}
                          style={{ transform: `scaleX(${share})`, ["--aui104-w" as string]: share, animation: `aui104-grow .8s ${EASE} ${row * 60}ms both` }}
                        />
                      )}
                    </span>
                    <span className="text-right text-[12px] tabular-nums text-mute">{loading ? "" : `${pct}%`}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex min-h-8 flex-wrap items-center justify-between gap-2">
            <p className="text-[12px] text-mute" aria-live="polite">
              {active !== null ? (
                <>
                  Showing {nf.format(counts[active - 1])} {active}-star review{counts[active - 1] === 1 ? "" : "s"}.{" "}
                  <button type="button" onClick={() => set(null)} className="rounded-[4px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
                    Show all
                  </button>
                </>
              ) : (
                !loading && total > 0 && "Pick a bar to filter the reviews."
              )}
            </p>
            {onWriteReview && (
              <Button size="sm" variant="outline" onClick={onWriteReview}>
                Write a review
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default RatingBreakdown;
