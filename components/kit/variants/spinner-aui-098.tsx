"use client";

import { useEffect, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui098-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes aui098-rise { from { opacity: 0; transform: translateY(6px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes aui098-spin { to { transform: rotate(360deg) } }
@keyframes aui098-arc { 0%, 100% { transform: rotate(0deg) } 50% { transform: rotate(140deg) } }
@media (prefers-reduced-motion: reduce) {
  .aui098 [data-rise] { animation: aui098-fade .2s linear both !important }
  .aui098 [data-spin] { animation-duration: 2.4s !important }
  .aui098 [data-arc] { animation: none !important }
}
`;

export interface LoadingOverlayProps {
  /** Covers the content while true. */
  loading: boolean;
  /** What is happening, e.g. "Refreshing revenue". */
  label?: string;
  /** Wait this long before showing anything, so fast loads never flash. Default 250 ms. */
  delay?: number;
  /** Once shown, stay at least this long so it doesn’t blink. Default 500 ms. */
  minDuration?: number;
  /** After this long, add a "taking longer than usual" line. Default 4000 ms. */
  slowAfter?: number;
  /** Shows a Cancel button. */
  onCancel?: () => void;
  /** The content underneath. It keeps its layout, goes inert and is marked busy. */
  children: ReactNode;
  className?: string;
}

/**
 * aui-098 · A loading layer over one card or region, not the whole page. It waits a beat before it shows so fast
 * loads never flash, stays long enough not to blink, says when a load is slow and can offer Cancel. The content
 * underneath keeps its size, dims, and can’t be clicked or tabbed into while it loads.
 */
export function LoadingOverlay({ loading, label = "Loading", delay = 250, minDuration = 500, slowAfter = 4000, onCancel, children, className }: LoadingOverlayProps) {
  // phase: hidden → (delay) → shown → (loading ends + min time) → hidden
  const [shown, setShown] = useState(false);
  const [shownAt, setShownAt] = useState(0);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (loading && !shown) {
      const t = setTimeout(() => {
        setShown(true);
        setShownAt(Date.now());
      }, delay);
      return () => clearTimeout(t);
    }
    if (!loading && shown) {
      const t = setTimeout(
        () => {
          setShown(false);
          setSlow(false);
        },
        Math.max(0, minDuration - (Date.now() - shownAt)),
      );
      return () => clearTimeout(t);
    }
  }, [loading, shown, shownAt, delay, minDuration]);

  useEffect(() => {
    if (!loading || !shown) return;
    const t = setTimeout(() => setSlow(true), Math.max(0, slowAfter - delay));
    return () => clearTimeout(t);
  }, [loading, shown, slowAfter, delay]);

  const busy = loading || shown;

  return (
    <div className={cx("aui098 relative isolate", className)} aria-busy={busy || undefined}>
      <style href="asta-aui098" precedence="asta">{CSS}</style>
      <div inert={busy || undefined} className={cx("transition-opacity duration-300 ease-[cubic-bezier(.16,1,.3,1)]", shown && "opacity-40")}>
        {children}
      </div>
      {shown && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-[inherit] bg-[color-mix(in_srgb,var(--color-paper)_55%,transparent)] p-4 animate-[aui098-fade_.25s_cubic-bezier(.16,1,.3,1)_both]">
          <div
            data-rise
            role="status"
            className="flex max-w-[280px] flex-col items-center rounded-[12px] bg-paper px-5 py-4 text-center shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_12px_32px_-14px_rgb(0_0_0/0.35)] animate-[aui098-rise_.4s_cubic-bezier(.16,1,.3,1)_both]"
          >
            {/* Two arcs: the outer one turns, the inner one breathes against it. */}
            <span className="relative size-7 text-ink" aria-hidden>
              <span data-spin className="absolute inset-0 animate-[aui098-spin_1s_linear_infinite]">
                <svg viewBox="0 0 28 28" fill="none" className="size-full">
                  <circle cx="14" cy="14" r="11.5" stroke="currentColor" strokeOpacity=".12" strokeWidth="2.5" />
                  <path d="M14 2.5A11.5 11.5 0 0 1 25.5 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </span>
              <span data-arc className="absolute inset-[7px] animate-[aui098-arc_1.6s_cubic-bezier(.16,1,.3,1)_infinite]">
                <svg viewBox="0 0 14 14" fill="none" className="size-full">
                  <path d="M7 1.5A5.5 5.5 0 0 0 1.5 7" stroke="var(--color-brand)" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </span>
            </span>
            <p className="mt-3 text-[13.5px] font-medium text-ink">{label}…</p>
            {slow && <p className="mt-1 text-[12.5px] leading-snug text-mute animate-[aui098-fade_.3s_both]">This is taking longer than usual. You can keep waiting or try again later.</p>}
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="mt-3 h-8 rounded-[7px] px-3 text-[12.5px] font-medium text-ink-2 outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default LoadingOverlay;
