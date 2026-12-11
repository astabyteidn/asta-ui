"use client";

import { useEffect, useRef, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type TimelineState = "done" | "active" | "pending";

export interface TimelineItem {
  title: ReactNode;
  description?: ReactNode;
  /** A short time label, e.g. "09:41" or "Mon 12". */
  time?: ReactNode;
  /** Default `done`. `active` gets a soft blue pulse, `pending` a hollow dot and muted text. */
  state?: TimelineState;
}

export interface TimelineProps {
  items: TimelineItem[];
  /** Reveal the items one after another when the list scrolls into view. */
  animate?: boolean;
  /** Accessible name for the list. */
  label?: string;
  className?: string;
}

// Milliseconds between one step and the next, so the line reaches a dot just as it pops.
const STEP = 170;

const KEYFRAMES = `@keyframes asta-timeline-in { from { opacity: 0; transform: translateY(8px) } }
@keyframes asta-timeline-pop { from { opacity: 0; transform: scale(.4) } }
@keyframes asta-timeline-tick { from { stroke-dashoffset: 1 } }
@keyframes asta-timeline-line { from { transform: scaleY(0) } }
@keyframes asta-timeline-ping { 0% { opacity: .45; transform: scale(1) } 70%, 100% { opacity: 0; transform: scale(2.6) } }
.asta-timeline[data-inview="false"] .asta-timeline-a { animation-play-state: paused }
.asta-timeline[data-settled] .asta-timeline-a { animation-delay: 0s !important }
@media (prefers-reduced-motion: reduce) { .asta-timeline .asta-timeline-a, .asta-timeline .asta-timeline-ping { animation: none !important } }`;

const POP = "asta-timeline-a animate-[asta-timeline-pop_.55s_linear(0,.009,.035_2.1%,.141_4.4%,.723_12.9%,.938,1.077_20.4%,1.121_22.5%,1.149_25.5%,1.163,1.154_34.6%,1.017_52.2%,.993_62.5%,.998_85%,1)_both]";

function Dot({ state, delay }: { state: TimelineState; delay: number | null }) {
  const style = delay === null ? undefined : { animationDelay: `${delay}ms` };
  return (
    <span className="relative flex h-5 w-5 items-center justify-center" aria-hidden>
      {state === "active" && <span className="asta-timeline-ping absolute h-3 w-3 rounded-full bg-brand animate-[asta-timeline-ping_2.4s_cubic-bezier(.16,1,.3,1)_infinite]" />}
      {/* The key replays the pop when a step moves on. */}
      <span
        key={state}
        style={style}
        className={cx(
          "relative flex items-center justify-center rounded-full",
          delay !== null && POP,
          state === "done" && "h-5 w-5 bg-[color-mix(in_srgb,var(--color-brand)_16%,var(--color-paper))] text-brand",
          state === "active" && "h-3 w-3 bg-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]",
          state === "pending" && "h-3 w-3 bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]",
        )}
      >
        {state === "done" && (
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.25" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="m5 12.5 4.5 4.5L19 7.5"
              pathLength={1}
              strokeDasharray={1}
              className={cx(delay !== null && "asta-timeline-a animate-[asta-timeline-tick_.4s_cubic-bezier(.16,1,.3,1)_both]")}
              style={delay === null ? undefined : { animationDelay: `${delay + 160}ms` }}
            />
          </svg>
        )}
      </span>
    </span>
  );
}

/**
 * A vertical list of events with dots on a connector line. When the list scrolls into view the line draws
 * down, and each dot pops and ticks as the line reaches it. A step that finishes later draws its own piece.
 */
export function Timeline({ items, animate = true, label = "Timeline", className }: TimelineProps) {
  const ref = useRef<HTMLOListElement>(null);
  const n = items.length;

  // Hold the reveal until the list is on screen. Written to a data attribute, so no re-render.
  useEffect(() => {
    const el = ref.current;
    if (!el || !animate) return;
    let settle = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.inview = "true";
        io.disconnect();
        // Once the reveal is over, a step that changes plays at once.
        settle = window.setTimeout(() => (el.dataset.settled = ""), n * STEP + 600);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(settle);
    };
  }, [animate, n]);

  return (
    <ol ref={ref} aria-label={label} data-inview={animate ? "false" : "true"} className={cx("asta-timeline flex flex-col", className)}>
      <style href="asta-timeline" precedence="asta">{KEYFRAMES}</style>
      {items.map((item, i) => {
        const state = item.state ?? "done";
        const last = i === items.length - 1;
        const next = items[i + 1]?.state ?? "done";
        // The line under a dot is "travelled" once the next step has started.
        const travelled = state === "done" && next !== "pending";
        return (
          <li
            key={i}
            aria-current={state === "active" ? "step" : undefined}
            className="relative flex gap-3.5"
          >
            <div className="relative flex w-5 shrink-0 flex-col items-center">
              <Dot state={state} delay={animate ? i * STEP : null} />
              {!last && (
                <span aria-hidden className="relative my-1 w-[1.5px] flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]">
                  {(travelled || state === "active") && (
                    <span
                      key={state}
                      className={cx(
                        "absolute inset-0 origin-top",
                        // Under the current step the line has only started: it fades into the grey.
                        travelled ? "bg-brand" : "bg-[linear-gradient(var(--color-brand),transparent_70%)]",
                        animate && "asta-timeline-a animate-[asta-timeline-line_.45s_cubic-bezier(.45,0,.55,1)_both]",
                      )}
                      style={animate ? { animationDelay: `${i * STEP + 60}ms` } : undefined}
                    />
                  )}
                </span>
              )}
            </div>
            <div
              className={cx("min-w-0 flex-1", !last && "pb-6", animate && "asta-timeline-a animate-[asta-timeline-in_.6s_cubic-bezier(.16,1,.3,1)_both]")}
              style={animate ? { animationDelay: `${i * STEP}ms` } : undefined}
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className={cx("text-[14px] font-medium leading-5 tracking-[-0.01em]", state === "pending" ? "text-mute" : "text-ink")}>
                  {item.title}
                  <span className="sr-only">{state === "active" ? ", in progress" : state === "pending" ? ", not started" : ", done"}</span>
                </p>
                {item.time && <span className={cx("shrink-0 text-[12px] tabular-nums", state === "active" ? "text-brand" : "text-mute")}>{item.time}</span>}
              </div>
              {item.description && <div className="mt-0.5 text-[13px] leading-relaxed text-mute">{item.description}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default Timeline;
