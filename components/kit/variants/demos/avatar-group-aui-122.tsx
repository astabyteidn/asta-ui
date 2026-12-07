"use client";

import { useState } from "react";
import { AssigneeStack, type Assignee } from "@/components/kit/variants/avatar-group-aui-122";

const TEAM: Assignee[] = [
  { id: "rani", name: "Rani Putri", team: "Design" },
  { id: "dimas", name: "Dimas Arya", team: "Engineering" },
  { id: "nadia", name: "Nadia Halim", team: "Product" },
  { id: "bayu", name: "Bayu Pratama", team: "Engineering" },
  { id: "sekar", name: "Sekar Ayu", team: "Support" },
  { id: "galih", name: "Galih Saputra", team: "Engineering" },
];

const TASKS = [
  { id: "AST-214", title: "Move checkout to the new payment sheet", status: "In progress", start: ["dimas", "rani", "bayu", "galih"] },
  { id: "AST-215", title: "Write the December pricing FAQ", status: "To do", start: ["nadia"] },
  { id: "AST-216", title: "Reply to invoices stuck in review", status: "To do", start: [] as string[] },
];

export default function Demo() {
  const [owners, setOwners] = useState<Record<string, string[]>>(() => Object.fromEntries(TASKS.map((t) => [t.id, t.start])));
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 pt-10 sm:p-8 sm:pt-14">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Sprint 48</h3>
            <p className="mt-0.5 text-[13px] text-mute">2–13 Dec · Checkout team</p>
          </div>
          <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">3 tasks</span>
        </div>
        <ul className="mt-3 px-2 pb-2 sm:px-3">
          {TASKS.map((t) => (
            <li key={t.id} className="flex min-h-[60px] items-center gap-3 rounded-[10px] px-3 py-2.5 transition-[background-color] duration-150 hover:bg-paper-2/70">
              <div className="min-w-0 flex-1">
                <p className="text-pretty text-[13.5px] font-medium leading-snug tracking-[-0.01em] text-ink">{t.title}</p>
                <p className="mt-1 flex items-center gap-2 text-[12px] text-mute">
                  <span className="font-mono text-[11.5px]">{t.id}</span>
                  <span className={t.status === "In progress" ? "inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand" : "inline-flex items-center gap-1.5 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"}>
                    <span aria-hidden className={t.status === "In progress" ? "h-1.5 w-1.5 rounded-full bg-brand" : "h-1.5 w-1.5 rounded-full shadow-[inset_0_0_0_1.5px_var(--color-mute)]"} />
                    {t.status}
                  </span>
                </p>
              </div>
              <AssigneeStack
                people={TEAM}
                me="nadia"
                value={owners[t.id]}
                onChange={(ids) => {
                  setOwners((o) => ({ ...o, [t.id]: ids }));
                  setNote(`${t.id}: ${ids.length ? `${ids.length} assigned` : "nobody assigned"}.`);
                }}
                label={`Assignees for ${t.id}`}
                align="end"
              />
            </li>
          ))}
        </ul>
        <p className="min-h-[44px] border-t border-line px-5 py-3 text-[12px] text-mute sm:px-6" aria-live="polite">
          {note || "Open a stack to add or remove people. You are Nadia."}
        </p>
      </div>
    </div>
  );
}
