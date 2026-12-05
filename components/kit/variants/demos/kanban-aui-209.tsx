"use client";

import { useState } from "react";
import { SwimlaneBoard, type LaneCard } from "@/components/kit/variants/kanban-aui-209";

const CARDS: LaneCard[] = [
  { id: "c1", ref: "AST-41", title: "Empty state for the files view", col: "todo", lane: "rani", tag: "Design" },
  { id: "c2", ref: "AST-44", title: "Shortcut sheet behind the ? key", col: "doing", lane: "rani" },
  { id: "c3", ref: "AST-38", title: "Retry failed video exports", col: "doing", lane: "dimas", tag: "Bug" },
  { id: "c4", ref: "AST-35", title: "Signed upload URLs for R2", col: "review", lane: "dimas" },
  { id: "c5", ref: "AST-47", title: "Invoice PDF in Bahasa Indonesia", col: "todo", lane: "nadia", tag: "Billing" },
  { id: "c6", ref: "AST-30", title: "Seat count on the team page", col: "done", lane: "nadia" },
  { id: "c7", ref: "AST-46", title: "Dark mode for the editor rulers", col: "todo", lane: "dimas" },
];

export default function Demo() {
  const [last, setLast] = useState("Drag a card, or focus one and press Shift + arrows.");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <div className="w-full max-w-[900px]">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[15px] font-medium text-ink">Sprint 24 · Astabyte Canvas</h3>
          <p className="text-[12.5px] text-mute">Ends Friday, 12 Dec</p>
        </div>
        <SwimlaneBoard
          columns={[
            { id: "todo", title: "To do" },
            { id: "doing", title: "In progress" },
            { id: "review", title: "In review" },
            { id: "done", title: "Done" },
          ]}
          lanes={[
            { id: "rani", name: "Rani Putri", initials: "RP" },
            { id: "dimas", name: "Dimas Arya", initials: "DA" },
            { id: "nadia", name: "Nadia Lestari", initials: "NL" },
          ]}
          defaultCards={CARDS}
          onChange={(cards) => setLast(`${cards.filter((c) => c.col === "done").length} of ${cards.length} cards done.`)}
        />
        <p className="mt-2 text-[12.5px] text-mute" aria-hidden>
          {last}
        </p>
      </div>
    </div>
  );
}
