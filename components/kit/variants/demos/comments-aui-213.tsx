"use client";

import { MarginComments } from "@/components/kit/variants/comments-aui-213";

const PARAGRAPHS = [
  { id: "p1", text: "Astabyte Studio now bills by the seat and by usage. Every plan includes 5,000 render minutes a month, and extra minutes cost Rp 90 each." },
  { id: "p2", text: "Workspaces on the old Team plan move to Studio on 1 January. Their price stays the same for the first twelve months." },
  { id: "p3", text: "Invoices go out on the first of each month. Cards are charged three days later, so there is time to fix a wrong billing address." },
];

const THREADS = [
  {
    id: "t1",
    paragraphId: "p1",
    notes: [
      { id: "n1", author: "Dimas Arya", time: "2h", body: "Is 5,000 per workspace or per seat? Support will get this question a lot." },
      { id: "n2", author: "Nadia Rahma", time: "1h", body: "Per workspace. I'll say that in the sentence." },
    ],
  },
  {
    id: "t2",
    paragraphId: "p2",
    notes: [{ id: "n3", author: "Sekar Ayu", time: "45m", body: "Can we link the migration guide here?" }],
  },
  {
    id: "t3",
    paragraphId: "p3",
    resolved: true,
    notes: [{ id: "n4", author: "Rani Putri", time: "Yesterday", body: "Three days or three business days?" }],
  },
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <MarginComments className="max-w-[820px]" title="Pricing update · Draft 3" paragraphs={PARAGRAPHS} defaultThreads={THREADS} currentUser="Nadia Rahma" />
    </div>
  );
}
