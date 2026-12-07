"use client";

import { useState } from "react";
import { AssigneeAvatar } from "@/components/kit/variants/avatar-aui-094";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

const PEOPLE = [
  { id: "nadia", name: "Nadia Rahma", detail: "Design" },
  { id: "dimas", name: "Dimas Arya", detail: "Engineering" },
  { id: "rani", name: "Rani Putri", detail: "Engineering" },
  { id: "sekar", name: "Sekar Ayu", detail: "Support" },
  { id: "bayu", name: "Bayu Pratama", detail: "Growth" },
];

const ISSUES = [
  { id: "AST-214", title: "Invoice PDF cuts off long company names", who: "dimas", state: "doing" },
  { id: "AST-218", title: "Add a yearly toggle to the pricing page", who: "nadia", state: "todo" },
  { id: "AST-221", title: "Webhook retries stop after the third attempt", who: null, state: "todo" },
  { id: "AST-225", title: "Reply to the Studio Lima support ticket", who: "sekar", state: "done" },
] as const;

function StateIcon({ state }: { state: "todo" | "doing" | "done" }) {
  return (
    <svg viewBox="0 0 16 16" className={`h-4 w-4 shrink-0 ${state === "todo" ? "text-mute" : state === "doing" ? "text-brand" : "text-ink"}`} fill="none" aria-label={state === "todo" ? "To do" : state === "doing" ? "In progress" : "Done"} role="img">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray={state === "todo" ? "2.4 2" : undefined} />
      {state === "doing" && <path d="M8 4a4 4 0 0 1 0 8Z" fill="currentColor" />}
      {state === "done" && <path d="m5.5 8.2 1.8 1.8 3.4-3.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

export default function Demo() {
  const [who, setWho] = useState<Record<string, string | null>>(Object.fromEntries(ISSUES.map((i) => [i.id, i.who])));
  const open = Object.values(who).filter((v) => v === null).length;

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[580px] ${CARD}`}>
        <div className="flex items-start justify-between gap-3 p-5 pb-3 sm:p-6 sm:pb-3">
          <div className="min-w-0">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Sprint 42</p>
            <p className="mt-0.5 text-[13px] text-mute" aria-live="polite">
              2–13 Dec · {open === 0 ? "every issue has an owner" : `${open} without an owner`}
            </p>
          </div>
          <AssigneeAvatar people={PEOPLE} defaultValue="rani" label="Sprint lead" showName align="end" />
        </div>
        <ul className="px-2 pb-2 sm:px-3 sm:pb-3">
          {ISSUES.map((i) => (
            <li key={i.id} className="flex min-h-[52px] items-center gap-3 rounded-[10px] px-3 py-2 transition-[background-color] duration-150 hover:bg-paper-2/70">
              <StateIcon state={i.state} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[13.5px] leading-snug text-ink">{i.title}</span>
                <span className="font-mono text-[11.5px] text-mute">{i.id}</span>
              </span>
              <AssigneeAvatar people={PEOPLE} value={who[i.id]} onChange={(v) => setWho((w) => ({ ...w, [i.id]: v }))} align="end" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
