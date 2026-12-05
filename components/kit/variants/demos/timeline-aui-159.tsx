"use client";

import { useState } from "react";
import { ActivityFeed, type ActivityItem } from "@/components/kit/variants/timeline-aui-159";

const START: ActivityItem[] = [
  { id: "a1", actor: "Nadia Rahma", kind: "comment", action: "commented", day: "Today", time: "10:42", body: "Pricing table looks right on mobile now. Can we ship it with Friday's release?" },
  { id: "a2", actor: "Dimas Arya", kind: "change", action: <>moved this to <b className="font-medium text-ink">In review</b></>, day: "Today", time: "09:15" },
  { id: "a3", actor: "Dimas Arya", kind: "attach", action: <>attached <b className="font-medium text-ink">pricing-mobile.png</b></>, day: "Today", time: "09:14" },
  { id: "a4", actor: "Rani Putri", kind: "change", action: <>set priority to <b className="font-medium text-ink">High</b></>, day: "Yesterday", time: "16:03" },
  { id: "a5", actor: "Rani Putri", kind: "comment", action: "commented", day: "Yesterday", time: "15:58", body: "The yearly toggle should remember the last choice." },
  { id: "a6", actor: "Bima Saputra", kind: "create", action: "opened this issue", day: "Mon 2 Dec", time: "11:20" },
];

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [items, setItems] = useState(START);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[520px] flex-col gap-3">
        <p className="px-1 text-[12.5px] text-mute">
          AST-482 · <span className="text-ink-2">Redesign the pricing page</span>
        </p>
        <ActivityFeed
          items={items}
          initialCount={4}
          onComment={async (text) => {
            await wait(500);
            const now = new Date();
            const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
            setItems((s) => [{ id: `c${s.length + 1}`, actor: "You", kind: "comment", action: "commented", day: "Today", time, body: text }, ...s]);
          }}
        />
      </div>
    </div>
  );
}
