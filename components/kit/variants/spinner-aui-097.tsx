"use client";

import { useEffect, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui097-in { from { opacity: 0; transform: translateY(3px) } to { opacity: 1; transform: none } }
@keyframes aui097-spin { to { transform: rotate(360deg) } }
@keyframes aui097-draw { from { stroke-dashoffset: 14 } to { stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: reduce) { .aui097 * { animation-duration: 1ms !important } .aui097 .aui097-spin { animation: aui097-spin 2.4s linear infinite !important } }
`;

export type AutosaveState = "idle" | "saving" | "saved" | "error" | "offline";

export interface AutosaveIndicatorProps {
  /** What the editor is doing right now. */
  state: AutosaveState;
  /** When the last save finished (epoch ms). Turns into "Saved 2 min ago". */
  savedAt?: number;
  /** Shown as a Retry button while `state` is "error". */
  onRetry?: () => void;
  /** Shortest time "Saving…" stays up, so quick saves don’t flicker. Default 600 ms. */
  minSavingMs?: number;
  /** Override "now" for relative times. Without it the label refreshes every 15 s while visible. */
  now?: number;
  className?: string;
}

const since = (t: number, now: number) => {
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 45) return "Saved just now";
  if (s < 3600) return `Saved ${Math.max(1, Math.round(s / 60))} min ago`;
  return `Saved ${Math.round(s / 3600)} h ago`;
};

const path = (d: string, cls?: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cx("size-3.5 shrink-0", cls)}>
    <path d={d} />
  </svg>
);

/**
 * aui-097 · The small save status next to a document title. It shows a spinner while saving (held for a moment
 * so quick saves don’t flicker), a drawn check and "Saved 2 min ago" after, "Couldn’t save" with Retry on a
 * failure, and an offline note that says your changes are safe. Screen readers hear each change once.
 */
export function AutosaveIndicator({ state, savedAt, onRetry, minSavingMs = 600, now: nowProp, className }: AutosaveIndicatorProps) {
  // `shown` lags `state` only when leaving "saving", so the spinner never blinks.
  const [shown, setShown] = useState(state);
  const [prev, setPrev] = useState(state);
  if (state !== prev) {
    setPrev(state);
    if (state === "saving" || shown !== "saving") setShown(state);
  }
  useEffect(() => {
    if (shown !== "saving" || state === "saving") return;
    const t = setTimeout(() => setShown(state), minSavingMs);
    return () => clearTimeout(t);
  }, [shown, state, minSavingMs]);

  // A slow clock for "2 min ago". Pauses while the tab is hidden.
  const [tick, setTick] = useState<number | null>(null);
  useEffect(() => {
    if (nowProp !== undefined) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const update = () => setTick(Date.now());
    const start = () => {
      clearInterval(id);
      if (document.hidden) return;
      update();
      id = setInterval(update, 15_000);
    };
    const first = setTimeout(start, 0);
    document.addEventListener("visibilitychange", start);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      document.removeEventListener("visibilitychange", start);
    };
  }, [nowProp]);
  const now = nowProp ?? tick;

  const savedLabel = savedAt && now ? since(savedAt, now) : "All changes saved";
  const view =
    shown === "saving" ? (
      <>
        <span className="aui097-spin relative size-3.5 shrink-0 animate-[aui097-spin_.9s_linear_infinite]" aria-hidden>
          <span className="absolute inset-0 rounded-full border-[1.6px] border-current opacity-20" />
          <span className="absolute inset-0 rounded-full border-[1.6px] border-transparent border-t-current" />
        </span>
        <span>Saving…</span>
      </>
    ) : shown === "error" ? (
      <>
        <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full bg-ink text-[9px] font-bold leading-none text-paper" aria-hidden>
          !
        </span>
        <span className="text-ink">Couldn’t save</span>
        {onRetry && (
          <button type="button" onClick={onRetry} className="-my-1 ml-0.5 rounded-[6px] px-1.5 py-1 font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
            Retry
          </button>
        )}
      </>
    ) : shown === "offline" ? (
      <>
        {path("M4.5 12.5h7a3 3 0 0 0 .4-6 4.5 4.5 0 0 0-8.5 1A2.5 2.5 0 0 0 4.5 12.5ZM2.5 2.5l11 11")}
        <span>Offline · changes kept on this device</span>
      </>
    ) : shown === "saved" || savedAt ? (
      <>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-3.5 shrink-0 text-brand">
          <path d="m3.5 8.5 3 3 6-6.5" strokeDasharray="14" className="animate-[aui097-draw_.45s_cubic-bezier(.16,1,.3,1)_.05s_both]" />
        </svg>
        <span>{savedLabel}</span>
      </>
    ) : (
      <>
        {path("M8 4.5V8l2 1.5M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z")}
        <span>Not saved yet</span>
      </>
    );

  // Announce the settled state, not every tick of the clock.
  const spoken = shown === "saving" ? "Saving" : shown === "error" ? "Couldn’t save your changes" : shown === "offline" ? "You’re offline. Changes are kept on this device." : shown === "saved" ? "All changes saved" : "";

  return (
    <span className={cx("aui097 inline-flex min-h-6 items-center text-[12.5px] text-mute", className)}>
      <style href="asta-aui097" precedence="asta">{CSS}</style>
      <span key={shown} className="inline-flex items-center gap-1.5 whitespace-nowrap animate-[aui097-in_.3s_cubic-bezier(.16,1,.3,1)_both]">
        {view}
      </span>
      <span className="sr-only" role="status">
        {spoken}
      </span>
    </span>
  );
}

export default AutosaveIndicator;
