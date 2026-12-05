"use client";

import { useEffect, useRef, useState } from "react";
import { AgentSteps, type AgentStep } from "@/components/kit/variants/thinking-aui-129";

const PLAN: Omit<AgentStep, "status">[] = [
  { id: "s1", label: "Search the codebase", detail: "query: invoice total rounding" },
  { id: "s2", label: "Read 3 files", detail: "api/src/billing/invoice.rs" },
  { id: "s3", label: "Write a failing test", detail: "invoice_rounds_to_whole_rupiah" },
  { id: "s4", label: "Fix the rounding", detail: "+6 −2 in invoice.rs" },
  { id: "s5", label: "Run the test suite", detail: "cargo test billing" },
];
const MS = [1400, 1800, 1600, 2000, 2400];

export default function Demo() {
  const [at, setAt] = useState(0);
  const [fail, setFail] = useState(false);
  const [stopped, setStopped] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Advance one step at a time. A chain of timeouts, cleared on unmount.
  useEffect(() => {
    if (stopped || at >= PLAN.length) return;
    if (fail && at === 3) return;
    timer.current = setTimeout(() => setAt((a) => a + 1), MS[at]);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [at, fail, stopped]);

  const steps: AgentStep[] = PLAN.map((p, i) => ({
    ...p,
    status: i < at ? "done" : i === at ? (fail && i === 3 ? "failed" : stopped ? "pending" : "running") : "pending",
  }));

  const restart = (f: boolean) => {
    setFail(f);
    setStopped(false);
    setAt(0);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[480px] space-y-3">
        <div className="ml-auto w-fit max-w-[85%] rounded-[12px] bg-ink px-3.5 py-2.5 text-[13.5px] text-paper">Invoices show Rp 1.239.999,50. Can you make them round to whole rupiah?</div>
        <AgentSteps steps={steps} title="Fixing invoice rounding" onStop={() => setStopped(true)} onRetry={() => setFail(false)} />
        {stopped && <p className="text-[12.5px] text-mute">Stopped. Nothing was changed after step {at}.</p>}
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={() => restart(false)} className="h-8 rounded-[7px] bg-paper-2 px-3 text-[12.5px] font-medium text-ink outline-none transition-colors hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))] focus-visible:ring-2 focus-visible:ring-brand/50">
            Run again
          </button>
          <button type="button" onClick={() => restart(true)} className="h-8 rounded-[7px] bg-paper-2 px-3 text-[12.5px] font-medium text-ink outline-none transition-colors hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))] focus-visible:ring-2 focus-visible:ring-brand/50">
            Run with a failing step
          </button>
        </div>
      </div>
    </div>
  );
}
