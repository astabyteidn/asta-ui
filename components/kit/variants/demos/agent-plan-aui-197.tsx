"use client";

import { useEffect, useState } from "react";
import { AgentProgressPill, type PillStep } from "@/components/kit/variants/agent-plan-aui-197";

const LABELS = [
  ["Read the billing service", "Indexed 214 files in services/billing"],
  ["Plan the migration", "4 changes, 1 schema update"],
  ["Update the invoice model", "Edited models/invoice.ts"],
  ["Run the test suite", "bun test · 312 passed"],
  ["Open a pull request", "#482 · Usage-based invoices"],
];

const build = (at: number, stopped = false): PillStep[] =>
  LABELS.map(([label, detail], i) => ({
    id: String(i),
    label,
    detail: i === at ? (stopped ? "Stopped by you" : `${detail.split(" ")[0]}…`) : detail,
    status: i < at ? "done" : i === at ? (stopped ? "failed" : "running") : "pending",
  }));

const FAILED: PillStep[] = [
  { id: "a", label: "Fetch the staging database dump", status: "done", detail: "1.2 GB in 41s" },
  { id: "b", label: "Apply migrations", status: "done", detail: "18 migrations" },
  { id: "c", label: "Seed demo workspaces", status: "failed", detail: "Duplicate key: workspace 'astabyte-demo' already exists" },
  { id: "d", label: "Warm the cache", status: "pending" },
];

export default function Demo() {
  const [at, setAt] = useState(0);
  const [start, setStart] = useState<number | undefined>(undefined);
  const [stopped, setStopped] = useState(false);
  const [stoppedAt, setStoppedAt] = useState<number | undefined>(undefined);
  const [tick, setTick] = useState(0);

  // Walk through the steps, rest on "done", then start over. Holds still in a hidden tab.
  useEffect(() => {
    if (stopped) return;
    const t = setTimeout(
      () => {
        if (document.hidden) return setTick((n) => n + 1);
        if (at === 0 && start === undefined) return setStart(Date.now());
        if (at >= LABELS.length) {
          setAt(0);
          setStart(Date.now());
        } else setAt(at + 1);
      },
      at >= LABELS.length ? 4000 : at === 0 && start === undefined ? 50 : 1900,
    );
    return () => clearTimeout(t);
  }, [at, start, stopped, tick]);

  const steps = at >= LABELS.length ? build(LABELS.length) : build(at, stopped);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[520px] flex-col gap-4">
        <div className="self-end rounded-[12px] rounded-br-[4px] bg-ink px-3.5 py-2.5 text-[13.5px] text-paper">Switch invoices to usage-based pricing and open a PR.</div>
        <div className="flex flex-col gap-2">
          <p className="text-[12px] text-mute">Astabyte Agent</p>
          <AgentProgressPill
            title="Usage-based invoices"
            steps={steps}
            startedAt={start}
            finishedAt={stopped ? stoppedAt : undefined}
            onStop={() => {
              setStopped(true);
              setStoppedAt(Date.now());
            }}
          />
          {stopped && (
            <button
              type="button"
              onClick={() => {
                setStopped(false);
                setAt(0);
                setStart(undefined);
              }}
              className="self-start rounded-[6px] px-1.5 py-1 text-[12.5px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Run it again
            </button>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-[12px] text-mute">Earlier · staging reset</p>
          <AgentProgressPill title="Reset staging" steps={FAILED} startedAt={Date.UTC(2026, 11, 5, 8, 0)} finishedAt={Date.UTC(2026, 11, 5, 8, 1, 27)} onRetry={() => undefined} defaultOpen />
        </div>
      </div>
    </div>
  );
}
