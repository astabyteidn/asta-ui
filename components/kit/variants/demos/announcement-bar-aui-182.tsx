"use client";

import { useState } from "react";
import { TrialBar } from "@/components/kit/variants/announcement-bar-aui-182";

const DAYS = [
  { v: 9, label: "9 days left" },
  { v: 2, label: "2 days left" },
  { v: 0, label: "Ended" },
];
const PROJECTS = [
  { name: "Checkout redesign", short: "CR", owner: "Rani Putri", edited: "1 h ago" },
  { name: "December pricing", short: "DP", owner: "Dimas Arya", edited: "3 h ago" },
  { name: "Partner portal", short: "PP", owner: "Nadia Lestari", edited: "Yesterday" },
];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [days, setDays] = useState(9);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-5 p-5 sm:p-8">
      <div role="group" aria-label="Days left" className="flex flex-wrap justify-center gap-0.5 rounded-[10px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {DAYS.map((d) => (
          <button
            key={d.v}
            type="button"
            aria-pressed={days === d.v}
            onClick={() => {
              setDays(d.v);
              setNote("");
            }}
            className="h-7 rounded-[7px] px-3 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
          >
            {d.label}
          </button>
        ))}
      </div>
      <div className="w-full max-w-[920px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <TrialBar
          key={days}
          daysLeft={days}
          onUpgrade={async () => {
            await wait(1000);
            setNote("Checkout would open here.");
          }}
          onSnooze={() => setNote("Snoozed until tomorrow. The chip opens it again.")}
        />
        <div className="flex h-14 items-center justify-between gap-3 px-5 sm:px-6">
          <span className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-[7px] bg-ink text-[11px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">
              AS
            </span>
            <span className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">Astabyte Studio</span>
          </span>
          <span className="text-[13px] text-mute">
            <span className="tabular-nums">3</span> projects
          </span>
        </div>
        <ul className="px-3 sm:px-4">
          {PROJECTS.map((p) => (
            <li key={p.name} className="flex min-h-[48px] items-center gap-3 rounded-[10px] px-2 transition-[background-color] duration-150 hover:bg-paper-2/70">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                {p.short}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-medium text-ink">{p.name}</span>
                <span className="block truncate text-[12px] text-mute">{p.owner}</span>
              </span>
              {days <= 0 ? (
                <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                  Read-only
                </span>
              ) : (
                <span className="shrink-0 text-[12px] tabular-nums text-mute">{p.edited}</span>
              )}
            </li>
          ))}
        </ul>
        <p className="min-h-[44px] px-5 pb-5 pt-2 text-[12.5px] text-mute sm:px-6" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
