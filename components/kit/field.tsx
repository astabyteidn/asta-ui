"use client";

import { Children, cloneElement, isValidElement, useEffect, useId, useRef, type ReactElement, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface FieldProps {
  label: ReactNode;
  /** Help text under the input. Replaced by the error while there is one. */
  hint?: ReactNode;
  /** An error message. Each time it changes to a new message the field shakes once. */
  error?: ReactNode;
  required?: boolean;
  /** Draws a tick at the end of the input. Leave room for it, e.g. `pr-9`. */
  valid?: boolean;
  /** Shown on the right of the label, e.g. "Optional" or a character count. */
  aside?: ReactNode;
  className?: string;
  /** Any single input-like element. It receives `id`, `aria-describedby`, `aria-invalid` and `aria-required`. */
  children: ReactElement<Record<string, unknown>>;
}

/** Label, hint and error around any input, wired up for screen readers. */
export function Field({ label, hint, error, required, valid, aside, className, children }: FieldProps) {
  const id = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const last = useRef<ReactNode>(null);

  // Shake once per new error message (Web Animations, so the input keeps focus).
  useEffect(() => {
    if (error && error !== last.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      wrap.current?.animate(
        [{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(2px)" }, { transform: "none" }],
        { duration: 420, easing: "cubic-bezier(.36,.07,.19,.97)" },
      );
    }
    last.current = error ?? null;
  }, [error]);

  const child = Children.only(children);
  const msgId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const input = isValidElement(child)
    ? cloneElement(child, {
        id: (child.props.id as string) ?? id,
        "aria-describedby": msgId,
        "aria-invalid": error ? true : undefined,
        "aria-required": required || undefined,
      })
    : child;
  const inputId = (child.props.id as string) ?? id;

  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="text-[13px] font-medium tracking-[-0.01em] text-ink">
          {label}
          {required && (
            <span aria-hidden className="ml-0.5 text-ink">
              *
            </span>
          )}
        </label>
        {aside && <span className="text-[12px] tabular-nums text-mute">{aside}</span>}
      </div>
      <div ref={wrap} className="relative">
        {input}
        {valid !== undefined && (
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path
              d="m4 12.5 5.5 5.5L20 7"
              pathLength={1}
              strokeDasharray="1 2"
              strokeDashoffset={valid && !error ? 0 : 1.1}
              className={cx("transition-[stroke-dashoffset] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none", valid && !error ? "duration-500" : "duration-150")}
            />
          </svg>
        )}
      </div>
      <div className="grid text-[12.5px] leading-snug">
        {error ? (
          <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-ink animate-[kit-field-in_.35s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:!animate-none">
            <svg viewBox="0 0 24 24" className="mt-px h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5" />
              <path d="M12 16.25h.01" />
            </svg>
            {error}
          </p>
        ) : hint ? (
          <p id={`${id}-hint`} className="text-mute animate-[kit-field-in_.35s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:!animate-none">
            {hint}
          </p>
        ) : null}
      </div>
      <style href="asta-field" precedence="asta">{`@keyframes kit-field-in { from { opacity: 0; transform: translateY(-8px) } }`}</style>
    </div>
  );
}

/** A plain text input styled to match the kit, with error styling driven by `aria-invalid`. */
export const fieldInputClass =
  "h-10 w-full rounded-lg bg-paper px-3 text-[16px] sm:text-[14px] text-ink outline-none placeholder:text-mute " +
  "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-shadow duration-200 " +
  "hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_24%,transparent)] " +
  "focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] " +
  "aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_var(--color-ink),0_0_0_3px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]";

export default Field;
