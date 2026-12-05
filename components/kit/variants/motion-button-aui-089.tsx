"use client";

import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";

export interface HoldConfirmButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onClick"> {
  /** Label at rest, e.g. "Hold to delete". */
  children?: ReactNode;
  /** Label while the fill runs. */
  holdingLabel?: ReactNode;
  /** Label once confirmed. */
  doneLabel?: ReactNode;
  /** How long to hold, in ms. */
  duration?: number;
  /** Runs once the hold completes. */
  onConfirm?: () => void;
  /** Goes back to rest this many ms after confirming. 0 keeps the done state. */
  resetAfter?: number;
  /** `ink` for destructive actions, `brand` for a strong yes. */
  tone?: "ink" | "brand";
  size?: "sm" | "md";
  icon?: ReactNode;
}

type Phase = "idle" | "holding" | "done";

/**
 * aui-089 · A press-and-hold button for actions you can't undo. A fill sweeps across while you hold the pointer,
 * Space or Enter; let go early and it drains back. No second dialog, and no accidental clicks.
 */
export function HoldConfirmButton({
  children = "Hold to delete",
  holdingLabel = "Keep holding…",
  doneLabel = "Deleted",
  duration = 1200,
  onConfirm,
  resetAfter = 2400,
  tone = "ink",
  size = "md",
  icon,
  disabled,
  className,
  ...rest
}: HoldConfirmButtonProps) {
  const hint = useId();
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reset = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (reset.current) clearTimeout(reset.current);
    },
    [],
  );

  const start = () => {
    if (disabled || phase !== "idle") return;
    setPhase("holding");
    timer.current = setTimeout(() => {
      setPhase("done");
      onConfirm?.();
      if (resetAfter > 0) reset.current = setTimeout(() => setPhase("idle"), resetAfter);
    }, duration);
  };
  const stop = () => {
    if (phase !== "holding") return;
    if (timer.current) clearTimeout(timer.current);
    setPhase("idle");
  };
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) start();
  };
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") stop();
  };

  const filled = phase !== "idle";
  const label = phase === "done" ? doneLabel : phase === "holding" ? holdingLabel : children;

  return (
    <>
      <button
        type="button"
        {...rest}
        disabled={disabled}
        aria-describedby={hint}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          start();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={stop}
        onContextMenu={(e) => e.preventDefault()}
        data-phase={phase}
        className={cx(
          "group/hold relative isolate inline-flex select-none items-center justify-center overflow-hidden whitespace-nowrap font-medium tracking-[-0.01em] outline-none touch-none",
          "duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-45",
          size === "sm" ? "h-8 gap-1.5 rounded-[7px] px-3 text-[13px]" : "h-10 gap-2 rounded-[8px] px-4 text-[14px]",
          "shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] transition-[transform,box-shadow,background-color,color]",
          phase === "done" ? (tone === "brand" ? "bg-brand text-on-brand" : "bg-ink text-paper") : "bg-paper text-ink",
          className,
        )}
      >
        {/* The fill. Linear while holding so it reads as time, a quick ease back when released. */}
        <span
          aria-hidden
          className={cx("absolute inset-0 -z-10 origin-left", tone === "brand" ? "bg-[color-mix(in_srgb,var(--color-brand)_22%,transparent)]" : "bg-[color-mix(in_srgb,var(--color-ink)_16%,transparent)]")}
          style={{
            transform: `scaleX(${filled ? 1 : 0})`,
            transition: phase === "holding" ? `transform ${duration}ms linear` : phase === "done" ? "none" : `transform 260ms ${EASE}`,
          }}
        />
        {/* A light tint fills while holding so the label stays readable; the button turns solid once confirmed. */}
        <span className="relative inline-flex items-center gap-[inherit]">
          {phase === "done" ? (
            <svg viewBox="0 0 16 16" className="h-4 w-4 animate-[asta-hold-pop_.32s_cubic-bezier(.16,1,.3,1)] motion-reduce:animate-none" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          ) : (
            icon && <span className="inline-flex [&_svg]:h-4 [&_svg]:w-4">{icon}</span>
          )}
          <span aria-live="polite">{label}</span>
        </span>
        <style href="asta-hold-confirm" precedence="asta">
          {`@keyframes asta-hold-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }`}
        </style>
      </button>
      <span id={hint} className="sr-only">
        Press and hold for {Math.round(duration / 100) / 10} seconds to confirm.
      </span>
    </>
  );
}

export default HoldConfirmButton;
