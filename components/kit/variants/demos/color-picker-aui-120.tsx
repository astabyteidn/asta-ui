"use client";

import { useState } from "react";
import { LABEL_COLORS, LabelChip, LabelColorPicker } from "@/components/kit/variants/color-picker-aui-120";

const START = [
  { name: "Design", color: "#2f54eb", issues: 24 },
  { name: "Bug", color: "#3f3f46", issues: 11 },
  { name: "Docs", color: "#7c5cd6", issues: 7 },
  { name: "Billing", color: "#3b82c4", issues: 15 },
];

export default function Demo() {
  const [labels, setLabels] = useState(START);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[480px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Labels</h3>
            <p className="mt-0.5 text-pretty text-[13px] text-mute">Astabyte Web · on issues and pull requests</p>
          </div>
          <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{labels.length} labels</span>
        </div>
        <div className="mx-5 mt-4 flex justify-between px-2 text-[12px] text-mute sm:mx-6">
          <span>Label</span>
          <span>Open issues</span>
        </div>
        <ul className="mt-1 px-3 sm:px-4">
          {labels.map((l, i) => (
            <li key={l.name} className="flex min-h-12 items-center justify-between gap-3 rounded-[10px] px-2 transition-[background-color] duration-150 hover:bg-paper-2/70 sm:px-4">
              <LabelColorPicker
                label={l.name}
                value={l.color}
                onValueChange={(hex, c) => {
                  setLabels((all) => all.map((x, j) => (j === i ? { ...x, color: hex } : x)));
                  setNote(`“${l.name}” is now ${c.name}.`);
                }}
              />
              <span className="whitespace-nowrap text-[13px] tabular-nums text-ink-2">{l.issues}</span>
            </li>
          ))}
        </ul>
        <div className="mx-5 mt-4 flex flex-wrap items-center gap-2 rounded-[10px] bg-paper-2 p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:mx-6">
          <span className="mr-1 text-[12px] text-mute">Preview on an issue</span>
          {labels.slice(0, 3).map((l) => (
            <LabelChip key={l.name} label={l.name} color={l.color} />
          ))}
        </div>
        <p className="min-h-[18px] px-5 pb-5 pt-3 text-[12px] text-mute sm:px-6 sm:pb-6" aria-live="polite">
          {note || `${LABEL_COLORS.length} named colours. Pick a chip to recolour it.`}
        </p>
      </div>
    </div>
  );
}
