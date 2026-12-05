"use client";

import { IssueActivity, type IssueActivityItem } from "@/components/kit/variants/comments-aui-214";

const ITEMS: IssueActivityItem[] = [
  { type: "event", id: "e1", kind: "status", actor: "Sekar Ayu", text: "opened this from support ticket #4821", time: "3d" },
  {
    type: "comment",
    id: "c1",
    author: "Sekar Ayu",
    time: "3d",
    body: "Studio Lima can't check out on the Studio plan. The card form says “Billing address required” even after they fill it in.",
    reactions: { "👀": ["Dimas Arya", "Rani Putri"] },
  },
  { type: "event", id: "e2", kind: "assign", actor: "Nadia Rahma", text: "assigned Dimas Arya", time: "2d" },
  { type: "event", id: "e3", kind: "label", actor: "Nadia Rahma", text: "added the Billing and Bug labels", time: "2d" },
  { type: "event", id: "e4", kind: "status", actor: "Dimas Arya", text: "moved this to In progress", time: "1d" },
  { type: "event", id: "e5", kind: "link", actor: "Dimas Arya", text: "linked pull request #612", time: "5h" },
  {
    type: "comment",
    id: "c2",
    author: "Dimas Arya",
    time: "4h",
    body: "Found it. Postal codes with a leading zero were dropped before validation. The fix is in #612 and on staging now.",
    reactions: { "🎉": ["Sekar Ayu"], "👍": ["Nadia Rahma", "Rani Putri"] },
  },
  { type: "event", id: "e6", kind: "status", actor: "Rani Putri", text: "moved this to In review", time: "2h" },
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[620px]">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[12px] text-mute">AST-221</span>
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
            In review
          </span>
          <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Billing</span>
          <p className="mt-1 w-full text-balance text-[18px] font-medium tracking-[-0.02em] text-ink">Checkout rejects billing addresses with a leading zero</p>
        </div>
        <IssueActivity defaultItems={ITEMS} currentUser="Nadia Rahma" />
      </div>
    </div>
  );
}
