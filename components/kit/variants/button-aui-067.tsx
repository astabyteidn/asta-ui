"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type StatusPhase = "idle" | "working" | "done" | "failed";

const CSS = `
.aui067 [data-layer] { grid-area: 1 / 1; opacity: 0; transform: translateY(7px); transition: opacity .18s cubic-bezier(.16,1,.3,1), transform .26s cubic-bezier(.16,1,.3,1) }
.aui067[data-phase=idle] [data-layer=idle], .aui067[data-phase=working] [data-layer=working], .aui067[data-phase=done] [data-layer=done], .aui067[data-phase=failed] [data-layer=failed] { opacity: 1; transform: none }
.aui067 [data-fill] { opacity: 0; transition: opacity .2s cubic-bezier(.16,1,.3,1) }
.aui067[data-phase=done] [data-fill=done] { opacity: 1 }
.aui067-spin { animation: aui067-spin .8s linear infinite }
.aui067[data-phase=done] .aui067-tick { animation: aui067-tick .36s cubic-bezier(.16,1,.3,1) .05s both }
@keyframes aui067-spin { to { transform: rotate(360deg) } }
@keyframes aui067-tick { from { stroke-dashoffset: 14 } to { stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: reduce) { .aui067 [data-layer] { transform: none !important; transition: opacity .12s } .aui067-spin { animation-duration: 2.4s } .aui067-tick { animation: none !important } }
`;

export interface StatusButtonProps {
  /** The work to run. Resolve for success, throw or reject for failure. */
  action: () => Promise<unknown>;
  /** The idle label, a verb and an object: "Publish post". */
  children: ReactNode;
  working?: ReactNode;
  done?: ReactNode;
  failed?: ReactNode;
  icon?: ReactNode;
  /** How long the success state stays before the button resets, in ms. */
  resetAfter?: number;
  onPhaseChange?: (phase: StatusPhase) => void;
  disabled?: boolean;
  className?: string;
}

const Spinner = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="aui067-spin">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
    <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const Tick = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden>
    <path className="aui067-tick" d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="14" />
  </svg>
);
const Retry = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M13 8a5 5 0 1 1-1.5-3.5M13 2.5V5h-2.5" />
  </svg>
);

/**
 * Runs an async action and shows what happened: a spinner while it works, a tick when it's done,
 * Retry when it fails. All four labels share one grid cell, so the width never jumps.
 */
export function StatusButton({ action, children, working = "Working…", done = "Done", failed = "Failed. Retry", icon, resetAfter = 1800, onPhaseChange, disabled, className }: StatusButtonProps) {
  const [phase, setPhase] = useState<StatusPhase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const set = (p: StatusPhase) => {
    if (!alive.current) return;
    setPhase(p);
    onPhaseChange?.(p);
  };

  const run = async () => {
    if (phase === "working") return;
    clearTimeout(timer.current);
    set("working");
    try {
      await action();
      set("done");
      timer.current = setTimeout(() => set("idle"), resetAfter);
    } catch {
      set("failed");
    }
  };

  const layer = (p: StatusPhase, node: ReactNode, mark?: ReactNode) => (
    <span data-layer={p} aria-hidden={phase !== p} className="inline-flex items-center justify-center gap-2">
      {mark}
      {node}
    </span>
  );

  return (
    <button
      type="button"
      data-phase={phase}
      disabled={disabled}
      aria-disabled={phase === "working" || undefined}
      onClick={run}
      className={cx(
        "aui067 relative isolate inline-grid h-9 select-none place-items-center overflow-hidden whitespace-nowrap rounded-[8px] px-3.5 text-[13.5px] font-medium outline-none transition-[color,transform] duration-150 ease-[cubic-bezier(.16,1,.3,1)] active:scale-[0.98] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&_svg]:size-4 [&_svg]:shrink-0",
        "bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-ink)_72%,var(--color-paper))_0%,var(--color-ink)_60%)] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_1px_var(--color-ink),0_2px_4px_-1px_rgb(0_0_0/0.3)]",
        phase === "working" && "cursor-progress",
        phase === "done" && "text-on-brand",
        phase === "failed" && "!text-ink",
        className,
      )}
    >
      <style href="asta-button-aui-067" precedence="asta">
        {CSS}
      </style>
      {/* Tone fills fade over the dark base instead of animating the background. */}
      <span data-fill="done" aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-brand)_78%,white)_0%,var(--color-brand)_55%,color-mix(in_srgb,var(--color-brand)_86%,black)_100%)]" />
      <span aria-hidden className={cx("absolute inset-0 -z-10 bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_22%,transparent)] transition-opacity duration-200", phase === "failed" ? "opacity-100" : "opacity-0")} />
      {layer("idle", children, icon)}
      {layer("working", working, <Spinner />)}
      {layer("done", done, <Tick />)}
      {layer("failed", failed, <Retry />)}
      <span className="sr-only" aria-live="polite">
        {phase === "working" ? working : phase === "done" ? done : phase === "failed" ? failed : ""}
      </span>
    </button>
  );
}

export default StatusButton;
