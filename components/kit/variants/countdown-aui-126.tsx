"use client";

import { useEffect, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui126-in { from { opacity: 0; transform: translateY(3px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui126 * { animation: none !important; transition: none !important } }`;

export interface ResendCountdownProps {
  /** Seconds to wait before the first resend. */
  seconds?: number;
  /** Each resend waits this much longer than the last, e.g. 30s, 60s, 120s. Default 2. */
  backoff?: number;
  /** Resends allowed before it locks. */
  maxResends?: number;
  /** Sends the code again. Return a promise to show "Sending…"; reject to show an error. */
  onResend?: () => void | Promise<void>;
  /** Where the code went, e.g. "+62 812-3456-7890". */
  destination?: string;
  /** What to do once resends run out, e.g. a support link. */
  lockedHint?: string;
  className?: string;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * aui-126 · The "Resend code" control under a one-time code field. A ring drains while it waits, each resend
 * waits longer than the last, and it locks after a few tries. Time is measured from a deadline, so a
 * hidden tab never stretches the wait.
 */
export function ResendCountdown({
  seconds = 30,
  backoff = 2,
  maxResends = 3,
  onResend,
  destination = "+62 812-3456-7890",
  lockedHint = "Too many tries. Wait a few minutes or contact support.",
  className,
}: ResendCountdownProps) {
  const root = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(0);
  const [wait, setWait] = useState(seconds);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [left, setLeft] = useState(seconds);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [announce, setAnnounce] = useState("");

  // The first wait starts when the effect runs (after mount), so the server and client renders agree.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const end = deadline ?? Date.now() + seconds * 1000;
    let id = 0;
    let visible = true;
    const tick = () => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        window.clearInterval(id);
        id = 0;
        setAnnounce("You can resend the code now.");
      }
      return s;
    };
    const sync = () => {
      const on = visible && !document.hidden;
      if (on && !id && tick() > 0) id = window.setInterval(tick, 250);
      if (!on && id) {
        window.clearInterval(id);
        id = 0;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      window.clearInterval(id);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [deadline, seconds]);

  const locked = sent >= maxResends && left === 0;
  const waiting = left > 0;
  const share = wait ? left / wait : 0;

  const resend = async () => {
    if (waiting || busy || locked) return;
    setBusy(true);
    setError("");
    setAnnounce("");
    try {
      await onResend?.();
      const next = sent + 1;
      setSent(next);
      if (next < maxResends) {
        const w = Math.round(seconds * Math.pow(backoff, next));
        setWait(w);
        setLeft(w);
        setDeadline(Date.now() + w * 1000);
        setAnnounce(`New code sent to ${destination}.`);
      } else {
        setLeft(0);
        setAnnounce("New code sent. This was the last resend.");
      }
    } catch {
      setError("The code didn’t send. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const R = 7;
  const C = 2 * Math.PI * R;

  return (
    <div ref={root} className={cx("aui126 flex flex-col items-start gap-1.5", className)}>
      <style href="asta-aui126" precedence="asta">{CSS}</style>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
        <span className="text-mute">{sent >= maxResends ? "Last code sent." : "Didn’t get it?"}</span>
        {!(sent >= maxResends) && (
          <button
            type="button"
            onClick={resend}
            aria-disabled={waiting || busy || undefined}
            className={cx(
              "inline-flex h-8 items-center gap-2 rounded-[7px] px-2 -mx-0.5 font-medium tracking-[-0.01em] outline-none transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
              waiting || busy ? "cursor-default text-ink-2" : "text-brand hover:bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] active:scale-[0.97]",
            )}
          >
            {waiting && !busy && (
              <svg viewBox="0 0 18 18" className="h-[18px] w-[18px] -rotate-90" aria-hidden>
                <circle cx="9" cy="9" r={R} fill="none" strokeWidth="2" style={{ stroke: "color-mix(in srgb, var(--color-ink) 9%, transparent)" }} />
                <circle
                  cx="9"
                  cy="9"
                  r={R}
                  fill="none"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={C * (1 - share)}
                  className="stroke-brand transition-[stroke-dashoffset] duration-300 ease-linear"
                />
              </svg>
            )}
            {busy && (
              <svg viewBox="0 0 18 18" className="h-[18px] w-[18px] animate-spin motion-reduce:animate-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M9 2a7 7 0 1 1-7 7" />
              </svg>
            )}
            {busy ? (
              "Sending…"
            ) : waiting ? (
              <span className="tabular-nums">
                Resend in {clock(left)}
              </span>
            ) : (
              <span key={sent} style={{ animation: `aui126-in .35s ${EASE} both` }}>
                Resend code
              </span>
            )}
          </button>
        )}
      </div>
      {locked && <p className="text-pretty text-[12.5px] text-mute">{lockedHint}</p>}
      {error && (
        <p role="alert" className="text-[12.5px] font-medium text-ink">
          <span aria-hidden>! </span>
          {error}
        </p>
      )}
      {!locked && sent > 0 && sent < maxResends && (
        <p className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {maxResends - sent} {maxResends - sent === 1 ? "resend" : "resends"} left
        </p>
      )}
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}

export default ResendCountdown;
