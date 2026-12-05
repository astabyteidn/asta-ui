"use client";

import { useState } from "react";
import { StagedRollout, type RolloutEvent } from "@/components/kit/variants/feature-flags-aui-079";

const STAGES = [1, 5, 25, 50, 100];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [stage, setStage] = useState(2);
  const [history, setHistory] = useState<RolloutEvent[]>([
    { who: "Rani Putri", what: "Promoted to 25%", when: "Today 10:12" },
    { who: "Dimas Arya", what: "Promoted to 5%", when: "Yesterday 16:40" },
    { who: "Dimas Arya", what: "Started at 1%", when: "Mon 09:05" },
  ]);
  // More users on the flag, slightly more errors: at 50% it crosses the guardrail.
  const errorRate = [0.12, 0.18, 0.21, 1.12, 0.94][stage];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <StagedRollout
        stage={stage}
        stages={STAGES}
        health={{ errorRate, p95: 290 + stage * 14 }}
        history={history}
        onStageChange={async (next) => {
          await wait(700);
          setHistory((h) => [{ who: "You", what: `${next > stage ? "Promoted" : "Rolled back"} to ${STAGES[next]}%`, when: "Just now" }, ...h].slice(0, 4));
          setStage(next);
        }}
      />
    </div>
  );
}
