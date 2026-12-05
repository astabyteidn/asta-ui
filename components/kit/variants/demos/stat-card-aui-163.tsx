"use client";

import { useState } from "react";
import { GoalStatCard } from "@/components/kit/variants/stat-card-aui-163";

const GOALS = [250_000_000, 180_000_000, 300_000_000];

export default function Demo() {
  const [g, setG] = useState(0);
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[760px] grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <GoalStatCard key={g} target={GOALS[g]} onEditGoal={() => setG((g + 1) % GOALS.length)} />
        <GoalStatCard label="New workspaces" value={340} target={600} elapsed={19} total={31} format={{ maximumFractionDigits: 0 }} locale="en-US" />
      </div>
    </div>
  );
}
