"use client";

import { useEffect, useState } from "react";
import { PipelineStepper, type PipelineStage } from "@/components/kit/variants/stepper-aui-152";

const LOGS: Record<string, string[]> = {
  build: ["bun install --frozen-lockfile", "Resolved 412 packages", "bun run build", "Built in 38.2s"],
  test: ["bun test", "212 pass", "1 fail  billing › prorates a mid-cycle upgrade", "Expected Rp 44.500, got Rp 44.000"],
  testOk: ["bun test", "213 pass", "0 fail"],
  deploy: ["Pushing image astabyte-web:1.14.0", "Rolling out to 3 replicas", "3/3 healthy"],
  verify: ["GET /healthz 200 in 41ms", "Smoke tests passed"],
};

const PLAN = ["build", "test", "deploy", "verify"] as const;
const LABEL: Record<(typeof PLAN)[number], string> = { build: "Build", test: "Test", deploy: "Deploy", verify: "Verify" };
const TIME = ["38s", "1m 12s", "24s", "6s"];

type Run = { at: number; status: "running" | "failed" | "done"; failed: boolean };

export default function Demo() {
  // `at` is the stage now running. The first run fails at Test so Retry has something to do.
  const [run, setRun] = useState<Run>({ at: 0, status: "running", failed: false });

  useEffect(() => {
    if (run.status !== "running") return;
    const t = setTimeout(() => {
      setRun((r) => {
        if (r.at === 1 && !r.failed) return { ...r, status: "failed", failed: true };
        if (r.at === PLAN.length - 1) return { ...r, status: "done", at: PLAN.length };
        return { ...r, at: r.at + 1 };
      });
    }, 1400);
    return () => clearTimeout(t);
  }, [run]);

  const stages: PipelineStage[] = PLAN.map((id, i) => {
    const status = i < run.at ? "done" : i === run.at ? (run.status === "failed" ? "failed" : "running") : "queued";
    const log = id === "test" && run.failed && status !== "failed" ? LOGS.testOk : LOGS[id];
    return { id, label: LABEL[id], status, duration: status === "done" || status === "failed" ? TIME[i] : status === "running" ? "now" : undefined, log: status === "queued" ? [] : log };
  });

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <PipelineStepper
        className="max-w-[640px]"
        title="Release 1.14.0 · astabyte-web"
        meta="main · a3f9c21 · pushed by Rani Putri"
        stages={stages}
        onRetry={() => setRun((r) => ({ ...r, status: "running" }))}
      />
      <button
        type="button"
        onClick={() => setRun({ at: 0, status: "running", failed: false })}
        className="h-8 rounded-[8px] px-3 text-[12.5px] font-medium text-mute outline-none hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
      >
        Run it again
      </button>
    </div>
  );
}
