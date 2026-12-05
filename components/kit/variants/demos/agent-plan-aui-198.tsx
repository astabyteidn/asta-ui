"use client";

import { PlanReview } from "@/components/kit/variants/agent-plan-aui-198";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[580px] flex-col gap-3">
        <div className="self-end rounded-[12px] rounded-br-[4px] bg-ink px-3.5 py-2.5 text-[13.5px] text-paper">Add usage-based billing to our plans. Show me the plan first.</div>
        <PlanReview onApprove={() => wait(900)} onRequestChanges={() => wait(700)} />
      </div>
    </div>
  );
}
