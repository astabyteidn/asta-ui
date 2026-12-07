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
const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const HAIR = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";
const WELL = `rounded-[10px] bg-paper-2 ${HAIR}`;
const BADGE = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium";
const BRAND_SOFT = "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand";
const initials = (n: string) =>
  n
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const Check = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m4 8.3 2.6 2.6L12 5.5" />
  </svg>
);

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

  const fill = stages.length > 1 ? cur / (stages.length - 1) : 1;

  return (
    <section aria-label={`${name} rollout`} className={cx("w-full max-w-[500px] text-ink", CARD, className)}>
      <header className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em]">{name}</h3>
            <span className={cx(BADGE, breached ? "bg-ink text-paper" : done ? BRAND_SOFT : cx("bg-paper-2 text-ink-2", HAIR))}>
              {breached ? <span aria-hidden>▲</span> : <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", done ? "bg-brand" : "bg-ink-2")} />}
              {breached ? "Guardrail hit" : done ? "Fully rolled out" : "Rolling out"}
            </span>
          </div>
          <p className="mt-1 truncate font-mono text-[11.5px] text-mute">{flagKey}</p>
        </div>
        <p className="shrink-0 whitespace-nowrap text-right">
          <span className="text-[34px] font-medium leading-none tracking-[-0.035em] tabular-nums">
            {pct}
            <span className="text-[0.55em] text-mute">%</span>
          </span>
          <span className="mt-1.5 block text-[12px] text-mute">{done ? "Everyone" : "of users"}</span>
        </p>
      </header>
      <p className="mt-3 px-5 text-pretty text-[13.5px] leading-relaxed text-ink-2 sm:px-6">{description}</p>

      {/* The stage track: filled up to the current stage, one node per stage. */}
      <div className="mt-6 px-5 sm:px-6">
        <div className="relative mx-[7px] h-[14px]">
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_9%,transparent)]" />
          <div
            className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 origin-left rounded-full bg-brand transition-[transform] duration-500 motion-reduce:transition-none"
            style={{ transform: `scaleX(${fill})`, transitionTimingFunction: EASE }}
          />
          {stages.map((s, i) => (
            <span
              key={s}
              aria-hidden
              className={cx(
                "absolute top-1/2 h-[14px] w-[14px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background-color,box-shadow] duration-300",
                i < cur
                  ? "bg-brand"
                  : i === cur
                    ? "bg-paper shadow-[0_0_0_3px_var(--color-brand),0_0_0_7px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
                    : "bg-paper shadow-[0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]",
              )}
              style={{ left: `${stages.length > 1 ? (i / (stages.length - 1)) * 100 : 50}%` }}
            />
          ))}
        </div>
        <ol className="mt-3 grid text-[12px]" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
          {stages.map((s, i) => (
            <li
              key={s}
              aria-current={i === cur ? "step" : undefined}
              className={cx(
                "tabular-nums first:text-left last:text-right [&:not(:first-child):not(:last-child)]:text-center",
                i === cur ? "font-medium text-ink" : i < cur ? "text-ink-2" : "text-mute",
              )}
            >
              {s}%<span className="sr-only">{i < cur ? ", passed" : i === cur ? ", current" : ", next"}</span>
            </li>
          ))}
        </ol>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-2 px-5 sm:px-6">
        <div className={cx(WELL, "p-3.5")}>
          <dt className="text-[12px] text-mute">Error rate</dt>
          <dd className="mt-1.5">
            <span className="text-[20px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">
              {health.errorRate.toFixed(2)}
              <span className="text-[0.6em] text-mute">%</span>
            </span>
            <span className={cx("mt-1.5 flex items-center gap-1 text-[12px]", breached ? "font-medium text-ink" : "text-mute")}>
              {breached ? <span aria-hidden>▲</span> : <Check />}
              {breached ? `Above ${guardrail}% limit` : `Under ${guardrail}% limit`}
            </span>
          </dd>
        </div>
        <div className={cx(WELL, "p-3.5")}>
          <dt className="text-[12px] text-mute">p95 latency</dt>
          <dd className="mt-1.5">
            <span className="whitespace-nowrap text-[20px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">
              {health.p95}
              <span className="text-[0.6em] text-mute"> ms</span>
            </span>
            <span className="mt-1.5 block text-[12px] text-mute">Users on the flag</span>
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-3 px-5 py-5 sm:px-6">
        <p className="min-h-[18px] text-pretty text-[12.5px] text-ink-2" role={error || breached ? "alert" : undefined}>
          {error ||
            (breached
              ? "Promoting is blocked until the error rate drops. Roll back or wait."
              : done
                ? "Rolled out to everyone. Remove the flag from code when ready."
                : `Next step: ${stages[cur + 1]}% of users.`)}
        </p>
        <div className="flex flex-wrap gap-2 sm:justify-end">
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
        <div className="border-t border-line px-5 pb-5 pt-4 sm:px-6">
          <p className="text-[12px] text-mute">History</p>
          <ul className="mt-2.5 space-y-2.5">
            {history.map((h, i) => (
              <li key={i} className="flex items-center gap-2.5 text-[12.5px]">
                <span aria-hidden className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full bg-paper-2 text-[10.5px] font-medium text-ink-2", HAIR)}>
                  {initials(h.who)}
                </span>
                <span className="min-w-0 flex-1 truncate text-ink-2">
                  <span className="font-medium text-ink">{h.who}</span> · {h.what}
                </span>
                <span className="shrink-0 whitespace-nowrap tabular-nums text-mute">{h.when}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default StagedRollout;
