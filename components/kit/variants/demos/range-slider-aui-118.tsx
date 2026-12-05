"use client";

import { useState } from "react";
import { TimeWindowSlider, type TimeWindow } from "@/components/kit/variants/range-slider-aui-118";

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export default function Demo() {
  const [win, setWin] = useState<TimeWindow>([120, 270]);
  const [saved, setSaved] = useState<TimeWindow | null>(null);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="border-b border-line px-5 py-3.5">
          <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Database upgrade · Postgres 18</p>
          <p className="mt-0.5 text-[12.5px] text-mute">Astabyte API is read-only while the upgrade runs. Pick a quiet window.</p>
        </div>
        <div className="p-5">
          <TimeWindowSlider value={win} onChange={setWin} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5">
          <p className="text-[12.5px] text-mute" aria-live="polite">
            {saved ? `Scheduled for Sun 8 Dec, ${hhmm(saved[0])}–${hhmm(saved[1])} WIB.` : "Not scheduled yet."}
          </p>
          <button
            type="button"
            onClick={() => setSaved(win)}
            className="h-10 rounded-[8px] bg-ink px-4 text-[14px] font-medium text-paper outline-none transition-[opacity,transform] duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            Schedule upgrade
          </button>
        </div>
      </div>
    </div>
  );
}
