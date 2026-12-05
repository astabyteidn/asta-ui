"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui212-next { from { opacity: 0; transform: translateX(16px) } to { opacity: 1; transform: none } }
@keyframes aui212-back { from { opacity: 0; transform: translateX(-16px) } to { opacity: 1; transform: none } }
@keyframes aui212-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
.aui212-next { animation: aui212-next .45s ${EASE} both }
.aui212-back { animation: aui212-back .45s ${EASE} both }
.aui212-pop { animation: aui212-pop .3s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui212-next, .aui212-back, .aui212-pop { animation: none } .aui212 * { transition: none !important } }
`;

export interface SurveyOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
}

export interface SurveyQuestion {
  id: string;
  title: string;
  hint?: string;
  options: SurveyOption[];
  /** Allow more than one answer. */
  multiple?: boolean;
  /** Show a Skip button for this question. */
  optional?: boolean;
}

export type SurveyAnswers = Record<string, string[]>;

export interface WelcomeSurveyProps {
  questions: SurveyQuestion[];
  /** Heading above the first question. */
  title?: string;
  /** Called with every answer when the last question is done. */
  onFinish?: (answers: SurveyAnswers) => void;
  /** Lines for the closing screen, built from the answers, e.g. what was set up. */
  summary?: (answers: SurveyAnswers) => string[];
  /** Label on the closing screen's button. */
  doneLabel?: string;
  onDone?: () => void;
  className?: string;
}

function Tick() {
  return (
    <svg viewBox="0 0 16 16" className="aui212-pop h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

/**
 * The questions a new account answers before the first screen: role, team size, goals. One question at a time on
 * big tap targets, number keys pick an option, single answers move on by themselves, and a closing screen says
 * what the answers set up. Skippable where it should be.
 */
export function WelcomeSurvey({ questions, title = "Welcome to Astabyte", onFinish, summary, doneLabel = "Go to my workspace", onDone, className }: WelcomeSurveyProps) {
  const uid = useId();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<"next" | "back">("next");
  const [answers, setAnswers] = useState<SurveyAnswers>({});
  const [done, setDone] = useState(false);
  const advance = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const q = questions[index];

  useEffect(() => () => {
    if (advance.current) clearTimeout(advance.current);
  }, []);
  useEffect(() => {
    if (done) doneHeading.current?.focus({ preventScroll: true });
  }, [done]);
  const picked = answers[q?.id] ?? [];

  const go = (i: number, nextAnswers = answers) => {
    if (advance.current) clearTimeout(advance.current);
    if (i >= questions.length) {
      setDone(true);
      onFinish?.(nextAnswers);
      return;
    }
    setDir(i > index ? "next" : "back");
    setIndex(i);
  };

  const choose = (v: string) => {
    const cur = answers[q.id] ?? [];
    const next = q.multiple ? (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]) : [v];
    const all = { ...answers, [q.id]: next };
    setAnswers(all);
    // A single answer moves on by itself after a beat, so the tick is seen.
    if (!q.multiple) {
      if (advance.current) clearTimeout(advance.current);
      advance.current = setTimeout(() => go(index + 1, all), 320);
    }
  };

  if (done) {
    const lines = summary?.(answers) ?? [];
    return (
      <section aria-labelledby={`${uid}-d`} className={cx("aui212 w-full max-w-[480px] rounded-[16px] bg-paper p-6 text-center", "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_24px_50px_-26px_rgb(0_0_0/0.3)]", className)}>
        <style href="asta-aui212" precedence="asta">
          {CSS}
        </style>
        <span className="aui212-pop mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand text-on-brand">
          <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m3.5 8.5 3 3 6-7" />
          </svg>
        </span>
        <h3 id={`${uid}-d`} className="mt-4 text-[20px] font-medium tracking-[-0.02em] text-ink outline-none" tabIndex={-1} ref={doneHeading}>
          Your workspace is ready
        </h3>
        {lines.length > 0 && (
          <ul className="mx-auto mt-4 max-w-[340px] space-y-2 text-left">
            {lines.map((l, i) => (
              <li key={l} className="aui212-next flex items-start gap-2.5 text-[13.5px] text-ink-2" style={{ animationDelay: `${120 + i * 70}ms` }}>
                <span aria-hidden className="mt-[3px] grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-brand">
                  <Tick />
                </span>
                {l}
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          onClick={onDone}
          className="mt-6 h-10 rounded-[9px] bg-ink px-5 text-[14px] font-medium text-paper outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          {doneLabel}
        </button>
      </section>
    );
  }

  if (!q) return null;

  return (
    <section
      aria-labelledby={`${uid}-q`}
      onKeyDown={(e) => {
        const n = Number(e.key);
        if (n >= 1 && n <= q.options.length && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLInputElement && e.target.type === "text")) {
          e.preventDefault();
          choose(q.options[n - 1].value);
        }
      }}
      className={cx(
        "aui212 w-full max-w-[480px] overflow-hidden rounded-[16px] bg-paper p-5 sm:p-6",
        "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_24px_50px_-26px_rgb(0_0_0/0.3)]",
        className,
      )}
    >
      <style href="asta-aui212" precedence="asta">
        {CSS}
      </style>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-ink">{title}</p>
        <p className="text-[12px] tabular-nums text-mute">
          {index + 1} of {questions.length}
        </p>
      </div>
      <div className="mt-3 flex gap-1" aria-hidden>
        {questions.map((x, i) => (
          <span key={x.id} className="h-1 flex-1 overflow-hidden rounded-full bg-paper-2">
            <span className="block h-full w-full origin-left rounded-full bg-brand transition-transform duration-500" style={{ transform: `scaleX(${i <= index ? 1 : 0.0001})`, transitionTimingFunction: EASE }} />
          </span>
        ))}
      </div>

      <div key={q.id} className={dir === "next" ? "aui212-next" : "aui212-back"}>
        <h3 id={`${uid}-q`} className="mt-5 text-[19px] font-medium leading-tight tracking-[-0.02em] text-ink">
          {q.title}
        </h3>
        <p className="mt-1 text-[13px] text-mute">{q.hint ?? (q.multiple ? "Pick all that apply." : "Pick one. Number keys work too.")}</p>
        <div role={q.multiple ? "group" : "radiogroup"} aria-labelledby={`${uid}-q`} className="mt-4 grid gap-2 sm:grid-cols-2">
          {q.options.map((o, i) => {
            const on = picked.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                role={q.multiple ? "checkbox" : "radio"}
                aria-checked={on}
                onClick={() => choose(o.value)}
                className={cx(
                  "group/opt relative flex min-h-[52px] items-center gap-3 rounded-[11px] p-3 text-left outline-none transition-[box-shadow,background-color,transform] duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand/50",
                  on
                    ? "bg-[color-mix(in_srgb,var(--color-brand)_7%,var(--color-paper))] shadow-[inset_0_0_0_1.5px_var(--color-brand)]"
                    : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:bg-paper-2",
                )}
              >
                {o.icon && <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-[8px] [&_svg]:h-4 [&_svg]:w-4", on ? "bg-brand text-on-brand" : "bg-paper-2 text-ink-2")}>{o.icon}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-medium text-ink">{o.label}</span>
                  {o.description && <span className="block text-[12px] text-mute">{o.description}</span>}
                </span>
                <span
                  aria-hidden
                  className={cx(
                    "grid h-5 w-5 shrink-0 place-items-center text-[10.5px] tabular-nums",
                    q.multiple ? "rounded-[5px]" : "rounded-full",
                    on ? "bg-brand text-on-brand" : "text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]",
                  )}
                >
                  {on ? <Tick /> : i + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="h-9 rounded-[8px] px-3 text-[13.5px] font-medium text-ink-2 outline-none transition-[background-color,color,opacity] hover:bg-paper-2 hover:text-ink disabled:invisible focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          Back
        </button>
        <div className="flex items-center gap-2">
          {q.optional && (
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="h-9 rounded-[8px] px-3 text-[13.5px] font-medium text-mute outline-none transition-[background-color,color] hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Skip
            </button>
          )}
          {(q.multiple || picked.length > 0) && (
            <button
              type="button"
              onClick={() => go(index + 1)}
              disabled={picked.length === 0}
              className="h-9 rounded-[8px] bg-ink px-4 text-[13.5px] font-medium text-paper outline-none transition-[transform,opacity] duration-150 active:scale-[0.97] disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              {index === questions.length - 1 ? "Finish" : "Continue"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default WelcomeSurvey;
