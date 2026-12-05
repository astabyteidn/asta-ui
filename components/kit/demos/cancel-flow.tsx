"use client";

import { useState } from "react";
import { CancelFlow, type CancelPlan } from "@/components/kit/cancel-flow";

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
      <div role="group" aria-label="Preview state" className="flex flex-wrap justify-center gap-1 rounded-lg bg-paper-2 p-1">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => {
              setView(v);
              setRun((n) => n + 1);
            }}
            className="h-7 rounded-md px-2.5 text-[12.5px] text-mute outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
