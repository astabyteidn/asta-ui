"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui106-sweep { from { transform: translateX(-100%) } to { transform: translateX(100%) } }
@keyframes aui106-breathe { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) {
  .aui106 .aui106-run { animation: aui106-breathe 1.8s ease-in-out infinite !important; transform: none !important }
  .aui106 * { transition: none !important }
}`;

export type PipelineStepStatus = "waiting" | "running" | "done" | "failed" | "skipped";

export interface PipelineStep {
  id: string;
  label: string;
  status: PipelineStepStatus;
  /** How long it took or has been running, e.g. "42s". */
  duration?: string;
}

export interface PipelineProgressProps {
  steps?: PipelineStep[];
  /** What is running, e.g. "Deploy to production". */
  title?: string;
  /** A line under the title, e.g. the commit or branch. */
  meta?: ReactNode;
  /** Total time so far, e.g. "1m 12s". */
  elapsed?: string;
  /** Shown as "Cancel run" while a step is running. */
  onCancel?: () => void;
  /** Shown as "Retry from failed step" once a step fails. */
  onRetry?: () => void;
  className?: string;
}

const SAMPLE: PipelineStep[] = [
  { id: "install", label: "Install", status: "done", duration: "18s" },
  { id: "test", label: "Test", status: "done", duration: "1m 04s" },
  { id: "build", label: "Build image", status: "running", duration: "32s" },
  { id: "push", label: "Push", status: "waiting" },
  { id: "release", label: "Release", status: "waiting" },
];

const WORD: Record<PipelineStepStatus, string> = { waiting: "Waiting", running: "Running", done: "Done", failed: "Failed", skipped: "Skipped" };

const ICON: Record<PipelineStepStatus, string> = {
  waiting: "M8 4.5V8l2 1.5",
  running: "M8 2.5a5.5 5.5 0 1 1-5.5 5.5",
  done: "m4.5 8.5 2.5 2.5 4.5-5",
  failed: "M8 5v3.5M8 11h.01",
  skipped: "M5 8h6",
};

function StepIcon({ status }: { status: PipelineStepStatus }) {
  return (
    <span
      aria-hidden
      className={cx(
        "grid h-4 w-4 shrink-0 place-items-center rounded-full",
        status === "done" && "bg-brand text-on-brand",
        status === "failed" && "bg-ink text-paper",
        status === "running" && "text-brand",
        (status === "waiting" || status === "skipped") && "text-mute shadow-[inset_0_0_0_1.25px_currentColor]",
      )}
    >
      <svg viewBox="0 0 16 16" className={cx("h-3 w-3", status === "running" && "h-4 w-4 animate-spin motion-reduce:animate-none")} fill="none" stroke="currentColor" strokeWidth={status === "running" ? 1.8 : 2} strokeLinecap="round" strokeLinejoin="round">
        <path d={ICON[status]} />
      </svg>
    </span>
  );
}

/**
 * aui-106 · A multi-step job as one segmented bar: install, test, build, push, release. Done steps fill blue,
 * the running one sweeps, a failed one turns solid with a hatch. Each segment names its step, status and time.
 */
export function PipelineProgress({ steps = SAMPLE, title = "Deploy to production", meta, elapsed, onCancel, onRetry, className }: PipelineProgressProps) {
  const done = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
  const failed = steps.find((s) => s.status === "failed");
  const running = steps.find((s) => s.status === "running");
  const state = failed ? "failed" : running ? "running" : done === steps.length ? "done" : "waiting";
  const current = failed ?? running ?? steps.find((s) => s.status === "waiting");
  const idx = current ? steps.indexOf(current) : steps.length - 1;
  const headline = { failed: "Failed", running: "In progress", done: "Finished", waiting: "Queued" }[state];
  const valueText =
    state === "done" ? `All ${steps.length} steps done` : current ? `Step ${idx + 1} of ${steps.length}: ${current.label}, ${WORD[current.status].toLowerCase()}` : "";

  return (
    <section
      aria-label={title}
      className={cx(
        "aui106 w-full rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6",
        className,
      )}
    >
      <style href="asta-aui106" precedence="asta">{CSS}</style>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">{title}</h3>
            <span
              className={cx(
                "inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium leading-4",
                state === "failed"
                  ? "bg-ink text-paper"
                  : state === "done" || state === "running"
                    ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand"
                    : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
              )}
            >
              {state === "running" && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />}
              {headline}
            </span>
          </div>
          {meta && <p className="mt-1 truncate text-[13px] text-mute">{meta}</p>}
        </div>
        <div className="flex items-center gap-2">
          {elapsed && (
            <span className="text-[12.5px] tabular-nums text-mute">
              <span className="sr-only">Elapsed </span>
              {elapsed}
            </span>
          )}
          {state === "running" && onCancel && (
            <Button size="sm" variant="outline" onClick={onCancel}>
              Cancel run
            </Button>
          )}
          {state === "failed" && onRetry && (
            <Button size="sm" variant="solid" onClick={onRetry}>
              Retry from failed step
            </Button>
          )}
        </div>
      </div>

      <div
        role="progressbar"
        aria-label={`${title} progress`}
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={done}
        aria-valuetext={valueText}
        className="mt-5 flex gap-1"
      >
        {steps.map((s) => (
          <span key={s.id} className="relative h-2 flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
            <span
              className={cx(
                "absolute inset-0 origin-left transition-[transform,opacity] duration-500",
                s.status === "done" && "bg-brand",
                s.status === "skipped" && "bg-[color-mix(in_srgb,var(--color-ink)_22%,transparent)]",
                s.status === "failed" && "bg-ink bg-[repeating-linear-gradient(135deg,transparent_0_3px,rgb(255_255_255/0.28)_3px_5px)]",
                (s.status === "waiting" || s.status === "running") && "bg-brand",
              )}
              style={{
                transform: s.status === "waiting" || s.status === "running" ? "scaleX(0.001)" : "none",
                opacity: s.status === "waiting" ? 0 : 1,
                transitionTimingFunction: EASE,
              }}
            />
            {s.status === "running" && (
              <span aria-hidden className="aui106-run absolute inset-0 bg-[linear-gradient(90deg,transparent,var(--color-brand),transparent)]" style={{ animation: `aui106-sweep 1.4s ${EASE} infinite` }} />
            )}
          </span>
        ))}
      </div>

      {/* Phones: a vertical list so labels never truncate. Wider: one column under each segment. */}
      <ol className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-0.5 sm:flex sm:gap-1">
        {steps.map((s, i) => (
          <li
            key={s.id}
            className={cx(
              "flex min-h-9 items-center justify-between gap-3 rounded-[8px] px-2 sm:block sm:min-h-0 sm:min-w-0 sm:flex-1 sm:rounded-none sm:px-0",
              s === current && "bg-paper-2/70 sm:bg-transparent",
            )}
            aria-current={s === current ? "step" : undefined}
          >
            <div className="flex min-w-0 items-center gap-2 sm:gap-1.5">
              <StepIcon status={s.status} />
              <span className={cx("text-[13px] sm:truncate sm:text-[12.5px]", s.status === "waiting" ? "text-mute" : "font-medium text-ink")}>
                <span className="sr-only">Step {i + 1}: </span>
                {s.label}
              </span>
            </div>
            <p className="shrink-0 text-[12px] tabular-nums text-mute sm:mt-0.5 sm:truncate sm:pl-[22px] sm:text-[11.5px]">
              {WORD[s.status]}
              {s.duration && ` · ${s.duration}`}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default PipelineProgress;
