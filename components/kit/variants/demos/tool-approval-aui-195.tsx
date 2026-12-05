"use client";

import { useState } from "react";
import { ToolPlanApproval } from "@/components/kit/variants/tool-approval-aui-195";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [runs, setRuns] = useState(0);
  const [note, setNote] = useState("");
  return (
    <div className="flex min-h-[460px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <div className="w-full max-w-[540px]">
        <div className="mb-3 ml-auto w-fit max-w-[85%] rounded-[12px] bg-ink px-3.5 py-2 text-[13.5px] text-paper">Ship everything from last week that&apos;s already paid.</div>
        <ToolPlanApproval
          onRunStep={async (s) => {
            await wait(s.tool === "query_orders" ? 600 : 900);
            if (s.tool === "update_status" && runs === 0) throw new Error("Order AB-2291 is locked by a refund in progress.");
          }}
          onFinish={(r) => {
            setRuns((n) => n + 1);
            setNote(r.s3 === "failed" ? "Labels are ready. Status update failed on one order, run it again to retry." : "Done. Customers get their tracking links within a minute.");
          }}
          onDeny={() => setNote("Told the assistant not to run the plan.")}
        />
      </div>
      <p className="min-h-[20px] max-w-[540px] text-center text-[12.5px] text-mute" aria-live="polite">
        {note || "Tick “email_customers” to include it. The status update fails on the first run."}
      </p>
    </div>
  );
}
