"use client";

import { useState } from "react";
import { CancelFlow, type CancelPlan } from "@/components/kit/cancel-flow";
import { SegmentedControl } from "@/components/kit/segmented-control";

const PLAN: CancelPlan = { name: "Astabyte Pro", price: 96, seats: 8, accessUntil: "Jan 4, 2027" };

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const VIEWS = ["Flow", "Cancel fails", "Done", "Loading"] as const;

export default function CancelFlowDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Flow");
  const [run, setRun] = useState(0);

  return (
    <div className="flex min-h-[640px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <CancelFlow
        key={`${view}-${run}`}
        plan={PLAN}
        loading={view === "Loading"}
        defaultStep={view === "Done" ? "done" : "reason"}
        onAcceptOffer={() => wait(700)}
        onCancel={async () => {
          await wait(900);
          if (view === "Cancel fails") throw new Error("Network");
        }}
        onResubscribe={() => wait(700)}
        onExport={() => wait(800)}
        onKeep={() => setRun((n) => n + 1)}
        className="max-w-[560px]"
      />
      <SegmentedControl
        size="sm"
        label="Preview state"
        segments={VIEWS.map((v) => ({ value: v, label: v }))}
        value={view}
        onChange={(v) => {
          setView(v as typeof view);
          setRun((n) => n + 1);
        }}
      />
    </div>
  );
}
