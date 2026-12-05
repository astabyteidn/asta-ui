"use client";

import { useEffect, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui182-in { from { opacity: 0; transform: translateY(-6px) } }
@keyframes aui182-chip { from { opacity: 0; transform: scale(.94) } }
@keyframes aui182-spin { to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: reduce) { .aui182, .aui182 * { animation-duration: 0s !important; transition-duration: 0s !important } .aui182 [data-spin] { animation: none !important } }`;

export interface TrialBarProps {
  /** Whole days left. 0 or less shows the ended state. */
  daysLeft: number;
  /** Length of the trial, for the day meter. */
  totalDays?: number;
  plan?: string;
  /** Return a promise to show a pending button, e.g. while checkout opens. */
  onUpgrade?: () => Promise<void> | void;
  /** "Remind me tomorrow". The bar folds into a small chip you can open again. */
  onSnooze?: () => void;
  /** At this many days or fewer the bar turns dark and the copy gets direct. */
  urgentAt?: number;
  className?: string;
}

const Icon = ({ d, className = "h-3.5 w-3.5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CLOCK = "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 7.5V12l3 2";
const LOCK = "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3";

/**
 * A trial reminder for the top of an app. A row of day ticks shows how much is used. Below `urgentAt` days the bar
 * turns dark and says what happens next. "Remind me tomorrow" folds it into a small chip, which opens it again.
 * When the trial has ended the bar says what's locked and can't be snoozed.
 */
export function TrialBar({ daysLeft, totalDays = 14, plan = "Pro", onUpgrade, onSnooze, urgentAt = 3, className }: TrialBarProps) {
  const [folded, setFolded] = useState(false);
  const [pending, setPending] = useState(false);
  const alive = useRef(true);
  const chip = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (folded ? chip.current : bar.current)?.focus({ preventScroll: true });
  }, [folded]);

  const ended = daysLeft <= 0;
  const urgent = !ended && daysLeft <= urgentAt;
  const dark = ended || urgent;
  const left = Math.max(0, Math.min(totalDays, daysLeft));
  const used = totalDays - left;

  const upgrade = async () => {
    if (!onUpgrade) return;
    setPending(true);
    try {
      await onUpgrade();
    } finally {
      if (alive.current) setPending(false);
    }
  };
  const fold = (v: boolean) => {
    moveFocus.current = true;
    setFolded(v);
    if (v) onSnooze?.();
  };

  const days = `${left} ${left === 1 ? "day" : "days"}`;

  if (folded && !ended)
    return (
      <div className={cx("aui182 flex w-full justify-end px-4 py-2", className)}>
        <style href="asta-announcement-bar-aui-182" precedence="asta">{CSS}</style>
        <button
          ref={chip}
          type="button"
          onClick={() => fold(false)}
          aria-label={`${plan} trial, ${days} left. Show details`}
          className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-paper-2 px-2.5 text-[12.5px] font-medium text-ink outline-none transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))] focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.97]"
          style={{ animation: "aui182-chip .3s cubic-bezier(.16,1,.3,1) both" }}
        >
          <Icon d={CLOCK} />
          Trial: {days}
        </button>
      </div>
    );

  const title = ended ? `Your ${plan} trial has ended.` : urgent ? `${days} left in your ${plan} trial.` : `You're on the ${plan} trial, ${days} left.`;
  const body = ended
    ? "Projects are read-only until you pick a plan. Nothing has been deleted."
    : urgent
      ? `After that, projects turn read-only. Pick a plan to keep editing.`
      : "Every feature is open. Add a card whenever you're ready.";

  return (
    <div
      ref={bar}
      tabIndex={-1}
      role="region"
      aria-label="Trial"
      className={cx("aui182 w-full outline-none", dark ? "bg-ink text-paper" : "bg-paper-2 text-ink", className)}
      style={{ animation: "aui182-in .4s cubic-bezier(.16,1,.3,1) both" }}
    >
      <style href="asta-announcement-bar-aui-182" precedence="asta">{CSS}</style>
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-5 gap-y-2.5 px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 flex-[1_1_300px] items-start gap-3 sm:items-center">
          <span className={cx("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-[6px] sm:mt-0", dark ? "bg-paper/10" : "bg-paper")}>
            <Icon d={ended ? LOCK : CLOCK} />
          </span>
          <p className="min-w-0 text-[13px] leading-snug">
            <span className="font-medium">{title}</span> <span className={dark ? "opacity-80" : "text-ink-2"}>{body}</span>
          </p>
        </div>

        {!ended && (
          <div className="flex shrink-0 items-center gap-2" aria-label={`${used} of ${totalDays} trial days used`} role="img">
            <span className="flex gap-[3px]" aria-hidden>
              {Array.from({ length: totalDays }, (_, i) => (
                <span
                  key={i}
                  className={cx(
                    "h-3.5 w-[5px] rounded-[2px]",
                    i < used ? (dark ? "bg-paper/25" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,transparent)]") : dark ? "bg-paper" : "bg-brand",
                  )}
                />
              ))}
            </span>
            <span className={cx("text-[12px] tabular-nums", dark ? "opacity-80" : "text-mute")}>{days} left</span>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-1.5 max-sm:w-full">
          {!ended && onSnooze !== undefined && (
            <button
              type="button"
              onClick={() => fold(true)}
              className={cx(
                "h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium outline-none transition-[background-color] duration-150 focus-visible:ring-2 max-sm:flex-1",
                dark ? "hover:bg-paper/10 focus-visible:ring-paper/60" : "text-ink-2 hover:bg-paper hover:text-ink focus-visible:ring-brand/50",
              )}
            >
              Remind me tomorrow
            </button>
          )}
          <button
            type="button"
            onClick={upgrade}
            disabled={pending}
            aria-busy={pending || undefined}
            className={cx(
              "inline-flex h-8 items-center justify-center gap-1.5 rounded-[7px] px-3 text-[12.5px] font-medium outline-none transition-[background-color,transform,opacity] duration-150 focus-visible:ring-2 active:scale-[0.97] disabled:opacity-70 max-sm:flex-1",
              dark ? "bg-paper text-ink hover:bg-paper-2 focus-visible:ring-paper/60" : "bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))] focus-visible:ring-brand/50",
            )}
          >
            {pending && (
              <svg data-spin viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden style={{ animation: "aui182-spin .8s linear infinite" }}>
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" />
                <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
            {pending ? "Opening checkout" : ended ? "Pick a plan" : "Choose a plan"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default TrialBar;
