"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface RolloutHealth {
  /** Error rate for users on the flag, in percent. */
  errorRate: number;
  /** p95 latency in milliseconds. */
  p95: number;
}

export interface RolloutEvent {
  who: string;
  /** What happened, e.g. "Promoted to 25%". */
  what: string;
  when: string;
}

export interface StagedRolloutProps {
  /** Display name of the flag. */
  name?: string;
  /** The key used in code. */
  flagKey?: string;
  description?: string;
  /** Rollout steps in percent, ascending. */
  stages?: number[];
  /** Index of the current stage (controlled). */
  stage?: number;
  defaultStage?: number;
  /** Called with the next stage index. Return a promise to show a pending state; reject to keep the old stage. */
  onStageChange?: (next: number) => void | Promise<void>;
  /** Live health of the users on the flag. */
  health?: RolloutHealth;
  /** Error rate above which promoting is blocked, in percent. */
  guardrail?: number;
  history?: RolloutEvent[];
  className?: string;
}

const EASE = "cubic-bezier(.16,1,.3,1)";

const HISTORY: RolloutEvent[] = [
  { who: "Rani Putri", what: "Promoted to 25%", when: "Today 10:12" },
  { who: "Dimas Arya", what: "Promoted to 5%", when: "Yesterday 16:40" },
  { who: "Dimas Arya", what: "Started at 1%", when: "Mon 09:05" },
];

/**
 * aui-079 · One flag moving through fixed rollout stages. Promote and roll back one step at a time, with live
 * health beside the track. A breached error guardrail blocks promoting and says why.
 */
export function StagedRollout({
  name = "New invoice editor",
  flagKey = "billing.invoice-editor-v2",
  description = "The rebuilt editor with line-item drag and live totals.",
  stages = [1, 5, 25, 50, 100],
  stage,
  defaultStage = 2,
  onStageChange,
  health = { errorRate: 0.21, p95: 312 },
  guardrail = 1,
  history = HISTORY,
  className,
}: StagedRolloutProps) {
  const [inner, setInner] = useState(defaultStage);
  const [pending, setPending] = useState<"up" | "down" | null>(null);
  const [error, setError] = useState("");
  const cur = Math.min(stages.length - 1, Math.max(0, stage ?? inner));
  const pct = stages[cur];
  const breached = health.errorRate > guardrail;
  const done = cur === stages.length - 1;

  const move = async (dir: 1 | -1) => {
    const next = cur + dir;
    if (next < 0 || next >= stages.length || pending) return;
    setError("");
    setPending(dir === 1 ? "up" : "down");
    try {
      await onStageChange?.(next);
      if (stage === undefined) setInner(next);
    } catch {
      setError(`Couldn't move to ${stages[next]}%. The flag stays at ${pct}%. Try again.`);
    } finally {
      setPending(null);
    }
  };

  return (
    <section
      aria-label={`${name} rollout`}
      className={cx(
        "w-full max-w-[520px] rounded-[14px] bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-4 p-5 pb-4">
        <div className="min-w-0">
          <h3 className="text-[15px] font-medium tracking-[-0.01em]">{name}</h3>
          <p className="mt-0.5 truncate font-mono text-[12px] text-mute">{flagKey}</p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-2">{description}</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-[26px] font-medium tabular-nums tracking-[-0.02em]">{pct}%</span>
          <span className="text-[12px] text-mute">{done ? "Everyone" : "of users"}</span>
        </p>
      </header>

      {/* The stage track: filled up to the current stage, one tick per stage. */}
      <div className="px-5">
        <div className="relative h-1.5 overflow-hidden rounded-full bg-paper-2">
          <div
            className="absolute inset-0 origin-left rounded-full bg-brand transition-transform duration-500 motion-reduce:transition-none"
            style={{ transform: `scaleX(${stages.length > 1 ? cur / (stages.length - 1) : 1})`, transitionTimingFunction: EASE }}
          />
        </div>
        <ol className="mt-2.5 grid text-[12px]" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
          {stages.map((s, i) => (
            <li
              key={s}
              aria-current={i === cur ? "step" : undefined}
              className={cx(
                "tabular-nums first:text-left last:text-right [&:not(:first-child):not(:last-child)]:text-center",
                i === cur ? "font-medium text-ink" : i < cur ? "text-ink-2" : "text-mute",
              )}
            >
              {i < cur && <span aria-hidden>✓ </span>}
              {s}%<span className="sr-only">{i < cur ? ", passed" : i === cur ? ", current" : ", next"}</span>
            </li>
          ))}
        </ol>
      </div>

      <dl className="mx-5 mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-[10px] bg-line text-[12.5px]">
        <div className="bg-paper-2 p-3">
          <dt className="text-mute">Error rate</dt>
          <dd className="mt-0.5 flex items-baseline gap-1.5">
            <span className="text-[15px] font-medium tabular-nums text-ink">{health.errorRate.toFixed(2)}%</span>
            <span className={breached ? "font-medium text-ink" : "text-mute"}>
              {breached ? `▲ above ${guardrail}% limit` : `under ${guardrail}% limit`}
            </span>
          </dd>
        </div>
        <div className="bg-paper-2 p-3">
          <dt className="text-mute">p95 latency</dt>
          <dd className="mt-0.5 text-[15px] font-medium tabular-nums text-ink">{health.p95} ms</dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <p className="min-h-[18px] text-[12.5px] text-ink-2" role={error || breached ? "alert" : undefined}>
          {error ||
            (breached
              ? "Promoting is blocked until the error rate drops. Roll back or wait."
              : done
                ? "Rolled out to everyone. Remove the flag from code when ready."
                : `Next step: ${stages[cur + 1]}% of users.`)}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={cur === 0 || pending === "up"} loading={pending === "down"} onClick={() => move(-1)}>
            {cur === 0 ? "At first stage" : `Roll back to ${stages[cur - 1]}%`}
          </Button>
          {!done && (
            <Button size="sm" disabled={breached || pending === "down"} loading={pending === "up"} onClick={() => move(1)}>
              Promote to {stages[cur + 1]}%
            </Button>
          )}
        </div>
      </div>

      {history.length > 0 && (
        <div className="border-t border-line px-5 py-4">
          <p className="text-[12px] font-medium text-mute">History</p>
          <ul className="mt-2 space-y-1.5">
            {history.map((h, i) => (
              <li key={i} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                <span className="min-w-0 truncate text-ink-2">
                  <span className="text-ink">{h.who}</span> · {h.what}
                </span>
                <span className="shrink-0 tabular-nums text-mute">{h.when}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default StagedRollout;
