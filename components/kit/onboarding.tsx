"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "ease-[cubic-bezier(.16,1,.3,1)]";
const CURVE = "cubic-bezier(.16,1,.3,1)";

export interface OnboardingStep {
  id: string;
  title: string;
  description: ReactNode;
  /** Label of the button that completes the step. */
  action?: string;
  /** Rough time, e.g. "2 min". */
  duration?: string;
}
export interface OnboardingProps {
  title?: string;
  subtitle?: string;
  steps: OnboardingStep[];
  defaultCompleted?: string[];
  /** Runs when a step's button is pressed. Return a promise and the button shows progress until it resolves. */
  onStep?: (id: string) => void | Promise<void>;
  /** The done state's button. Leave it out to hide the button. */
  onFinish?: () => void;
  finishLabel?: string;
  className?: string;
}

// Overshoots a little and settles, for the small pops.
const SPRING = "linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938,1.077 20.4%,1.121 22.5%,1.149 25.5%,1.163,1.154 34.6%,1.017 52.2%,.993 62.5%,.998 85%,1)";

/** A tick that draws itself when `on`. */
const Check = ({ on = true, className = "" }: { on?: boolean; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m4.5 12.5 5 5L19.5 7" pathLength={1} strokeDasharray={1} strokeDashoffset={on ? 0 : 1} style={{ transition: `stroke-dashoffset .45s ${CURVE} ${on ? ".12s" : "0s"}` }} />
  </svg>
);

function Mark({ done, current }: { done: boolean; current: boolean }) {
  return (
    <span className="relative flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden>
      <span
        className={cx(
          "absolute inset-0 rounded-full transition-[opacity,box-shadow] duration-300",
          done ? "opacity-0" : "opacity-100",
          current
            ? "shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
            : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]",
        )}
      />
      <span
        className={cx("absolute inset-0 flex items-center justify-center rounded-full bg-brand text-on-brand", done ? "scale-100 opacity-100" : "scale-50 opacity-0")}
        style={{ transition: `transform .6s ${SPRING}, opacity .15s` }}
      >
        <Check on={done} className="h-3 w-3" />
      </span>
    </span>
  );
}

const R = 17;
const ROUND = 2 * Math.PI * R;

/**
 * A setup checklist. One step is open at a time. Completing it draws the tick, runs a line down to the next
 * step, fills the ring and opens the next step that is still to do. When everything is done the card turns into a short done state.
 */
export function Onboarding({ title = "Get set up", subtitle, steps, defaultCompleted = [], onStep, onFinish, finishLabel = "Go to dashboard", className }: OnboardingProps) {
  const [done, setDone] = useState<string[]>(defaultCompleted);
  // Latest done list, so completions that resolve together don't overwrite each other.
  const doneRef = useRef(done);
  const firstOpen = steps.find((s) => !defaultCompleted.includes(s.id))?.id ?? null;
  const [open, setOpen] = useState<string | null>(firstOpen);
  const [busy, setBusy] = useState<string | null>(null);
  const [review, setReview] = useState(false);
  const [last, setLast] = useState(false);
  const uid = useId();

  const total = steps.length;
  const count = steps.filter((s) => done.includes(s.id)).length;
  const finished = count === total && !review && !last;

  const complete = async (id: string) => {
    try {
      const r = onStep?.(id);
      if (r instanceof Promise) {
        setBusy(id);
        await r;
      }
    } catch (err) {
      // A failed step stays open and to do. The caller owns the error message.
      console.error(err);
      return;
    } finally {
      setBusy((b) => (b === id ? null : b));
    }
    const next = doneRef.current.includes(id) ? doneRef.current : [...doneRef.current, id];
    doneRef.current = next;
    // On the last step the ring gets to close before the card changes.
    if (steps.every((s) => next.includes(s.id))) {
      setLast(true);
      setTimeout(() => setLast(false), 900);
    }
    setDone((d) => (d.includes(id) ? d : [...d, id]));
    // Open the next step still to do, looking forward first, then from the top.
    const i = steps.findIndex((s) => s.id === id);
    const after = [...steps.slice(i + 1), ...steps.slice(0, i)].find((s) => !next.includes(s.id));
    setOpen(after?.id ?? null);
  };

  return (
    <div
      className={cx(
        "kit-ob relative w-full max-w-[440px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_18px_40px_-18px_rgb(0_0_0/0.26)]",
        className,
      )}
    >
      <style href="asta-onboarding" precedence="asta">{`
        @keyframes kit-ob-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes kit-ob-pop { from { opacity: 0; transform: scale(.5); } }
        @keyframes kit-ob-draw { from { stroke-dashoffset: 1; } }
        .kit-ob-drawn path { animation: kit-ob-draw .5s .3s ${CURVE} both; }
        @media (prefers-reduced-motion: reduce) { .kit-ob, .kit-ob * { animation: none !important; transition-duration: 0s !important; } }
      `}</style>

      {finished ? (
        <div className="flex flex-col items-center px-8 py-12 text-center" style={{ animation: `kit-ob-in .5s ${CURVE} both` }}>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-on-brand" style={{ animation: `kit-ob-pop .7s ${SPRING} .1s both` }}>
            <Check className="kit-ob-drawn h-6 w-6" />
          </span>
          <h3 className="mt-5 text-[18px] font-medium tracking-[-0.02em] text-ink">You are all set</h3>
          <p className="mt-1.5 max-w-[30ch] text-[13.5px] leading-relaxed text-mute">Every step is done. You can come back to this list from Settings.</p>
          <div className="mt-6 flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setReview(true)}>
              Review steps
            </Button>
            {onFinish && (
              <Button variant="accent" size="sm" onClick={onFinish}>
                {finishLabel}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4 px-5 pb-4 pt-5">
            <div className="min-w-0">
              <h3 className="text-[16px] font-medium tracking-[-0.015em] text-ink">{title}</h3>
              {subtitle && <p className="mt-0.5 text-[13.5px] text-mute">{subtitle}</p>}
            </div>
            <div role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count} aria-valuetext={`${count} of ${total} done`} className="relative grid h-10 w-10 shrink-0 place-items-center">
              <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="3" strokeLinecap="round" aria-hidden>
                <circle cx="20" cy="20" r={R} stroke="color-mix(in srgb, var(--color-ink) 9%, transparent)" />
                <circle cx="20" cy="20" r={R} stroke="var(--color-brand)" strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - count / total)} opacity={count ? 1 : 0} style={{ transition: `stroke-dashoffset .8s ${CURVE}` }} />
              </svg>
              <span className="text-[12px] font-medium tabular-nums text-ink">
                {count}
                <span className="text-mute">/{total}</span>
              </span>
            </div>
          </div>

          <ol className="px-2 pb-2">
            {steps.map((s, i) => {
              const isDone = done.includes(s.id);
              const isOpen = open === s.id;
              const panel = `${uid}-${s.id}`;
              return (
                <li key={s.id} className={cx("relative rounded-[10px] transition-colors duration-300", isOpen && "bg-paper-2")}>
                  {i < total - 1 && (
                    <span aria-hidden className="absolute -bottom-2 left-[21.25px] top-[38px] w-[1.5px] bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
                      <span className={cx("block h-full origin-top bg-brand transition-transform duration-700", EASE, isDone ? "scale-y-100" : "scale-y-0")} />
                    </span>
                  )}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? null : s.id)}
                    className="relative flex w-full items-center gap-3 rounded-[10px] px-3 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  >
                    <Mark done={isDone} current={isOpen} />
                    <span className={cx("flex-1 text-[14px] transition-colors duration-300", isOpen ? "font-medium text-ink" : isDone ? "text-mute" : "text-ink-2")}>
                      {s.title}
                      {isDone && <span className="sr-only"> (done)</span>}
                    </span>
                    {s.duration && !isDone && <span className="text-[12px] tabular-nums text-mute">{s.duration}</span>}
                    <svg
                      viewBox="0 0 24 24"
                      className={cx("h-3.5 w-3.5 shrink-0 text-mute transition-transform duration-300", EASE, isOpen && "rotate-180")}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round" strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  <div id={panel} role="region" aria-label={s.title} className={cx("grid transition-[grid-template-rows] duration-500", EASE, isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <div className="overflow-hidden" inert={!isOpen}>
                      <div className={cx("pb-4 pl-11 pr-4 transition-[opacity,transform] duration-500", EASE, isOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0")}>
                        <div className="text-[13.5px] leading-relaxed text-mute">{s.description}</div>
                        <div className="mt-3.5 flex items-center gap-2">
                          {isDone ? (
                            <span className="flex items-center gap-1.5 text-[12.5px] text-mute">
                              <Check className="h-3.5 w-3.5 text-brand" />
                              Done
                            </span>
                          ) : (
                            <Button variant="accent" size="sm" loading={busy === s.id} onClick={() => complete(s.id)}>
                              {s.action ?? "Mark as done"}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}

export default Onboarding;
