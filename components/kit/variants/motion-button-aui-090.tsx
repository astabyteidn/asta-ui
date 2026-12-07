"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes asta-submit-shake { 0%,100% { transform: none } 20% { transform: translateX(-4px) } 40% { transform: translateX(4px) } 60% { transform: translateX(-2px) } 80% { transform: translateX(2px) } }
@keyframes asta-submit-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-submit, .asta-submit * { animation: none !important } }
`;

// The kit Button's tactile recipes: a lit top edge, an inner ring and a two-layer drop.
const LIFT =
  "bg-[image:linear-gradient(rgb(255_255_255/0.12),transparent)] shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(0_0_0/0.22),0_1px_2px_color-mix(in_srgb,var(--color-ink)_16%,transparent),0_4px_12px_-4px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]";
const OUTLINE =
  "shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_4px_12px_-4px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]";

export type SubmitPhase = "idle" | "pending" | "success" | "error";

export interface SubmitStateButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onClick"> {
  /** The work to run. Resolve for success, throw for an error. */
  action?: () => Promise<unknown> | unknown;
  /** Label at rest. Verb + object, e.g. "Save changes". */
  children?: ReactNode;
  pendingLabel?: ReactNode;
  successLabel?: ReactNode;
  errorLabel?: ReactNode;
  /** Back to rest this many ms after success or error. */
  resetAfter?: number;
  /** Called with each new phase, e.g. to show a message elsewhere. */
  onPhaseChange?: (phase: SubmitPhase) => void;
  /** `outline` for a secondary action next to the main one. */
  variant?: "solid" | "accent" | "outline";
  size?: "sm" | "md" | "lg";
}

const icons: Record<Exclude<SubmitPhase, "idle">, ReactNode> = {
  pending: (
    <svg viewBox="0 0 16 16" className="h-4 w-4 animate-spin motion-reduce:animate-none" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  success: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m4 12 5.5 5.5L20 7" />
    </svg>
  ),
  error: (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM8 5v3.5M8 10.8v.1" />
    </svg>
  ),
};

/**
 * aui-090 · One button that walks through a request: a spinner while it runs, a tick on success, a shake and a
 * word on failure. Every label sits in the same grid cell, so the width never jumps between states.
 */
export function SubmitStateButton({
  action,
  children = "Save changes",
  pendingLabel = "Saving…",
  successLabel = "Saved",
  errorLabel = "Try again",
  resetAfter = 2000,
  onPhaseChange,
  variant = "solid",
  size = "md",
  disabled,
  className,
  type = "button",
  ...rest
}: SubmitStateButtonProps) {
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const go = (p: SubmitPhase) => {
    if (!alive.current) return;
    setPhase(p);
    onPhaseChange?.(p);
  };

  const run = async () => {
    if (phase === "pending") return;
    if (timer.current) clearTimeout(timer.current);
    go("pending");
    try {
      await action?.();
      go("success");
    } catch {
      go("error");
    }
    if (resetAfter > 0) timer.current = setTimeout(() => go("idle"), resetAfter);
  };

  const states: [SubmitPhase, ReactNode][] = [
    ["idle", children],
    ["pending", pendingLabel],
    ["success", successLabel],
    ["error", errorLabel],
  ];

  return (
    <button
      type={type}
      {...rest}
      disabled={disabled}
      aria-busy={phase === "pending" || undefined}
      aria-disabled={phase === "pending" || undefined}
      onClick={run}
      data-phase={phase}
      className={cx(
        "asta-submit relative inline-grid select-none place-items-center whitespace-nowrap font-medium tracking-[-0.01em] outline-none",
        "transition-[transform,background-color,color,box-shadow] duration-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-45",
        size === "sm" ? "h-8 rounded-md px-3 text-[13px]" : size === "lg" ? "h-12 rounded-[9px] px-5 text-[15px]" : "h-10 rounded-lg px-4 text-[14px]",
        variant === "outline" && phase !== "success" ? OUTLINE : LIFT,
        phase === "success"
          ? "bg-brand text-on-brand"
          : variant === "accent"
            ? "bg-brand text-on-brand hover:bg-[color-mix(in_srgb,var(--color-brand)_88%,black)]"
            : variant === "outline"
              ? "bg-paper text-ink hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))]"
              : "bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]",
        phase === "error" && "animate-[asta-submit-shake_.4s_cubic-bezier(.16,1,.3,1)]",
        phase === "pending" && "cursor-progress",
        className,
      )}
    >
      <style href="asta-submit-state" precedence="asta">
        {CSS}
      </style>
      {states.map(([p, label]) => {
        const on = p === phase;
        return (
          <span
            key={p}
            aria-hidden={!on}
            className="col-start-1 row-start-1 inline-flex items-center gap-2 transition-[opacity,transform] duration-300 motion-reduce:transition-none"
            style={{ opacity: on ? 1 : 0, transform: on ? "none" : p === "idle" ? "translateY(-6px)" : "translateY(6px)", transitionTimingFunction: EASE }}
          >
            {p !== "idle" && <span className={cx("inline-flex", on && p !== "pending" && "animate-[asta-submit-pop_.36s_cubic-bezier(.16,1,.3,1)]")}>{icons[p]}</span>}
            {label}
          </span>
        );
      })}
      <span className="sr-only" aria-live="polite">
        {phase === "pending" ? pendingLabel : phase === "success" ? successLabel : phase === "error" ? "Something went wrong." : ""}
      </span>
    </button>
  );
}

export default SubmitStateButton;
