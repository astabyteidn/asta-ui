"use client";

import { useId } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui131-in { from { opacity: 0; transform: translateX(6px) } to { opacity: 1; transform: none } }
@keyframes aui131-spin { to { transform: rotate(360deg) } }
.aui131-in { animation: aui131-in .35s ${EASE} both }
.aui131-spin { animation: aui131-spin .8s linear infinite }
@media (prefers-reduced-motion: reduce) { .aui131-in { animation: none } .aui131-spin { animation-duration: 2.4s } }
`;

/** 48230 → "48.2k", 200000 → "200k". */
const short = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 100_000 || n % 1000 === 0 ? 0 : 1)}k` : String(Math.round(n)));

export interface ContextStripProps {
  /** Tokens the conversation uses now. */
  used: number;
  /** The model's context window. */
  max?: number;
  /** Share of the window where the strip starts to warn, 0–1. */
  warnAt?: number;
  /** Average tokens a back-and-forth adds. Used for the "about N replies left" estimate. */
  perTurn?: number;
  /** Model name shown before the numbers. */
  model?: string;
  /** Shows a Compact action once the warning starts. */
  onCompact?: () => void;
  /** Compacting is running. */
  compacting?: boolean;
  className?: string;
}

/**
 * A one-line context gauge for the bottom of a chat composer. A hairline bar with a tick where the warning starts,
 * the tokens used and a plain estimate of how many replies are left. Near the limit it says so in words and
 * offers Compact. Lighter than a ring: it never needs a popover.
 */
export function ContextStrip({
  used,
  max = 200_000,
  warnAt = 0.8,
  perTurn = 2_400,
  model,
  onCompact,
  compacting = false,
  className,
}: ContextStripProps) {
  const id = useId();
  const ratio = Math.min(1, Math.max(0, used / max));
  const state = ratio >= 1 ? "full" : ratio >= warnAt ? "near" : "ok";
  const left = Math.max(0, Math.floor((max - used) / Math.max(1, perTurn)));
  const pct = Math.round(ratio * 100);

  const message =
    state === "full"
      ? "Context full. Compact to keep going"
      : state === "near"
        ? `Near the limit · about ${left} ${left === 1 ? "reply" : "replies"} left`
        : `About ${left} replies left`;

  return (
    <div className={cx("w-full", className)}>
      <style href="asta-aui131" precedence="asta">
        {CSS}
      </style>
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px]">
        <p className="flex min-w-0 items-center gap-1.5 tabular-nums text-mute">
          {model && <span className="truncate rounded-[5px] bg-paper-2 px-1.5 py-px text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{model}</span>}
                    <span>
            <span className={cx("font-medium", state === "ok" ? "text-ink-2" : "text-ink")}>{short(used)}</span> of {short(max)}
          </span>
          <span className="sr-only">tokens, {pct}% used</span>
        </p>
        <div className="flex items-center gap-2">
          <p id={`${id}-msg`} aria-live="polite" className={cx(state === "ok" ? "text-mute" : "font-medium text-ink")}>
            {state !== "ok" && (
              <svg viewBox="0 0 12 12" className="mr-1 inline h-3 w-3 -translate-y-px" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                <path d="M6 1.5 11 10.5H1L6 1.5ZM6 5v2.4M6 8.9v.1" />
              </svg>
            )}
            {message}
          </p>
          {state !== "ok" && onCompact && (
            <Button
              key="compact"
              size="xs"
              onClick={onCompact}
              disabled={compacting}
              aria-busy={compacting || undefined}
              aria-describedby={`${id}-msg`}
              className="aui131-in disabled:opacity-80"
            >
              {compacting ? (
                <>
                  <span aria-hidden className="aui131-spin h-3 w-3 rounded-full border-[1.5px] border-current border-t-transparent" />
                  Compacting
                </>
              ) : (
                "Compact"
              )}
            </Button>
          )}
        </div>
      </div>
      <div
        role="meter"
        aria-label="Context window used"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(used, max)}
        aria-valuetext={`${pct}% · ${short(used)} of ${short(max)} tokens`}
        className="relative mt-2 h-1 w-full rounded-full bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_5%,transparent)]"
      >
        <div className="absolute inset-0 overflow-hidden rounded-full">
          <div
            className={cx("h-full w-full origin-left rounded-full transition-[transform,background-color] duration-700 motion-reduce:transition-none", state === "ok" ? "bg-brand" : "bg-ink")}
            style={{ transform: `scaleX(${ratio})`, transitionTimingFunction: EASE }}
          />
        </div>
        {/* Where the warning starts. */}
        <span aria-hidden className="absolute -top-[3px] h-[10px] w-px rounded-full bg-mute" style={{ left: `${warnAt * 100}%` }} />
      </div>
    </div>
  );
}

export default ContextStrip;
