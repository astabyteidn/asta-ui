"use client";

import { useState } from "react";
import { ToolPlanApproval } from "@/components/kit/variants/tool-approval-aui-195";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [runs, setRuns] = useState(0);
  const [note, setNote] = useState("");
  return (
    <div className="flex min-h-[460px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div className="w-full max-w-[540px]">
        <div className="mb-4 flex items-end justify-end gap-2">
          <p className="max-w-[85%] rounded-[12px] rounded-br-[4px] bg-ink px-3.5 py-2.5 text-pretty text-[13.5px] leading-snug text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]">
            Ship everything from last week that&apos;s already paid.
          </p>
          <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
            DA
          </span>
        </div>
        <ToolPlanApproval
          onRunStep={async (s) => {
            await wait(s.tool === "query_orders" ? 600 : 900);
            if (s.tool === "update_status" && runs === 0) throw new Error("Order AB-2291 is locked by a refund in progress.");
          }}
          onFinish={(r) => {
            setRuns((n) => n + 1);
            setNote(r.s3 === "failed" ? "Labels are ready. One status update failed. Run it again to retry." : "Done. Customers get their tracking links within a minute.");
          }}
          onDeny={() => setNote("Told the assistant not to run the plan.")}
        />
      </div>
      <p className="min-h-[20px] max-w-[540px] text-pretty text-center text-[12.5px] text-mute" aria-live="polite">
        {note || "Tick email_customers to include it. The status update fails on the first run."}
      </p>
    </div>
  );
}
