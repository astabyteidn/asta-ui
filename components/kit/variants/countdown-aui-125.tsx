"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui125-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui125 * { animation: none !important; transition: none !important } }`;

type When = Date | number | string;
const toMs = (t: When) => (t instanceof Date ? t.getTime() : typeof t === "string" ? Date.parse(t) : t);

export interface TrialCountdownProps {
  /** When the trial ends. */
  endsAt?: When;
  /** When it started, so the bar can show how much is left. Defaults to 14 days before `endsAt`. */
  startedAt?: When;
  /** The plan on trial, e.g. "Pro". */
  plan?: string;
  /** Under this many hours left the card switches to a live clock. Default 24. */
  urgentHours?: number;
  onUpgrade?: () => void;
  /** Shows a close button. */
  onDismiss?: () => void;
  /** Called once when the trial runs out. */
  onExpire?: () => void;
  /** BCP 47 locale for the end date. */
  locale?: string;
  className?: string;
}

const DAY = 86_400_000;
const HOUR = 3_600_000;
const pad = (n: number) => String(n).padStart(2, "0");
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

/**
 * aui-125 · A trial countdown for an app sidebar or settings page. It reads in days and hours, drains a bar as
 * the trial runs down, then turns into a ticking clock on the last day and a plain notice once it ends.
 */
export function TrialCountdown({
  endsAt,
  startedAt,
  plan = "Pro",
  urgentHours = 24,
  onUpgrade,
  onDismiss,
  onExpire,
  locale = "en-GB",
  className,
}: TrialCountdownProps) {
  const root = useRef<HTMLElement>(null);
  const [now, setNow] = useState<number | null>(null);
  const [fallbackEnd] = useState(() => Date.now() + 5 * DAY + 7 * HOUR);
  const end = endsAt === undefined ? fallbackEnd : toMs(endsAt);
  const start = startedAt === undefined ? end - 14 * DAY : toMs(startedAt);
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  });

  // Ticks once a second on the last day, once a minute before that. Stops offscreen and in hidden tabs.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let id = 0;
    let visible = true;
    let fired = false;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= end && !fired) {
        fired = true;
        expire.current?.();
      }
      return t;
    };
    const stop = () => {
      window.clearInterval(id);
      id = 0;
    };
    const sync = () => {
      stop();
      if (!visible || document.hidden) return;
      const t = tick();
      if (t >= end) return;
      id = window.setInterval(() => {
        const n = tick();
        if (n >= end || (end - n < urgentHours * HOUR) !== (end - t < urgentHours * HOUR)) sync();
      }, end - t < urgentHours * HOUR ? 1000 : 60_000);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [end, urgentHours]);

  const left = now === null ? end - start : Math.max(0, end - now);
  const share = Math.max(0, Math.min(1, left / Math.max(1, end - start)));
  const over = now !== null && left <= 0;
  const urgent = !over && left < urgentHours * HOUR;
  const d = Math.floor(left / DAY);
  const h = Math.floor((left % DAY) / HOUR);
  const m = Math.floor((left % HOUR) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  // Only after mount: the server and the browser may not agree on the time zone.
  const endDate = now === null ? "" : new Date(end).toLocaleString(locale, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <section
      ref={root}
      aria-label={`${plan} trial`}
      className={cx(
        "aui125 relative w-full rounded-[12px] bg-paper p-4 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] transition-opacity duration-500",
        now === null && "opacity-0",
        className,
      )}
    >
      <style href="asta-aui125" precedence="asta">{CSS}</style>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[12px] text-mute">
            <span aria-hidden className={cx("h-1.5 w-1.5 shrink-0 rounded-full", over ? "bg-mute" : "bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]")} />
            {over ? `${plan} trial` : `${plan} trial · ends ${urgent ? "today" : endDate}`}</p>
          {over ? (
            <p key="over" className="mt-1.5 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink" style={{ animation: `aui125-in .4s ${EASE} both` }}>
              Your trial has ended
            </p>
          ) : urgent ? (
            <p key="urgent" role="timer" aria-live="off" className="mt-2 whitespace-nowrap text-[28px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink" style={{ animation: `aui125-in .4s ${EASE} both` }}>
              <span className="sr-only">Time left: </span>
              {pad(h)}:{pad(m)}:{pad(s)}
              <span className="ml-1.5 text-[12px] font-normal tracking-normal text-mute">left</span>
            </p>
          ) : (
            <p key="calm" role="timer" aria-live="off" className="mt-1.5 text-[15px] font-medium tracking-[-0.015em] tabular-nums text-ink">
              {d > 0 ? `${plural(d, "day")} ${plural(h, "hour")}` : `${plural(h, "hour")} ${plural(m, "minute")}`} left
            </p>
          )}
        </div>
        {onDismiss && !urgent && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Hide trial reminder"
            className="-mr-1.5 -mt-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-[7px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="m5 5 14 14" />
              <path d="M19 5 5 19" />
            </svg>
          </button>
        )}
      </div>

      {!over && (
        <div
          role="meter"
          aria-label="Trial time left"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(share * 100)}
          aria-valuetext={`${Math.round(share * 100)}% of the trial left`}
          className="relative mt-3.5 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_4%,transparent)]"
        >
          <span
            className={cx("absolute inset-0 origin-left rounded-full transition-transform duration-1000", urgent ? "bg-ink" : "bg-brand")}
            style={{ transform: `scaleX(${share})`, transitionTimingFunction: EASE }}
          />
        </div>
      )}

      <p className="mt-3 text-pretty text-[12.5px] leading-[1.5] text-mute">
        {over
          ? "Your projects are safe. Pick a plan to keep editing and publishing."
          : urgent
            ? "Upgrade before the clock runs out to keep your team’s seats."
            : "Upgrade any time. Your work and settings carry over."}
      </p>
      {onUpgrade && (
        <Button variant={urgent || over ? "accent" : "solid"} size="sm" onClick={onUpgrade} className="mt-3.5 h-9 w-full">
          {over ? "Choose a plan" : `Upgrade to ${plan}`}
        </Button>
      )}
    </section>
  );
}

export default TrialCountdown;
