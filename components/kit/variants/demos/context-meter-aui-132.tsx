"use client";

import { useState } from "react";
import { ContextTurns, type ContextTurn } from "@/components/kit/variants/context-meter-aui-132";

const START: ContextTurn[] = [
  { id: "sys", role: "system", label: "Astabyte workspace instructions", tokens: 3_200, pinned: true },
  { id: "u1", role: "user", label: "Why did churn go up in October?", tokens: 420, pinned: true },
  { id: "t1", role: "tool", label: "query_db churn_by_month", tokens: 6_800 },
  { id: "a1", role: "assistant", label: "Churn rose 0.6 points, mostly on Starter…", tokens: 1_900 },
  { id: "u2", role: "user", label: "Read the pricing sheet and compare", tokens: 260 },
  { id: "t2", role: "tool", label: "read_file pricing-2026.csv", tokens: 38_400 },
  { id: "t3", role: "tool", label: "search_docs “downgrade”", tokens: 12_600 },
  { id: "a2", role: "assistant", label: "Starter lost exports in September…", tokens: 2_700 },
  { id: "t4", role: "tool", label: "fetch_page astabyte.com/changelog", tokens: 21_300 },
];

export default function Demo() {
  const [turns, setTurns] = useState(START);
  const [last, setLast] = useState<string | null>(null);

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <ContextTurns
        turns={turns}
        max={128_000}
        onDrop={(id) => {
          setLast(turns.find((t) => t.id === id)?.label ?? null);
          setTurns((ts) => ts.filter((t) => t.id !== id));
        }}
      />
      <p className="flex min-h-8 items-center gap-2 text-[12.5px] text-mute" aria-live="polite">
        {last ? (
          <>
            Dropped “{last}”.
            <button
              type="button"
              onClick={() => {
                setTurns(START);
                setLast(null);
              }}
              className="h-7 rounded-[7px] px-2 font-medium text-ink outline-none hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Restore all
            </button>
          </>
        ) : (
          "Drop the heavy tool results to free room."
        )}
      </p>
    </div>
  );
}
