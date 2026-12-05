"use client";

import { useId, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui151-open { from { opacity: 0; transform: translateY(-6px) } to { opacity: 1; transform: none } }
@keyframes aui151-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
.aui151-open { animation: aui151-open .45s ${EASE} both }
.aui151-pop { animation: aui151-pop .35s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui151-open, .aui151-pop { animation: none } .aui151 * { transition: none !important } }
`;

export interface VerticalStep {
  id: string;
  title: string;
  /** One line under the title while the step is still ahead or open. */
  description?: string;
  /** What was chosen, shown under the title once the step is done. */
  summary?: ReactNode;
  /** The step's fields. */
  content: ReactNode;
  /** Runs on Continue. Return an error message to stay on the step, or null to move on. */
  validate?: () => string | null;
}

export interface VerticalStepperProps {
  steps: VerticalStep[];
  /** Open step index. Controlled when set. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (index: number) => void;
  /** Called when Continue is pressed on the last step and it validates. */
  onComplete?: () => void;
  /** Label of the last step's button. */
  completeLabel?: string;
  /** Shows a spinner on the last button while the parent saves. */
  submitting?: boolean;
  className?: string;
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="aui151-pop h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

/**
 * Steps stacked top to bottom, each opening in place like a checkout. The open step shows its fields with Back and
 * Continue, finished steps fold to a one-line summary with an Edit button, and the rail between markers fills as
 * you go. Suits long forms on a phone, where a horizontal header runs out of room.
 */
export function VerticalStepper({
  steps,
  step,
  defaultStep = 0,
  onStepChange,
  onComplete,
  completeLabel = "Finish",
  submitting = false,
  className,
}: VerticalStepperProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultStep);
  const [reached, setReached] = useState(defaultStep);
  const [error, setError] = useState<string | null>(null);
  const current = Math.min(steps.length - 1, Math.max(0, step ?? inner));
  const furthest = Math.max(reached, current);
  const panel = useRef<HTMLDivElement>(null);

  const go = (i: number) => {
    setError(null);
    if (step === undefined) setInner(i);
    setReached((r) => Math.max(r, i));
    onStepChange?.(i);
    // Hand focus to the newly open step's heading so keyboard and screen reader users follow along.
    setTimeout(() => document.getElementById(`${uid}-h-${i}`)?.focus(), 0);
  };

  const next = () => {
    const msg = steps[current].validate?.() ?? null;
    if (msg) {
      setError(msg);
      panel.current?.querySelector<HTMLElement>("input,select,textarea,button")?.focus();
      return;
    }
    if (current === steps.length - 1) {
      setError(null);
      onComplete?.();
    } else go(current + 1);
  };

  return (
    <ol className={cx("aui151 w-full", className)}>
      <style href="asta-aui151" precedence="asta">
        {CSS}
      </style>
      {steps.map((s, i) => {
        const done = i < current || (i < furthest && i !== current);
        const open = i === current;
        const last = i === steps.length - 1;
        return (
          <li key={s.id} className="relative flex gap-4" aria-current={open ? "step" : undefined}>
            {/* The marker and the rail down to the next one. */}
            <div className="relative flex flex-col items-center">
              <span
                aria-hidden
                className={cx(
                  "relative z-[1] grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12.5px] font-medium tabular-nums transition-[background-color,color,box-shadow] duration-300",
                  done && "bg-brand text-on-brand",
                  open && "bg-ink text-paper shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]",
                  !done && !open && "bg-paper text-mute shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_18%,transparent)]",
                )}
              >
                {done ? <Check /> : i + 1}
              </span>
              {!last && (
                <span aria-hidden className="relative my-1 w-[2px] flex-1 overflow-hidden rounded-full bg-paper-2">
                  <span
                    className="absolute inset-0 origin-top bg-brand transition-transform duration-500"
                    style={{ transform: `scaleY(${i < current || done ? 1 : 0.0001})`, transitionTimingFunction: EASE }}
                  />
                </span>
              )}
            </div>

            <div className={cx("min-w-0 flex-1", last ? "pb-1" : "pb-6")}>
              <div className="flex min-h-7 items-start justify-between gap-3">
                <div className="min-w-0 pt-[3px]">
                  <h3
                    id={`${uid}-h-${i}`}
                    tabIndex={-1}
                    className={cx("text-[14.5px] font-medium tracking-[-0.01em] outline-none", open || done ? "text-ink" : "text-mute")}
                  >
                    <span className="sr-only">
                      Step {i + 1} of {steps.length}, {done ? "done" : open ? "current" : "not started"}:{" "}
                    </span>
                    {s.title}
                  </h3>
                  {done && s.summary ? (
                    <p className="mt-0.5 truncate text-[13px] text-ink-2">{s.summary}</p>
                  ) : (
                    s.description && <p className="mt-0.5 text-[12.5px] text-mute">{s.description}</p>
                  )}
                </div>
                {done && !open && (
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Edit ${s.title}`}
                    className="h-7 shrink-0 rounded-[7px] px-2.5 text-[12.5px] font-medium text-brand outline-none transition-[background-color] hover:bg-[color-mix(in_srgb,var(--color-brand)_9%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50"
                  >
                    Edit
                  </button>
                )}
              </div>

              {open && (
                <div ref={panel} key={s.id} className="aui151-open mt-3">
                  {s.content}
                  {error && (
                    <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                      <span aria-hidden className="grid h-4 w-4 place-items-center rounded-full bg-ink text-[10px] text-paper">
                        !
                      </span>
                      {error}
                    </p>
                  )}
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={next}
                      disabled={submitting}
                      className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-ink px-4 text-[13.5px] font-medium text-paper outline-none transition-transform duration-150 active:scale-[0.97] disabled:cursor-wait disabled:opacity-70 focus-visible:ring-2 focus-visible:ring-brand/50"
                    >
                      {last && submitting && <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full motion-reduce:[animation-duration:2.4s] border-[1.5px] border-current border-t-transparent" />}
                      {last ? completeLabel : "Continue"}
                    </button>
                    {i > 0 && (
                      <button
                        type="button"
                        onClick={() => go(i - 1)}
                        className="h-9 rounded-[8px] px-3 text-[13.5px] font-medium text-ink-2 outline-none transition-[background-color,color] hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
                      >
                        Back
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default VerticalStepper;
