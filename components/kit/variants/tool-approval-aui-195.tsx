"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui195-in { from { opacity: 0; transform: translateY(5px) } to { opacity: 1; transform: none } }
@keyframes aui195-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui195 * { animation: none !important; transition: none !important } }
`;
const rise = (i: number): CSSProperties => ({ animation: `aui195-in .45s ${EASE} ${40 + i * 50}ms both` });

/** `read` only looks, `write` changes data you can change back, `destructive` can't be undone or reaches people. */
export type PlanRisk = "read" | "write" | "destructive";

export interface PlanStep {
  id: string;
  /** The tool's name as the agent calls it, e.g. `query_orders`. */
  tool: string;
  /** What the step does, in one plain sentence. */
  summary: string;
  risk?: PlanRisk;
  /** Ids of steps whose output this one needs. Turning those off skips this one too. */
  needs?: string[];
}

type StepState = "idle" | "queued" | "running" | "done" | "failed" | "skipped";

export interface ToolPlanApprovalProps {
  steps?: PlanStep[];
  /** Who is asking, e.g. "Astabyte Assistant". */
  agent?: string;
  /** The goal the plan serves, shown as the title. */
  goal?: string;
  /** Runs one step. Resolve when it finishes, reject (with a message) to mark it failed. */
  onRunStep?: (step: PlanStep) => Promise<void>;
  /** Called when the person denies the whole plan. */
  onDeny?: () => void;
  /** Called after the last step settles, with each step's outcome. */
  onFinish?: (result: Record<string, StepState>) => void;
  className?: string;
}

const STEPS: PlanStep[] = [
  { id: "s1", tool: "query_orders", summary: "Find orders from last week that are paid but not shipped.", risk: "read" },
  { id: "s2", tool: "create_labels", summary: "Make shipping labels for the 18 orders it finds.", risk: "write", needs: ["s1"] },
  { id: "s3", tool: "update_status", summary: "Mark those orders as shipped.", risk: "write", needs: ["s2"] },
  { id: "s4", tool: "email_customers", summary: "Email 18 customers their tracking links.", risk: "destructive", needs: ["s2"] },
];
const RISK: Record<PlanRisk, string> = { read: "Reads only", write: "Changes data", destructive: "Can't be undone" };
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const Spinner = () => <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />;
const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={cx("size-3.5 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CHECK = "m3.5 8.4 2.8 2.8 6.2-6.4";
const CROSS = "m4.5 4.5 7 7M11.5 4.5l-7 7";

/**
 * aui-195 · Approve an agent's whole plan at once. Signature: every tool call is a numbered step you can tick off,
 * steps that depend on a skipped one turn off with a reason, steps that can't be undone start unticked, and once
 * you run it each step reports queued, running, done or failed in place, with a Stop between steps.
 */
export function ToolPlanApproval({ steps = STEPS, agent = "Astabyte Assistant", goal = "Ship last week's paid orders", onRunStep, onDeny, onFinish, className }: ToolPlanApprovalProps) {
  const [picked, setPicked] = useState<Set<string>>(() => new Set(steps.filter((s) => s.risk !== "destructive").map((s) => s.id)));
  const [state, setState] = useState<Record<string, StepState>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<"review" | "running" | "done" | "denied">("review");
  const stopRef = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // A step is blocked when anything it needs is off (or blocked itself).
  const blockedBy = (s: PlanStep, on: Set<string>, seen = new Set<string>()): string | null => {
    for (const n of s.needs ?? []) {
      if (seen.has(n)) continue;
      seen.add(n);
      const dep = steps.find((x) => x.id === n);
      if (!dep) continue;
      if (!on.has(n) || blockedBy(dep, on, seen)) return n;
    }
    return null;
  };
  const willRun = steps.filter((s) => picked.has(s.id) && !blockedBy(s, picked));
  const num = (id: string) => steps.findIndex((s) => s.id === id) + 1;

  const run = async () => {
    stopRef.current = false;
    setPhase("running");
    const out: Record<string, StepState> = {};
    for (const s of steps) out[s.id] = willRun.includes(s) ? "queued" : "skipped";
    setState({ ...out });
    const failed = new Set<string>();
    for (const s of steps) {
      if (out[s.id] !== "queued") continue;
      if (stopRef.current || (s.needs ?? []).some((n) => failed.has(n) || out[n] === "skipped")) {
        out[s.id] = "skipped";
        failed.add(s.id);
        if (alive.current) setState({ ...out });
        continue;
      }
      out[s.id] = "running";
      if (alive.current) setState({ ...out });
      try {
        await (onRunStep ? onRunStep(s) : wait(700));
        out[s.id] = "done";
      } catch (err) {
        out[s.id] = "failed";
        failed.add(s.id);
        if (alive.current) setErrors((e) => ({ ...e, [s.id]: err instanceof Error && err.message ? err.message : "The tool returned an error." }));
      }
      if (!alive.current) return;
      setState({ ...out });
    }
    if (!alive.current) return;
    setPhase("done");
    onFinish?.(out);
  };

  const counts: Record<string, number> = {};
  for (const v of Object.values(state)) counts[v] = (counts[v] ?? 0) + 1;

  return (
    <section aria-label={`${agent} plan`} className={cx("aui195 w-full max-w-[540px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-aui195" precedence="asta">
        {CSS}
      </style>
      <header className="flex items-start gap-3 border-b border-line px-5 pb-4 pt-5 sm:px-6">
        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5.5 3.5h8M5.5 8h8M5.5 12.5h8M2.5 3.5h.01M2.5 8h.01M2.5 12.5h.01" />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="text-[12px] text-mute">
            {agent} · {steps.length} tool calls
          </p>
          <h2 className="mt-0.5 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{goal}</h2>
        </div>
      </header>

      {phase === "denied" ? (
        <div className="flex flex-col items-center gap-1.5 px-5 py-10 text-center" style={{ animation: `aui195-pop .4s ${EASE} both` }}>
          <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Plan denied</p>
          <p className="text-[13px] text-mute">Nothing ran. {agent} will ask how you want to go on.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => setPhase("review")}>
            Review the plan again
          </Button>
        </div>
      ) : (
        <ol className="px-2 py-2 sm:px-3">
          {steps.map((s, i) => {
            const on = picked.has(s.id);
            const block = blockedBy(s, picked);
            const st = state[s.id] ?? "idle";
            const reviewing = phase === "review";
            const risk = s.risk ?? "read";
            return (
              <li key={s.id} className={cx("flex gap-3 rounded-[10px] px-3 py-3 transition-[opacity,background-color] duration-200 hover:bg-paper-2/70", reviewing && (!on || block) && "opacity-60", !reviewing && st === "skipped" && "opacity-55")} style={rise(i)}>
                {reviewing ? (
                  <input
                    type="checkbox"
                    id={`plan-${s.id}`}
                    name={`step-${s.id}`}
                    checked={on && !block}
                    disabled={!!block}
                    onChange={() =>
                      setPicked((p) => {
                        const n = new Set(p);
                        if (n.has(s.id)) n.delete(s.id);
                        else n.add(s.id);
                        return n;
                      })
                    }
                    className="mt-0.5 size-[18px] shrink-0 cursor-pointer rounded-[5px] accent-[var(--color-brand)] disabled:cursor-not-allowed"
                  />
                ) : (
                  <span
                    aria-hidden
                    className={cx(
                      "mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full text-[10px] font-medium",
                      st === "done" ? "bg-brand text-on-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]" : st === "failed" ? "bg-ink text-paper" : st === "running" ? "text-brand" : "bg-paper-2 tabular-nums text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
                    )}
                    style={st === "done" || st === "failed" ? { animation: `aui195-pop .3s ${EASE} both` } : undefined}
                  >
                    {st === "done" ? <Icon d={CHECK} className="size-3" /> : st === "failed" ? <Icon d={CROSS} className="size-3" /> : st === "running" ? <Spinner /> : i + 1}
                  </span>
                )}
                <label htmlFor={reviewing ? `plan-${s.id}` : undefined} className={cx("min-w-0 flex-1", reviewing && !block && "cursor-pointer")}>
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono text-[12.5px] font-medium text-ink">{s.tool}</span>
                    <span className={cx("rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium", risk === "destructive" ? "bg-ink text-paper" : "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]", risk === "write" ? "text-ink" : risk === "read" && "text-ink-2")}>{RISK[risk]}</span>
                  </span>
                  <span className="mt-1 block text-pretty text-[13.5px] leading-snug text-ink-2">{s.summary}</span>
                  {reviewing && block && <span className="mt-1 block text-[12px] text-mute">Needs step {num(block)}, which is off.</span>}
                  {reviewing && !block && risk === "destructive" && !on && <span className="mt-1 block text-[12px] text-mute">Off until you tick it.</span>}
                  {!reviewing && (
                    <span className="mt-1 block text-[12px] text-mute">
                      {st === "queued" ? "Waiting" : st === "running" ? "Running…" : st === "done" ? "Done" : st === "skipped" ? "Skipped" : st === "failed" ? `Failed · ${errors[s.id]}` : ""}
                    </span>
                  )}
                </label>
              </li>
            );
          })}
        </ol>
      )}

      {phase !== "denied" && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper-2/50 px-5 py-4 sm:px-6">
          <p className="min-w-0 flex-1 text-pretty text-[12.5px] tabular-nums text-mute" aria-live="polite">
            {phase === "review" && `${willRun.length} of ${steps.length} steps will run`}
            {phase === "running" && "Running the plan. Stop takes effect after the current step."}
            {phase === "done" && `${counts.done ?? 0} done${counts.failed ? ` · ${counts.failed} failed` : ""}${counts.skipped ? ` · ${counts.skipped} skipped` : ""}`}
          </p>
          <div className="flex gap-2">
            {phase === "review" && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setPhase("denied");
                    onDeny?.();
                  }}
                >
                  Deny plan
                </Button>
                <Button variant="solid" size="sm" disabled={!willRun.length} onClick={run}>
                  Run <span className="tabular-nums">{willRun.length}</span> {willRun.length === 1 ? "step" : "steps"}
                </Button>
              </>
            )}
            {phase === "running" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  stopRef.current = true;
                }}
              >
                Stop after this step
              </Button>
            )}
            {phase === "done" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setState({});
                  setErrors({});
                  setPhase("review");
                }}
              >
                Review again
              </Button>
            )}
          </div>
        </footer>
      )}
    </section>
  );
}

export default ToolPlanApproval;
