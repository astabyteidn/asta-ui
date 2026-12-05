"use client";

import { PlanReview } from "@/components/kit/variants/agent-plan-aui-198";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[580px] flex-col gap-3.5">
        <div className="flex items-end justify-end gap-2">
          <div className="max-w-[85%] text-pretty rounded-[14px] rounded-br-[5px] bg-ink px-3.5 py-2.5 text-[13.5px] leading-relaxed text-paper shadow-[0_1px_2px_rgb(0_0_0/0.12),0_8px_20px_-12px_rgb(0_0_0/0.4)]">Add usage-based billing to our plans. Show me the plan first.</div>
          <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-paper-2 text-[11px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">DA</span>
        </div>
        <p className="mt-1 flex items-center gap-2 text-[12px] text-mute">
          <span aria-hidden className="flex size-5 items-center justify-center rounded-[6px] bg-ink text-[10px] font-semibold text-paper">A</span>
          <span className="font-medium text-ink-2">Astabyte Agent</span>
          <span>· drafted a plan in 6s</span>
        </p>
        <PlanReview onApprove={() => wait(900)} onRequestChanges={() => wait(700)} />
      </div>
    </div>
  );
}
