"use client";

import { useState } from "react";
import { AssigneeAvatar } from "@/components/kit/variants/avatar-aui-094";

const PEOPLE = [
  { id: "nadia", name: "Nadia Rahma", detail: "Design" },
  { id: "dimas", name: "Dimas Arya", detail: "Engineering" },
  { id: "rani", name: "Rani Putri", detail: "Engineering" },
  { id: "sekar", name: "Sekar Ayu", detail: "Support" },
  { id: "bayu", name: "Bayu Pratama", detail: "Growth" },
];

const ISSUES = [
  { id: "AST-214", title: "Invoice PDF cuts off long company names", who: "dimas" },
  { id: "AST-218", title: "Add yearly toggle to the pricing page", who: "nadia" },
  { id: "AST-221", title: "Webhook retries stop after the third attempt", who: null },
  { id: "AST-225", title: "Reply to the Studio Lima support ticket", who: "sekar" },
];

export default function Demo() {
  const [who, setWho] = useState<Record<string, string | null>>(Object.fromEntries(ISSUES.map((i) => [i.id, i.who])));
  const open = Object.values(who).filter((v) => v === null).length;

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[580px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">This sprint</p>
            <p className="text-[12.5px] text-mute" aria-live="polite">
              {open === 0 ? "Everything has an owner" : `${open} without an owner`}
            </p>
          </div>
          <AssigneeAvatar people={PEOPLE} defaultValue="rani" label="Sprint lead" showName align="end" />
        </div>
        <ul className="divide-y divide-line">
          {ISSUES.map((i) => (
            <li key={i.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <span className="w-[58px] shrink-0 text-[12px] tabular-nums text-mute">{i.id}</span>
              <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink">{i.title}</span>
              <AssigneeAvatar people={PEOPLE} value={who[i.id]} onChange={(v) => setWho((w) => ({ ...w, [i.id]: v }))} align="end" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
