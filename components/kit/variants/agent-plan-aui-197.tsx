"use client";

import { useEffect, useId, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui197-spin { to { transform: rotate(360deg) } }
@keyframes aui197-glow { 0%, 100% { opacity: .45 } 50% { opacity: 1 } }
@keyframes aui197-open { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
@keyframes aui197-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui197 [data-glow] { animation: none !important; opacity: 1 } .aui197 [data-spin] { animation-duration: 2.4s !important } .aui197 [data-open] { animation: none !important } }
`;

export type PillStepStatus = "pending" | "running" | "done" | "failed" | "skipped";

export interface PillStep {
  id: string;
  label: string;
  status: PillStepStatus;
  /** A live log line while running, or a short result. */
  detail?: string;
}

export interface AgentProgressPillProps {
  /** What the agent is doing, e.g. "Upgrade the billing service". */
  title?: string;
  steps: PillStep[];
  /** When the run started (epoch ms). The timer counts from here. */
  startedAt?: number;
  /** When it ended (epoch ms). Freezes the timer. */
  finishedAt?: number;
  /** Shows Stop while the run is going. */
  onStop?: () => void;
  /** Shows Retry after a failure. */
  onRetry?: () => void;
  defaultOpen?: boolean;
  className?: string;
}

const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

function StepIcon({ status, size = "size-4" }: { status: PillStepStatus; size?: string }) {
  if (status === "running")
    return <span data-spin aria-hidden className={cx(size, "shrink-0 rounded-full border-2 border-brand border-r-transparent animate-[aui197-spin_.8s_linear_infinite]")} />;
  if (status === "done")
    return (
      <span aria-hidden className={cx(size, "flex shrink-0 items-center justify-center rounded-full bg-ink text-paper animate-[aui197-pop_.3s_cubic-bezier(.16,1,.3,1)_both]")}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="size-[70%]">
          <path d="m4 8.5 2.5 2.5L12 5.5" />
        </svg>
      </span>
    );
  if (status === "failed")
    return (
      <span aria-hidden className={cx(size, "flex shrink-0 items-center justify-center rounded-[4px] bg-ink text-[10px] font-bold leading-none text-paper")}>
        !
      </span>
    );
  if (status === "skipped") return <span aria-hidden className={cx(size, "flex shrink-0 items-center justify-center text-[13px] leading-none text-mute")}>–</span>;
  return <span aria-hidden className={cx(size, "shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]")} />;
}

const WORD: Record<PillStepStatus, string> = { pending: "Waiting", running: "Running", done: "Done", failed: "Failed", skipped: "Skipped" };

/**
 * aui-197 · An agent run folded into one line that fits under a chat message or in a status bar. It names the
 * step in progress, shows one segment per step and a running clock, and opens into the full list on demand.
 * The clock pauses offscreen and in hidden tabs. Failures read as words and an icon, not as colour.
 */
export function AgentProgressPill({ title = "Agent run", steps, startedAt, finishedAt, onStop, onRetry, defaultOpen = false, className }: AgentProgressPillProps) {
  const uid = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [now, setNow] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const failed = steps.find((s) => s.status === "failed");
  const running = steps.find((s) => s.status === "running");
  const settled = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
  const finished = !running && !failed && settled === steps.length;
  const live = !!running && finishedAt === undefined;
  const at = failed ? steps.indexOf(failed) : running ? steps.indexOf(running) : Math.min(settled, steps.length - 1);

  // A one-second clock that rests when the pill is offscreen or the tab is hidden.
  useEffect(() => {
    if (!live || !startedAt) return;
    const el = root.current;
    let visible = true;
    let id: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      clearInterval(id);
      id = undefined;
      if (!visible || document.hidden) return;
      setNow(Date.now());
      id = setInterval(() => setNow(Date.now()), 1000);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    if (el) io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      clearInterval(id);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [live, startedAt]);

  const elapsed = startedAt ? (finishedAt ?? now ?? startedAt) - startedAt : null;
  const headline = failed ? `Stopped at: ${failed.label}` : finished ? `Finished: ${title}` : running ? running.label : "Starting…";

  return (
    <div ref={root} className={cx("aui197 w-full overflow-hidden rounded-[12px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_8px_24px_-14px_rgb(0_0_0/0.25)]", className)}>
      <style href="asta-aui197" precedence="asta">{CSS}</style>
      <div className="flex items-center gap-2 p-1.5 pr-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${uid}-list`}
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          <StepIcon status={failed ? "failed" : finished ? "done" : "running"} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-medium text-ink">{headline}</span>
            <span className="mt-1 flex items-center gap-2">
              <span className="flex flex-1 gap-[3px]" aria-hidden>
                {steps.map((s) => (
                  <span
                    key={s.id}
                    data-glow={s.status === "running" ? "" : undefined}
                    className={cx(
                      "h-1 flex-1 rounded-full",
                      s.status === "done" && "bg-ink",
                      s.status === "running" && "bg-brand animate-[aui197-glow_1.4s_ease-in-out_infinite]",
                      s.status === "failed" && "bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_3px,transparent_3px_5px)]",
                      (s.status === "pending" || s.status === "skipped") && "bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]",
                    )}
                  />
                ))}
              </span>
              <span className="shrink-0 text-[11.5px] tabular-nums text-mute">
                {finished ? `${steps.length} steps` : `Step ${at + 1} of ${steps.length}`}
                {elapsed !== null && ` · ${clock(elapsed)}`}
              </span>
            </span>
          </span>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cx("size-3.5 shrink-0 text-mute transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]", open && "rotate-180")}>
            <path d="m4 6 4 4 4-4" />
          </svg>
        </button>
        {live && onStop && (
          <button type="button" onClick={onStop} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50">
            <span aria-hidden className="size-2 rounded-[2px] bg-current" />
            Stop
          </button>
        )}
        {failed && onRetry && (
          <button type="button" onClick={onRetry} className="h-8 shrink-0 rounded-[7px] bg-ink px-2.5 text-[12.5px] font-medium text-paper outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper">
            Retry step
          </button>
        )}
      </div>
      <p className="sr-only" role="status">
        {failed ? `Failed at step ${at + 1}: ${failed.label}` : finished ? "All steps done" : running ? `Step ${at + 1} of ${steps.length}: ${running.label}` : ""}
      </p>
      {open && (
        <ol id={`${uid}-list`} data-open className="border-t border-line px-3.5 py-2 animate-[aui197-open_.3s_cubic-bezier(.16,1,.3,1)_both]">
          {steps.map((s) => (
            <li key={s.id} className="flex gap-2.5 py-1.5">
              <span className="mt-[3px]">
                <StepIcon status={s.status} size="size-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className={cx("block text-[13px]", s.status === "pending" || s.status === "skipped" ? "text-mute" : "text-ink")}>
                  {s.label}
                  {(s.status === "failed" || s.status === "skipped") && <span className="ml-1.5 text-[11.5px] font-medium text-ink-2">· {WORD[s.status]}</span>}
                </span>
                {s.detail && s.status !== "pending" && <span className={cx("mt-0.5 block truncate text-[12px] text-mute", s.status === "running" && "font-mono")}>{s.detail}</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default AgentProgressPill;
