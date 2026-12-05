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
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]">
        <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
          <h3 className="text-[14px] font-medium text-ink">Sprint 48</h3>
          <span className="text-[12px] text-mute">3 tasks</span>
        </div>
        <ul>
          {TASKS.map((t) => (
            <li key={t.id} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0 sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] text-ink">{t.title}</p>
                <p className="mt-0.5 text-[12px] text-mute">
                  {t.id} · {t.status}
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
              />
            </li>
          ))}
        </ul>
        <p className="min-h-[40px] border-t border-line px-4 py-2.5 text-[12.5px] text-mute sm:px-5" aria-live="polite">
          {note || "Open a stack to add or remove people. You are Nadia."}
        </p>
      </div>
    </div>
  );
}
