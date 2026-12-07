"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui107-in { from { opacity: 0; transform: translateY(-6px) scale(.985) } }
@keyframes aui107-row { from { opacity: 0; transform: translateX(-4px) } }
@media (prefers-reduced-motion: reduce) { .aui107, .aui107 * { animation: none !important; transition: none !important } }`;

export interface SummaryError {
  /** The `id` of the field this error belongs to. The link moves focus there. */
  field: string;
  /** What is wrong and how to fix it, e.g. "Enter a work email like nadia@astabyte.com". */
  message: string;
}

export interface ErrorSummaryAlertProps {
  /** The problems to list. Nothing renders while it is empty. */
  errors: SummaryError[];
  /** Heading. Defaults to "Fix 2 problems to continue". */
  title?: ReactNode;
  /** A line under the heading. */
  description?: ReactNode;
  /** Change it on every failed submit (a counter works) and the summary takes focus, so screen readers read it. */
  focusKey?: number | string;
  /** Called after a link moved focus to its field. */
  onJump?: (field: string) => void;
  className?: string;
}

/**
 * A form error summary. After a failed submit it takes focus and lists every problem, each one a link that
 * jumps to its field and focuses it. The tone shows in the icon, the count and the words, never in colour alone.
 */
export function ErrorSummaryAlert({ errors, title, description, focusKey, onJump, className }: ErrorSummaryAlertProps) {
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const count = errors.length;

  useEffect(() => {
    if (focusKey === undefined || focusKey === 0 || !count) return;
    const el = box.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    // Only a new submit should steal focus, not every edit to the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey]);

  if (!count) return null;

  const jump = (field: string) => {
    const el = document.getElementById(field);
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    onJump?.(field);
  };

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="alert"
      aria-labelledby={titleId}
      className={cx(
        "aui107 relative overflow-hidden rounded-[12px] bg-paper outline-none",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_10px_28px_-16px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]",
        "animate-[aui107-in_.42s_cubic-bezier(.16,1,.3,1)_both] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
        className,
      )}
    >
      <style href="asta-aui107" precedence="asta">{KEYFRAMES}</style>
      {/* A thick ink edge on the left: the shape says "stop", without a red. */}
      <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-ink" />
      <div className="flex items-start gap-3 py-4 pl-5 pr-4">
        <span aria-hidden className="mt-px grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] px-1.5 text-[12px] font-medium tabular-nums text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
          {count}
        </span>
        <div className="min-w-0 flex-1">
          <p id={titleId} className="text-balance text-[14px] font-medium tracking-[-0.01em] text-ink">
            {title ?? `Fix ${count} ${count === 1 ? "problem" : "problems"} to continue`}
          </p>
          {description && <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">{description}</p>}
          <ul className="mt-2.5 flex flex-col gap-1">
            {errors.map((e, i) => (
              <li key={e.field} className="animate-[aui107-row_.36s_cubic-bezier(.16,1,.3,1)_both]" style={{ animationDelay: `${80 + i * 45}ms` }}>
                <a
                  href={`#${e.field}`}
                  onClick={(ev) => {
                    ev.preventDefault();
                    jump(e.field);
                  }}
                  className="group/err -mx-2 flex items-start gap-2 rounded-[7px] px-2 py-1.5 text-[13px] leading-snug text-ink outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  <svg viewBox="0 0 24 24" className="mt-[2px] h-3.5 w-3.5 shrink-0 text-mute transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] group-hover/err:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M4 12h16" />
                    <path d="m14 6 6 6-6 6" />
                  </svg>
                  <span className="underline decoration-[color-mix(in_srgb,var(--color-ink)_30%,transparent)] underline-offset-[3px] group-hover/err:decoration-ink">{e.message}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ErrorSummaryAlert;
