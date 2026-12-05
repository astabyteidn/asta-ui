"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/kit/button";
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
      <div className="flex w-full max-w-[520px] flex-col gap-5">
        <div className="flex items-end justify-end gap-2">
          <div className="max-w-[85%] text-pretty rounded-[14px] rounded-br-[5px] bg-ink px-3.5 py-2.5 text-[13.5px] leading-relaxed text-paper shadow-[0_1px_2px_rgb(0_0_0/0.12),0_8px_20px_-12px_rgb(0_0_0/0.4)]">Switch invoices to usage-based pricing and open a PR.</div>
          <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-paper-2 text-[11px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">RP</span>
        </div>
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2 text-[12px] text-mute">
            <span aria-hidden className="flex size-5 items-center justify-center rounded-[6px] bg-ink text-[10px] font-semibold text-paper">A</span>
            <span className="font-medium text-ink-2">Astabyte Agent</span>
            <span>· now</span>
          </p>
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
            <Button
              variant="ghost"
              size="xs"
              className="self-start"
              onClick={() => {
                setStopped(false);
                setAt(0);
                setStart(undefined);
              }}
            >
              Run it again
            </Button>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <p className="mt-2 text-[12px] text-mute">Earlier today · 15:00 · staging reset</p>
          <AgentProgressPill title="Reset staging" steps={FAILED} startedAt={Date.UTC(2026, 11, 5, 8, 0)} finishedAt={Date.UTC(2026, 11, 5, 8, 1, 27)} onRetry={() => undefined} defaultOpen />
        </div>
      </div>
    </div>
  );
}
