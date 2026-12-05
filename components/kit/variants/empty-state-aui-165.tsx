"use client";

import { useId, type CSSProperties, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui165-rise { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes aui165-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui165 * { animation: none !important; transition: none !important } }`;
const rise = (i: number): CSSProperties => ({ animation: `aui165-rise .55s ${EASE} ${60 + i * 60}ms both` });

export interface StarterTask {
  id: string;
  title: string;
  description: string;
  /** Verb + object, e.g. "Import contacts". */
  actionLabel: string;
  done?: boolean;
  /** An SVG path on a 16 × 16 grid, or your own node. */
  icon?: string | ReactNode;
}

export interface StarterEmptyStateProps {
  title?: ReactNode;
  description?: ReactNode;
  tasks?: StarterTask[];
  /** Called with the task id when its button is pressed. */
  onAction?: (id: string) => void;
  /** A quieter way in, e.g. "Use sample data". */
  secondary?: { label: string; onClick: () => void };
  /** Shown once every task is done. */
  onFinish?: () => void;
  className?: string;
}

const SAMPLE: StarterTask[] = [
  { id: "import", title: "Bring in your contacts", description: "Upload a CSV or connect a CRM. Duplicates merge on email.", actionLabel: "Import contacts", icon: "M8 2.5v7M5 6.5l3 3 3-3M3 11v2.5h10V11" },
  { id: "invite", title: "Invite your team", description: "Teammates see the same pipeline and can be assigned deals.", actionLabel: "Invite people", icon: "M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5c.5-2.5 2.3-3.8 4.5-3.8s4 1.3 4.5 3.8M12 5.5v4M10 7.5h4" },
  { id: "connect", title: "Connect your inbox", description: "Replies land on the right contact without copy and paste.", actionLabel: "Connect inbox", icon: "M2 4h12v8.5H2zM2 4.5 8 9l6-4.5" },
];

const Check = () => (
  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m4 8.5 2.5 2.5 5.5-6" />
  </svg>
);

/**
 * aui-165 · A first-run empty state for a fresh workspace. Instead of one button it lays out the few steps that
 * fill the page, each with its own action, ticks them off as they're done and counts what's left.
 */
export function StarterEmptyState({
  title = "Your pipeline is empty",
  description = "Three steps and this page fills up with real deals. Do them in any order.",
  tasks = SAMPLE,
  onAction,
  secondary,
  onFinish,
  className,
}: StarterEmptyStateProps) {
  const uid = useId();
  const done = tasks.filter((t) => t.done).length;
  const all = tasks.length > 0 && done === tasks.length;

  return (
    <section className={cx("aui165 w-full", className)} aria-labelledby={`${uid}-t`}>
      <style href="asta-aui165" precedence="asta">{CSS}</style>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-[46ch]">
          <p className="text-[12.5px] font-medium tabular-nums text-mute" style={rise(0)}>
            {all ? "All set" : `${done} of ${tasks.length} done`}
          </p>
          <h3 id={`${uid}-t`} className="mt-1 text-[19px] font-medium tracking-[-0.02em] text-ink sm:text-[21px]" style={rise(1)}>
            {all ? "You’re set up" : title}
          </h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-mute" style={rise(2)}>
            {all ? "Everything is in place. Your first deals will show up here as they come in." : description}
          </p>
        </div>
        {all && onFinish ? (
          <button
            type="button"
            onClick={onFinish}
            className="h-9 rounded-[8px] bg-brand px-3.5 text-[13px] font-medium text-on-brand outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            style={{ animation: `aui165-pop .4s ${EASE} both` }}
          >
            Open pipeline
          </button>
        ) : (
          secondary && (
            <button
              type="button"
              onClick={secondary.onClick}
              className="h-9 rounded-[8px] px-3 text-[13px] font-medium text-ink-2 outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
              style={rise(2)}
            >
              {secondary.label}
            </button>
          )
        )}
      </div>

      <div
        role="progressbar"
        aria-label="Setup"
        aria-valuemin={0}
        aria-valuemax={tasks.length}
        aria-valuenow={done}
        aria-valuetext={`${done} of ${tasks.length} steps done`}
        className="mt-5 flex gap-1"
        style={rise(3)}
      >
        {tasks.map((t) => (
          <span key={t.id} className="relative h-1 flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_9%,transparent)]">
            <span className="absolute inset-0 origin-left bg-brand transition-transform duration-500" style={{ transform: t.done ? "none" : "scaleX(0.001)", transitionTimingFunction: EASE }} />
          </span>
        ))}
      </div>

      <ol className="mt-4 grid gap-3 md:grid-cols-3">
        {tasks.map((t, i) => (
          <li
            key={t.id}
            className={cx(
              "flex flex-col rounded-[12px] p-4 transition-[background-color,box-shadow] duration-300",
              t.done ? "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" : "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_8px_20px_-16px_rgb(0_0_0/0.3)]",
            )}
            style={rise(4 + i)}
          >
            <div className="flex items-center justify-between gap-2">
              <span aria-hidden className={cx("grid h-8 w-8 place-items-center rounded-[8px]", t.done ? "bg-paper text-mute" : "bg-brand/10 text-brand")}>
                {typeof t.icon === "string" ? (
                  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d={t.icon} />
                  </svg>
                ) : (
                  (t.icon ?? <span className="text-[12px] font-medium tabular-nums">{i + 1}</span>)
                )}
              </span>
              {t.done && (
                <span key="done" className="inline-flex items-center gap-1 rounded-[5px] bg-brand px-1.5 text-[11.5px] font-medium leading-5 text-on-brand" style={{ animation: `aui165-pop .35s ${EASE} both` }}>
                  <Check />
                  Done
                </span>
              )}
            </div>
            <p className={cx("mt-3 text-[14px] font-medium tracking-[-0.01em]", t.done ? "text-ink-2" : "text-ink")}>
              <span className="sr-only">Step {i + 1}: </span>
              {t.title}
            </p>
            <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-mute">{t.description}</p>
            {!t.done && (
              <button
                type="button"
                onClick={() => onAction?.(t.id)}
                className="mt-4 h-8 self-start rounded-[7px] bg-ink px-3 text-[12.5px] font-medium text-paper outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                {t.actionLabel}
              </button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default StarterEmptyState;
