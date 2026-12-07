"use client";

import { useEffect, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes asta-bubble-dot { 0%, 60%, 100% { opacity: .25; transform: translateY(0) } 30% { opacity: 1; transform: translateY(-2px) } }
@keyframes asta-bubble-in { from { opacity: 0; transform: translateY(6px) scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-bubble * { animation: none !important; transition: none !important } .asta-bubble [data-dot] { opacity: .6 } }
`;

export interface ThinkingBubbleProps {
  /** Status lines that take turns while the model works, e.g. "Reading 4 files". */
  phrases?: string[];
  /** ms each phrase stays before the next. */
  interval?: number;
  /** `stopped` freezes the bubble and shows `stoppedLabel`. */
  status?: "thinking" | "stopped";
  stoppedLabel?: string;
  /** Who is typing, for the avatar and screen readers. */
  name?: string;
  /** A small mark in the avatar. Defaults to the first letter of `name`. */
  avatar?: React.ReactNode;
  /** Shows a Stop button. */
  onStop?: () => void;
  className?: string;
}

/** Calls `tick` every `ms` while the element is on screen and the tab is visible. */
function useVisibleInterval(el: React.RefObject<HTMLElement | null>, ms: number, on: boolean, tick: () => void) {
  const cb = useRef(tick);
  useEffect(() => {
    cb.current = tick;
  });
  useEffect(() => {
    if (!on) return;
    let seen = true;
    let id: ReturnType<typeof setInterval> | null = null;
    const sync = () => {
      const run = seen && !document.hidden;
      if (run && !id) id = setInterval(() => cb.current(), ms);
      else if (!run && id) {
        clearInterval(id);
        id = null;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    if (el.current) io.observe(el.current);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if (id) clearInterval(id);
    };
  }, [el, ms, on]);
}

/**
 * aui-130 · A chat-sized "assistant is working" bubble. Three dots breathe and a short status line rolls to the
 * next phrase every few seconds, so a long wait still shows progress. A Stop button sits beside it, and it
 * freezes into a quiet "Stopped" line.
 */
export function ThinkingBubble({
  phrases = ["Reading your message", "Looking through the docs", "Drafting a reply"],
  interval = 2400,
  status = "thinking",
  stoppedLabel = "Stopped. Nothing was sent.",
  name = "Astabyte AI",
  avatar,
  onStop,
  className,
}: ThinkingBubbleProps) {
  const root = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const thinking = status === "thinking";
  const many = phrases.length > 1;
  useVisibleInterval(root, interval, thinking && many, () => setI((n) => (n + 1) % phrases.length));
  const phrase = phrases.length ? phrases[i % phrases.length] : "Thinking";

  return (
    <div ref={root} className={cx("asta-bubble flex items-end gap-2.5 animate-[asta-bubble-in_.35s_cubic-bezier(.16,1,.3,1)]", className)}>
      <style href="asta-thinking-bubble" precedence="asta">
        {CSS}
      </style>
      <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.16),transparent)] text-[11px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        {avatar ?? name.charAt(0)}
      </span>
      <div className="flex min-w-0 flex-col items-start gap-1.5">
        <div
          role="status"
          aria-label={thinking ? `${name} is working: ${phrase}` : `${name}: ${stoppedLabel}`}
          className={cx(
            "flex min-w-0 max-w-full items-center gap-2.5 rounded-[14px] rounded-bl-[5px] py-2.5 pl-3.5 pr-2",
            thinking ? "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" : "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]",
          )}
        >
          {thinking ? (
            <>
              <span aria-hidden className="flex shrink-0 items-center gap-[3px]">
                {[0, 1, 2].map((d) => (
                  <span key={d} data-dot className="h-1.5 w-1.5 rounded-full bg-ink animate-[asta-bubble-dot_1.2s_ease-in-out_infinite]" style={{ animationDelay: `${d * 160}ms` }} />
                ))}
              </span>
              {/* The phrase rolls: the old one lifts away, the new one rises in. Keyed so React swaps it. */}
              <span aria-hidden className="relative block h-[18px] min-w-0 overflow-hidden">
                <span key={i} className="block truncate text-[13px] leading-[18px] text-ink-2 animate-[asta-bubble-in_.4s_cubic-bezier(.16,1,.3,1)]">
                  {phrase}
                </span>
              </span>
              {onStop ? (
                <button
                  type="button"
                  onClick={onStop}
                  aria-label="Stop generating"
                  className="ml-1 flex h-7 shrink-0 items-center gap-1.5 rounded-[7px] bg-paper px-2 text-[12px] font-medium tracking-[-0.01em] text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] outline-none transition-[transform,background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  <span aria-hidden className="h-2 w-2 rounded-[2px] bg-ink" />
                  Stop
                </button>
              ) : (
                <span className="w-1.5" />
              )}
            </>
          ) : (
            <span className="flex items-center gap-2 pr-1.5 text-[13px] text-ink-2">
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <rect x="4" y="4" width="8" height="8" rx="1.5" />
              </svg>
              {stoppedLabel}
            </span>
          )}
        </div>
        <span className="pl-1 text-[11.5px] tabular-nums text-mute transition-opacity duration-300" style={{ transitionTimingFunction: EASE }}>
          {name}
          {thinking && many && ` · step ${(i % phrases.length) + 1} of ${phrases.length}`}
        </span>
      </div>
    </div>
  );
}

export default ThinkingBubble;
