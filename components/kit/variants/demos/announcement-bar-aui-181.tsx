"use client";

import { useEffect, useState } from "react";
import { MaintenanceBar } from "@/components/kit/variants/announcement-bar-aui-181";

const MIN = 60_000;
const PHASES = [
  { id: "soon", label: "Starts soon", from: 2 * MIN + 5000, to: 62 * MIN },
  { id: "later", label: "Next week", from: 6 * 1440 * MIN + 135 * MIN, to: 6 * 1440 * MIN + 195 * MIN },
  { id: "during", label: "In progress", from: -10 * MIN, to: 50 * MIN },
  { id: "after", label: "Finished", from: -70 * MIN, to: -10 * MIN },
] as const;

const STATS = [
  { label: "Requests today", value: "182.400", note: "↑ 6,2% vs kemarin" },
  { label: "Error rate", value: "0,04%", note: "↓ 0,01 pts this week" },
  { label: "Open incidents", value: "0", note: "Last one 12 Nov" },
];

export default function Demo() {
  const [phase, setPhase] = useState<(typeof PHASES)[number]>(PHASES[0]);
  // Times are set on click, relative to the moment you pick a phase.
  const [base, setBase] = useState<number | null>(null);
  const [hidden, setHidden] = useState(false);
  const [note, setNote] = useState("");

  const pick = (p: (typeof PHASES)[number]) => {
    setPhase(p);
    setBase(() => Date.now());
    setHidden(false);
    setNote("");
  };
  // Times are relative to the viewer's clock, so the first pick happens after mount.
  useEffect(() => {
    const t = setTimeout(() => setBase(Date.now()), 0);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-5 p-5 sm:p-8">
      <div role="group" aria-label="Simulate" className="flex flex-wrap justify-center gap-0.5 rounded-[10px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {PHASES.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={phase.id === p.id}
            onClick={() => pick(p)}
            className="h-7 rounded-[7px] px-3 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="w-full max-w-[920px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        {base === null && <div aria-hidden className="h-[49px] bg-ink" />}
        {!hidden && base !== null && (
          <MaintenanceBar
            key={`${phase.id}-${base}`}
            start={base + phase.from}
            end={base + phase.to}
            onAddToCalendar={() => setNote("Calendar file ready. In your app this downloads maintenance.ics.")}
            onDismiss={() => {
              setHidden(true);
              setNote("Dismissed. Pick a phase to bring it back.");
            }}
          />
        )}
        <div className="flex h-14 items-center justify-between gap-3 border-b border-line px-5 sm:px-6">
          <span className="flex items-center gap-2.5">
            <span aria-hidden className="grid h-7 w-7 place-items-center rounded-[7px] bg-ink text-[11px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">
              A
            </span>
            <span className="text-[15px] font-medium tracking-[-0.015em] text-ink">Astabyte</span>
          </span>
          <nav aria-label="Sections" className="flex items-center gap-1 text-[13px]">
            <span className="rounded-[7px] bg-paper-2 px-2.5 py-1 font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Overview</span>
            <span className="px-2.5 py-1 text-mute max-sm:hidden">Logs</span>
            <span className="px-2.5 py-1 text-mute max-sm:hidden">Billing</span>
          </nav>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 p-5 sm:grid-cols-3 sm:p-6">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-[10px] bg-paper-2 px-4 py-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <p className="text-[12px] text-mute">{s.label}</p>
              <p className="mt-2 text-[28px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">{s.value}</p>
              <p className="mt-2 text-[12px] tabular-nums text-mute">{s.note}</p>
            </div>
          ))}
        </div>
        <p className="min-h-[40px] px-5 pb-5 text-[12.5px] text-mute sm:px-6" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
