"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes asta-steps-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-steps * { animation: none !important; transition: none !important } }
`;

export type AgentStepStatus = "pending" | "running" | "done" | "failed";

export interface AgentStep {
  id: string;
  /** What the agent does, e.g. "Read 4 files". */
  label: string;
  /** A second line: a file name, a query, a short result. */
  detail?: string;
  status: AgentStepStatus;
}

export interface AgentStepsProps {
  steps: AgentStep[];
  /** Heading while it works. */
  title?: string;
  /** Called from the Stop button while a step runs. No button without it. */
  onStop?: () => void;
  /** Called from the Retry button when a step failed. */
  onRetry?: () => void;
  /** Fold the list to one summary line when every step is done. */
  collapseWhenDone?: boolean;
  className?: string;
}

const fmt = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
};

/** Ticks once a second while `on`, and rests while offscreen or in a hidden tab. */
function useNow(on: boolean, el: React.RefObject<HTMLElement | null>) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    let seen = true;
    let id: ReturnType<typeof setInterval> | null = null;
    const sync = () => {
      const run = seen && !document.hidden;
      if (run && !id) {
        setNow(Date.now());
        id = setInterval(() => setNow(Date.now()), 1000);
      } else if (!run && id) {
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
  }, [on, el]);
  return now;
}

function Mark({ status }: { status: AgentStepStatus }) {
  if (status === "running")
    return (
      <svg viewBox="0 0 16 16" className="h-4 w-4 animate-spin text-brand motion-reduce:animate-none" fill="none" aria-hidden>
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.8" />
        <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  if (status === "done")
    return (
      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">
        <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m4 12 5.5 5.5L20 7" />
        </svg>
      </span>
    );
  if (status === "failed")
    return (
      <span className="flex h-4 w-4 items-center justify-center rounded-full shadow-[inset_0_0_0_1.5px_var(--color-ink)] text-ink">
        <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
          <path d="m5 5 14 14" />
          <path d="M19 5 5 19" />
        </svg>
      </span>
    );
  return <span className="block h-4 w-4 rounded-full shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]" />;
}

const WORD: Record<AgentStepStatus, string> = { pending: "Waiting", running: "Running", done: "Done", failed: "Failed" };

/**
 * aui-129 · An agent's plan as a checklist rather than free text: each step waits, runs with a live timer,
 * finishes with its own duration or fails with a word. A progress bar and count sit on top, and the list
 * folds to "Finished 5 steps in 24s" once everything is done.
 */
export function AgentSteps({ steps, title = "Working on it", onStop, onRetry, collapseWhenDone = true, className }: AgentStepsProps) {
  const uid = useId();
  const root = useRef<HTMLElement>(null);
  const [times, setTimes] = useState<Record<string, { start?: number; end?: number }>>({});
  const [open, setOpen] = useState(true);

  const running = steps.some((s) => s.status === "running");
  const failed = steps.find((s) => s.status === "failed");
  const done = steps.filter((s) => s.status === "done").length;
  const finished = steps.length > 0 && done === steps.length;
  const now = useNow(running, root);

  // Record when each step starts and stops, so durations come for free. Keyed on the statuses only.
  const sig = steps.map((s) => `${s.id}:${s.status}`).join("|");
  useEffect(() => {
    const at = Date.now();
    const record = () =>
      setTimes((prev) => {
        const next = { ...prev };
        for (const pair of sig ? sig.split("|") : []) {
          const [id, status] = pair.split(":");
          const t = { ...next[id] };
          if (status === "pending") next[id] = {};
          else {
            if (status === "running" && !t.start) t.start = at;
            if ((status === "done" || status === "failed") && !t.end) {
              t.start ??= at;
              t.end = at;
            }
            next[id] = t;
          }
        }
        return next;
      });
    record();
  }, [sig]);
  const starts = steps.map((s) => times[s.id]?.start).filter((n): n is number => !!n);
  const ends = steps.map((s) => times[s.id]?.end).filter((n): n is number => !!n);
  const total = starts.length ? (running ? now : Math.max(...ends, Math.min(...starts))) - Math.min(...starts) : 0;

  const prevFinished = useRef(finished);
  useEffect(() => {
    if (finished && !prevFinished.current && collapseWhenDone) setOpen(false);
    if (!finished && prevFinished.current) setOpen(true);
    prevFinished.current = finished;
  }, [finished, collapseWhenDone]);

  const heading = failed ? "Stopped at a failed step" : finished ? `Finished ${steps.length} steps in ${fmt(total)}` : title;

  return (
    <section
      ref={root}
      aria-labelledby={`${uid}-h`}
      className={cx(
        "asta-steps w-full max-w-[460px] rounded-[14px] bg-paper",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-agent-steps" precedence="asta">
        {CSS}
      </style>
      <div className="flex items-center gap-2 px-4 pb-3 pt-3.5">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${uid}-l`}
          onClick={() => setOpen(!open)}
          className="group/st -mx-1 flex min-w-0 flex-1 items-center gap-2 rounded-[7px] px-1 py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          <Mark status={failed ? "failed" : finished ? "done" : running ? "running" : "pending"} />
          <span id={`${uid}-h`} className="min-w-0 flex-1 truncate text-[14px] font-medium tracking-[-0.01em] text-ink">
            {heading}
          </span>
          <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {done} of {steps.length}
            {running && ` · ${fmt(total)}`}
          </span>
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-mute transition-transform duration-300" style={{ transform: open ? "rotate(180deg)" : "none", transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {running && onStop && (
          <Button variant="outline" size="xs" onClick={onStop} iconLeft={<span aria-hidden className="block h-2 w-2 rounded-[2px] bg-current" />}>
            Stop
          </Button>
        )}
        {failed && onRetry && (
          <Button size="xs" onClick={onRetry}>
            Retry step
          </Button>
        )}
      </div>

      {/* Progress: a scaled bar, so it never reflows. */}
      <div className="mx-4 h-1 overflow-hidden rounded-full bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_5%,transparent)]">
        <div className={cx("h-full origin-left rounded-full transition-transform duration-500", failed ? "bg-ink" : "bg-brand")} style={{ transform: `scaleX(${steps.length ? done / steps.length : 0})`, transitionTimingFunction: EASE }} />
      </div>

      <ol id={`${uid}-l`} hidden={!open} className="px-4 pb-4 pt-3.5">
        {steps.map((s, i) => {
          const t = times[s.id];
          const ms = t?.start ? (t.end ?? now) - t.start : 0;
          return (
            <li key={s.id} className="relative flex gap-3 pb-3.5 last:pb-0 animate-[asta-steps-in_.3s_cubic-bezier(.16,1,.3,1)_both]" style={{ animationDelay: `${i * 30}ms` }}>
              {i < steps.length - 1 && <span aria-hidden className="absolute bottom-0 left-[7.5px] top-5 w-px bg-line" />}
              <span className="relative mt-0.5 shrink-0">
                <Mark status={s.status} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className={cx("min-w-0 text-[13.5px] tracking-[-0.005em]", s.status === "pending" ? "text-mute" : "text-ink", s.status === "running" && "font-medium")}>
                    {s.label}
                    <span className="sr-only">, {WORD[s.status]}</span>
                  </p>
                  <span className="shrink-0 text-[12px] tabular-nums text-mute">{s.status === "failed" ? "Failed" : ms ? fmt(ms) : s.status === "pending" ? "" : "<1s"}</span>
                </div>
                {s.detail && <p className="mt-1 w-fit max-w-full truncate rounded-[5px] bg-paper-2 px-1.5 py-px font-mono text-[11.5px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_5%,transparent)]">{s.detail}</p>}
              </div>
            </li>
          );
        })}
        {steps.length === 0 && <li className="text-[13px] text-mute">Planning the steps…</li>}
      </ol>
      <p className="sr-only" aria-live="polite">
        {failed ? `${failed.label} failed.` : finished ? heading : steps.find((s) => s.status === "running")?.label ?? ""}
      </p>
    </section>
  );
}

export default AgentSteps;
