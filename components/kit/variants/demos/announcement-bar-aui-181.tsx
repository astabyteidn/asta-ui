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
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div role="group" aria-label="Simulate" className="flex flex-wrap justify-center gap-1 rounded-[9px] bg-paper-2 p-1">
        {PHASES.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={phase.id === p.id}
            onClick={() => pick(p)}
            className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink"
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="w-full max-w-[920px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]">
        {base === null && <div aria-hidden className="h-[45px] bg-ink" />}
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
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="text-[14px] font-medium text-ink">Astabyte</span>
          <span className="text-[12.5px] text-mute">Dashboard</span>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-3">
          {[
            ["Requests today", "182,400"],
            ["Error rate", "0.04%"],
            ["Open incidents", "None"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[10px] bg-paper-2/70 px-3.5 py-3">
              <p className="text-[12px] text-mute">{k}</p>
              <p className="mt-1 text-[18px] tabular-nums tracking-[-0.01em] text-ink">{v}</p>
            </div>
          ))}
        </div>
        <p className="min-h-[38px] px-5 pb-4 text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
