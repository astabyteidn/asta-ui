"use client";

import { useId } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui111-spin { to { transform: rotate(360deg) } }
@keyframes aui111-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
.aui111-spin { animation: aui111-spin .8s linear infinite }
.aui111-in { animation: aui111-in .4s cubic-bezier(.16,1,.3,1) both }
@media (prefers-reduced-motion: reduce) { .aui111-in { animation: none } .aui111-spin { animation-duration: 2.4s } }
`;

export interface LoadMorePagerProps {
  /** How many items are on screen now. */
  loaded: number;
  /** How many there are in all. */
  total: number;
  /** How many the next load brings in. */
  step?: number;
  /** Plural noun for the items, e.g. "invoices". */
  itemLabel?: string;
  /** A load is running. The button keeps its size and shows a spinner. */
  loading?: boolean;
  /** The last load failed. Shows the message and a retry. */
  error?: string | null;
  onLoadMore?: () => void;
  /** Called by the retry button. Falls back to `onLoadMore`. */
  onRetry?: () => void;
  /** Shows a "Back to top" button once everything is loaded. */
  onBackToTop?: () => void;
  className?: string;
}

/**
 * The footer of a long feed: how many you've seen out of how many, a bar that fills as you go and one button
 * to bring in the next batch. Loading keeps the layout, a failure says what went wrong with a retry, and the
 * end says so instead of leaving a dead button.
 */
export function LoadMorePager({
  loaded,
  total,
  step = 20,
  itemLabel = "items",
  loading = false,
  error = null,
  onLoadMore,
  onRetry,
  onBackToTop,
  className,
}: LoadMorePagerProps) {
  const id = useId();
  const shown = Math.min(loaded, total);
  const left = Math.max(0, total - shown);
  const next = Math.min(step, left);
  const done = left === 0;
  const ratio = total > 0 ? shown / total : 1;
  const fmt = (n: number) => n.toLocaleString("en-US");

  return (
    <div className={cx("flex w-full flex-col items-center gap-3 px-4 py-5 text-center", className)}>
      <style href="asta-aui111" precedence="asta">
        {CSS}
      </style>
      <p id={`${id}-count`} className="text-[12.5px] text-mute" aria-live="polite">
        {total === 0 ? (
          <>No {itemLabel} yet</>
        ) : done ? (
          <>
            You&apos;ve seen all <span className="font-medium tabular-nums text-ink">{fmt(total)}</span> {itemLabel}
          </>
        ) : (
          <>
            Showing <span className="font-medium tabular-nums text-ink">{fmt(shown)}</span> of <span className="tabular-nums">{fmt(total)}</span> {itemLabel}
          </>
        )}
      </p>
      <div
        role="progressbar"
        aria-label={`${itemLabel} loaded`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={shown}
        className="h-1.5 w-full max-w-[200px] overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]"
      >
        <div
          className={cx("h-full w-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none", done ? "bg-ink" : "bg-brand")}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>

      {error ? (
        <div role="alert" className="aui111-in flex flex-col items-center gap-2">
          <p className="flex max-w-[340px] items-start gap-2 text-pretty text-left text-[13px] leading-snug text-ink">
            <svg aria-hidden viewBox="0 0 24 24" className="mt-px h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5" />
              <path d="M12 16.25h.01" />
            </svg>
            {error}
          </p>
          <Button size="sm" variant="solid" onClick={onRetry ?? onLoadMore}>
            Try again
          </Button>
        </div>
      ) : done ? (
        total > 0 &&
        onBackToTop && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onBackToTop}
            className="aui111-in"
            iconLeft={
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M8 13V3M4 7l4-4 4 4" />
              </svg>
            }
          >
            Back to top
          </Button>
        )
      ) : (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={loading}
          aria-describedby={`${id}-count`}
          aria-busy={loading}
          className="relative h-9 min-w-[160px] rounded-[8px] bg-paper px-4 text-[13.5px] font-medium tracking-[-0.01em] text-ink outline-none shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_4px_12px_-4px_color-mix(in_srgb,var(--color-ink)_9%,transparent)] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))] active:scale-[0.97] disabled:cursor-wait focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          <span className={cx("transition-opacity duration-150", loading && "opacity-0")}>
            Load {fmt(next)} more
          </span>
          {loading && (
            <span className="absolute inset-0 flex items-center justify-center gap-2 text-mute">
              <span aria-hidden className="aui111-spin h-3.5 w-3.5 rounded-full border-[1.5px] border-current border-t-transparent" />
              Loading
            </span>
          )}
        </button>
      )}
    </div>
  );
}

export default LoadMorePager;
