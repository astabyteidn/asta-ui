"use client";

import { useState } from "react";
import { IssueProperties, type IssueFields } from "@/components/kit/variants/properties-panel-aui-199";

const TASKS: [string, boolean][] = [
  ["Comparison table on mobile", true],
  ["Yearly toggle that remembers the choice", false],
  ["Seat price next to each plan", false],
];

export default function Demo() {
  const [fields, setFields] = useState<IssueFields>({ status: "In progress", assignee: "Nadia Rahma", priority: "High", labels: ["Design", "Web"], due: "2026-12-12", estimate: "3 points" });
  const [log, setLog] = useState("Changes save as you pick.");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[760px] grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[minmax(0,1fr)_300px]">
        <article className="min-w-0 rounded-[14px] bg-paper p-5 sm:p-6 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
          <p className="flex items-center gap-2 text-[12px] text-mute">
            <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 font-mono text-[11.5px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">AST-482</span>
            Web · opened by Rani Putri, 2 Dec
          </p>
          <h3 className="mt-3 text-balance text-[20px] font-medium tracking-[-0.02em] text-ink">Redesign the pricing page</h3>
          <p className="mt-2 text-pretty text-[13.5px] leading-relaxed text-ink-2">
            Move the plan comparison above the fold, add a yearly toggle that remembers the last choice and show seat prices next to each plan.
          </p>
          <ul className="mt-5 space-y-1 rounded-[10px] bg-paper-2 p-1.5 text-[13.5px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {TASKS.map(([t, done]) => (
              <li key={t} className={done ? "flex h-9 items-center gap-2.5 rounded-[8px] px-2.5 text-mute line-through" : "flex h-9 items-center gap-2.5 rounded-[8px] px-2.5"}>
                <span aria-hidden className={done ? "flex size-4 items-center justify-center rounded-full bg-brand text-on-brand" : "size-4 rounded-full shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_25%,transparent)]"}>
                  {done && (
                    <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m4.5 8.5 2.2 2.2 4.8-5.2" />
                    </svg>
                  )}
                </span>
                <span className="sr-only">{done ? "Done:" : "To do:"}</span>
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-5 flex items-center gap-2 text-[12px] text-mute" aria-live="polite">
            <span aria-hidden className="size-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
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
