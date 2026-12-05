"use client";

import { useState } from "react";
import { IssueProperties, type IssueFields } from "@/components/kit/variants/properties-panel-aui-199";

export default function Demo() {
  const [fields, setFields] = useState<IssueFields>({ status: "In progress", assignee: "Nadia Rahma", priority: "High", labels: ["Design", "Web"], due: "2026-12-12", estimate: "3 points" });
  const [log, setLog] = useState("Changes save as you pick.");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[760px] gap-4 sm:grid-cols-[1fr_300px]">
        <article className="rounded-[14px] bg-paper p-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
          <p className="text-[12px] font-medium text-mute">AST-482</p>
          <h3 className="mt-1 text-[18px] font-medium tracking-[-0.015em] text-ink">Redesign the pricing page</h3>
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">
            Move the plan comparison above the fold, add a yearly toggle that remembers the last choice and show seat prices next to each plan.
          </p>
          <ul className="mt-4 space-y-1.5 text-[13px] text-ink-2">
            <li>✓ Comparison table on mobile</li>
            <li>○ Yearly toggle</li>
            <li>○ Seat price per plan</li>
          </ul>
          <p className="mt-5 border-t border-line pt-3 text-[12.5px] text-mute" aria-live="polite">
            {log}
          </p>
        </article>
        <IssueProperties
          value={fields}
          onChange={(patch, next) => {
            setFields(next);
            const [k, val] = Object.entries(patch)[0] ?? [];
            setLog(`Saved ${k}: ${Array.isArray(val) ? val.join(", ") || "none" : (val ?? "none")}.`);
          }}
          className="max-w-none"
        />
      </div>
    </div>
  );
}
