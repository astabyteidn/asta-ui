"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui152-spin { to { transform: rotate(360deg) } }
@keyframes aui152-in { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
@keyframes aui152-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
.aui152-spin { animation: aui152-spin .9s linear infinite }
.aui152-in { animation: aui152-in .35s ${EASE} both }
.aui152-pop { animation: aui152-pop .35s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui152-in, .aui152-pop { animation: none } .aui152-spin { animation-duration: 2.4s } .aui152 * { transition: none !important } }
`;

export type StageStatus = "queued" | "running" | "done" | "failed" | "skipped";

export interface PipelineStage {
  id: string;
  label: string;
  status: StageStatus;
  /** How long it took or has been running, e.g. "42s". */
  duration?: string;
  /** Log lines shown when the stage is opened. */
  log?: string[];
}

export interface PipelineStepperProps {
  stages: PipelineStage[];
  /** Heading, e.g. the commit or release. */
  title?: string;
  /** A line under the title, e.g. the branch and author. */
  meta?: string;
  /** Shows Retry on a failed stage. */
  onRetry?: (id: string) => void;
  /** Stage open on mount. Defaults to the running or failed one. */
  defaultOpen?: string | null;
  className?: string;
}

const WORD: Record<StageStatus, string> = { queued: "Queued", running: "Running", done: "Passed", failed: "Failed", skipped: "Skipped" };

function Mark({ status }: { status: StageStatus }) {
  if (status === "running")
    return (
      <span className="relative grid h-7 w-7 place-items-center rounded-full bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-brand)_22%,transparent),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_10%,transparent)]">
        <span className="aui152-spin absolute inset-0 rounded-full border-[1.5px] border-transparent border-t-brand" />
        <span className="h-2 w-2 rounded-full bg-brand" />
      </span>
    );
  const icon =
    status === "done" ? "m3.5 8.5 3 3 6-7" : status === "failed" ? "M4.5 4.5l7 7M11.5 4.5l-7 7" : status === "skipped" ? "M3.5 8h9" : null;
  return (
    <span
      className={cx(
        "grid h-7 w-7 place-items-center rounded-full",
        status === "done" && "bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_color-mix(in_srgb,var(--color-brand)_30%,transparent)]",
        status === "failed" && "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_4px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
        status === "skipped" && "bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
        status === "queued" && "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]",
      )}
    >
      {icon && (
        <svg key={status} viewBox="0 0 16 16" className="aui152-pop h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d={icon} />
        </svg>
      )}
    </span>
  );
}

/**
 * A read-only stepper for a running job: build, test, deploy. Each stage shows passed, running, failed, queued or
 * skipped with its own mark and word, the line between stages fills as they pass, and a stage opens to its log.
 * A failed stage offers Retry. Horizontal on wide screens, a list on a phone.
 */
export function PipelineStepper({ stages, title = "Deploy", meta, onRetry, defaultOpen, className }: PipelineStepperProps) {
  const uid = useId();
  const auto = stages.find((s) => s.status === "failed" || s.status === "running")?.id ?? null;
  const [picked, setPicked] = useState<string | null | undefined>(defaultOpen);
  const openId = picked === undefined ? auto : picked;
  const open = stages.find((s) => s.id === openId);
  const passed = stages.filter((s) => s.status === "done" || s.status === "skipped").length;
  const failed = stages.some((s) => s.status === "failed");
  const running = stages.some((s) => s.status === "running");
  const overall = failed ? "Failed" : running ? "In progress" : passed === stages.length ? "Live" : "Waiting";

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "aui152 w-full rounded-[14px] bg-paper p-5 sm:p-6",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui152" precedence="asta">
        {CSS}
      </style>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 id={`${uid}-t`} className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h3>
          {meta && <p className="mt-0.5 truncate text-[13px] text-mute">{meta}</p>}
        </div>
        <p
          aria-live="polite"
          className={cx(
            "inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums",
            failed
              ? "bg-ink text-paper"
              : overall === "Live" || running
                ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand"
                : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
          )}
        >
          <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", failed ? "bg-paper" : overall === "Live" || running ? "bg-brand" : "bg-mute", running && !failed && "shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]")} />
          {overall} · {passed}/{stages.length}
        </p>
      </div>

      <ol className="mt-6 flex flex-col gap-0 sm:flex-row sm:items-start">
        {stages.map((s, i) => {
          const last = i === stages.length - 1;
          const filled = s.status === "done" || s.status === "skipped";
          const isOpen = s.id === openId;
          return (
            <li key={s.id} className="relative flex gap-3 sm:flex-1 sm:flex-col sm:items-center sm:gap-2">
              {!last && (
                <span
                  aria-hidden
                  className="absolute left-[13px] top-8 h-[calc(100%-36px)] w-[1.5px] overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_9%,transparent)] sm:left-[calc(50%+22px)] sm:right-[calc(-50%+22px)] sm:top-[13.25px] sm:h-[1.5px] sm:w-auto"
                >
                  <span
                    className="absolute inset-0 origin-top bg-brand transition-transform duration-500 sm:origin-left"
                    style={{ transform: filled ? "none" : "scale(0.0001)", transitionTimingFunction: EASE }}
                  />
                </span>
              )}
              <button
                type="button"
                onClick={() => setPicked(isOpen ? null : s.id)}
                aria-expanded={isOpen}
                aria-controls={`${uid}-log`}
                className={cx(
                  "group/st relative flex w-full items-center gap-3 rounded-[10px] py-1.5 pl-0 pr-2 text-left outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 max-sm:mb-2 sm:w-auto sm:flex-col sm:gap-2 sm:px-2.5 sm:pb-2 sm:text-center",
                  isOpen ? "sm:bg-paper sm:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "sm:hover:bg-paper-2/70",
                )}
              >
                <Mark status={s.status} />
                <span className="min-w-0">
                  <span className={cx("block text-[13.5px] font-medium tracking-[-0.01em]", s.status === "queued" ? "text-mute" : "text-ink", isOpen && "max-sm:underline max-sm:decoration-brand max-sm:decoration-2 max-sm:underline-offset-4")}>{s.label}</span>
                  <span className="block text-[11.5px] tabular-nums text-mute">
                    {WORD[s.status]}
                    {s.duration && ` · ${s.duration}`}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div id={`${uid}-log`} aria-live="polite">
        {open && (
          <div key={open.id} className="aui152-in mt-4 rounded-[10px] bg-paper-2 p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <div className="mb-2.5 flex min-h-7 items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-ink">
                {open.label} · {WORD[open.status]}
              </p>
              {open.status === "failed" && onRetry && (
                <Button variant="outline" size="xs" onClick={() => onRetry(open.id)}>
                  Retry {open.label.toLowerCase()}
                </Button>
              )}
            </div>
            {open.log?.length ? (
              <pre className="max-h-[132px] overflow-auto overscroll-contain font-mono text-[11.5px] leading-[1.7] text-ink-2">
                {open.log.map((l, i) => (
                  <span key={i} className="block">
                    <span aria-hidden className="mr-3 select-none text-mute">
                      {String(i + 1).padStart(2, " ")}
                    </span>
                    {l}
                  </span>
                ))}
              </pre>
            ) : (
              <p className="text-[12.5px] text-mute">{open.status === "queued" ? "Waits for the stage before it." : "No output."}</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default PipelineStepper;
