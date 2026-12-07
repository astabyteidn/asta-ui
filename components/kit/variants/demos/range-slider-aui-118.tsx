"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { TimeWindowSlider, type TimeWindow } from "@/components/kit/variants/range-slider-aui-118";

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export default function Demo() {
  const [win, setWin] = useState<TimeWindow>([120, 270]);
  const [saved, setSaved] = useState<TimeWindow | null>(null);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-start gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <ellipse cx="8" cy="4" rx="5" ry="1.8" />
              <path d="M3 4v8c0 1 2.2 1.8 5 1.8s5-.8 5-1.8V4M3 8c0 1 2.2 1.8 5 1.8S13 9 13 8" />
            </svg>
          </span>
          <div className="min-w-0">
            <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Database upgrade · Postgres 18</h3>
            <p className="mt-0.5 text-pretty text-[13px] text-mute">The Astabyte API is read-only while it runs. Pick a quiet window.</p>
          </div>
        </div>
        <div className="px-5 pb-6 pt-6 sm:px-6">
          <TimeWindowSlider value={win} onChange={setWin} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-6">
          <p className="text-[12px] tabular-nums text-mute" aria-live="polite">
            {saved ? `Scheduled for Sun 8 Dec, ${hhmm(saved[0])}–${hhmm(saved[1])} WIB.` : "Not scheduled yet."}
          </p>
          <Button onClick={() => setSaved(win)}>Schedule upgrade</Button>
        </div>
      </div>
    </div>
  );
}
