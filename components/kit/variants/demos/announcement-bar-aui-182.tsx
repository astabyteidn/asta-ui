"use client";

import { useState } from "react";
import { TrialBar } from "@/components/kit/variants/announcement-bar-aui-182";

const DAYS = [
  { v: 9, label: "9 days left" },
  { v: 2, label: "2 days left" },
  { v: 0, label: "Ended" },
];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [days, setDays] = useState(9);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div role="group" aria-label="Days left" className="flex flex-wrap justify-center gap-1 rounded-[9px] bg-paper-2 p-1">
        {DAYS.map((d) => (
          <button
            key={d.v}
            type="button"
            aria-pressed={days === d.v}
            onClick={() => {
              setDays(d.v);
              setNote("");
            }}
            className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink"
          >
            {d.label}
          </button>
        ))}
      </div>
      <div className="w-full max-w-[920px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]">
        <TrialBar
          key={days}
          daysLeft={days}
          onUpgrade={async () => {
            await wait(1000);
            setNote("Checkout would open here.");
          }}
          onSnooze={() => setNote("Snoozed until tomorrow. The chip opens it again.")}
        />
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="text-[14px] font-medium text-ink">Astabyte Studio</span>
          <span className="text-[12.5px] text-mute">Projects</span>
        </div>
        <ul className="divide-y divide-line px-5">
          {["Checkout redesign", "December pricing", "Partner portal"].map((p, i) => (
            <li key={p} className="flex items-center justify-between py-3 text-[13.5px]">
              <span className="text-ink">{p}</span>
              <span className="text-[12px] text-mute">{days <= 0 ? "Read-only" : `Edited ${i + 1} h ago`}</span>
            </li>
          ))}
        </ul>
        <p className="min-h-[38px] px-5 pb-4 pt-1 text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
