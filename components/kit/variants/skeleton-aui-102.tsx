"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui102-breathe { 0%, 100% { opacity: 1 } 50% { opacity: .45 } }
@keyframes aui102-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes aui102-note { from { opacity: 0; transform: translateY(-4px) } }
.aui102-pulse { animation: aui102-breathe 1.8s cubic-bezier(.16,1,.3,1) infinite }
@media (prefers-reduced-motion: reduce) { .aui102 *, .aui102-pulse { animation: none !important } }`;

export type LoadStatus = "loading" | "ready" | "error";

export interface SlowLoadSkeletonProps {
  status: LoadStatus;
  /** The loaded content. Fades in when `status` becomes "ready". */
  children?: ReactNode;
  /** Your own placeholder. Defaults to an activity feed. */
  placeholder?: ReactNode;
  /** Placeholder rows in the default feed. */
  rows?: number;
  /** After this many ms of loading, say it is slow and offer a retry. */
  slowAfter?: number;
  /** Shown when `status` is "error". */
  error?: string;
  onRetry?: () => void;
  /** Names what is loading, e.g. "Activity". */
  label?: string;
  className?: string;
}

const bar = "block rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]";
const W = [82, 64, 90, 56, 74];

/** Rows shaped like an activity feed: a face, a sentence, a timestamp and sometimes an attachment. */
export function FeedPlaceholder({ rows = 4 }: { rows?: number }) {
  return (
    <ul aria-hidden className="flex flex-col">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="aui102-pulse flex gap-3 border-b border-line py-3.5 last:border-0" style={{ animationDelay: `${i * 120}ms` }}>
          <span className={cx(bar, "h-8 w-8 shrink-0")} />
          <span className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
            <span className="flex items-center justify-between gap-4">
              <span className={cx(bar, "h-2.5")} style={{ width: `${W[i % W.length]}%` }} />
              <span className={cx(bar, "h-2 w-10 shrink-0")} />
            </span>
            <span className={cx(bar, "h-2")} style={{ width: `${W[(i + 2) % W.length] - 18}%` }} />
            {i % 3 === 1 && <span className={cx(bar, "mt-1 h-14 w-full max-w-[260px] rounded-[10px]")} />}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * A placeholder that tells the truth about waiting. It breathes (opacity only) instead of shimmering. If loading
 * runs past `slowAfter`, a quiet line says it is taking longer than usual, with a retry. An error replaces the
 * placeholder with the reason. Loaded content fades in at the same height.
 */
export function SlowLoadSkeleton({ status, children, placeholder, rows = 4, slowAfter = 4000, error = "This didn't load.", onRetry, label = "Content", className }: SlowLoadSkeletonProps) {
  const [slow, setSlow] = useState(false);
  // Reset the slow notice whenever loading starts again. Done during render, not in an effect.
  const [lastStatus, setLastStatus] = useState(status);
  if (lastStatus !== status) {
    setLastStatus(status);
    setSlow(false);
  }

  // Bumped by a retry, so the slow timer starts over even if the status stays "loading".
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (status !== "loading") return;
    const t = setTimeout(() => setSlow(true), slowAfter);
    return () => clearTimeout(t);
  }, [status, slowAfter, attempt]);
  const retry = () => {
    setSlow(false);
    setAttempt((a) => a + 1);
    onRetry?.();
  };

  return (
    <div className={cx("aui102 relative", className)} aria-busy={status === "loading" || undefined}>
      <style href="asta-skeleton-aui-102" precedence="asta">{CSS}</style>
      {status === "loading" && (
        <>
          <p role="status" className="sr-only">
            {slow ? `${label} is taking longer than usual` : `Loading ${label.toLowerCase()}`}
          </p>
          {slow && (
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-paper-2 py-2 pl-3 pr-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" style={{ animation: "aui102-note .35s cubic-bezier(.16,1,.3,1) both" }}>
              <p className="flex items-center gap-2 text-[12.5px] text-ink-2">
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M12 7.5V12l3 2" />
                </svg>
                Taking longer than usual. You can keep waiting.
              </p>
              {onRetry && (
                <Button size="xs" variant="outline" onClick={retry}>
                  Try again
                </Button>
              )}
            </div>
          )}
          {placeholder ?? <FeedPlaceholder rows={rows} />}
        </>
      )}
      {status === "error" && (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-1 px-4 text-center" style={{ animation: "aui102-in .35s cubic-bezier(.16,1,.3,1) both" }}>
          <span aria-hidden className="mb-3 grid h-10 w-10 place-items-center rounded-[10px] bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4.5 12.5h7a3 3 0 0 0 .4-6 4.5 4.5 0 0 0-8.5 1A2.5 2.5 0 0 0 4.5 12.5ZM8 6.5v2.5M8 10.8v.1" />
            </svg>
          </span>
          <p role="alert" className="text-balance text-[14px] font-medium tracking-[-0.01em] text-ink">
            {error}
          </p>
          <p className="text-pretty text-[13px] text-mute">Nothing was lost. Load it again when you&apos;re ready.</p>
          {onRetry && (
            <Button size="sm" variant="solid" className="mt-4" onClick={retry}>
              Load {label.toLowerCase()} again
            </Button>
          )}
        </div>
      )}
      {status === "ready" && <div style={{ animation: "aui102-in .45s cubic-bezier(.16,1,.3,1) both" }}>{children}</div>}
    </div>
  );
}

export default SlowLoadSkeleton;
