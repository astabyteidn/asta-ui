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
      <div className="w-full max-w-[480px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="border-b border-line p-5">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Labels</p>
          <p className="mt-1 text-[13px] text-ink-2">Astabyte Web · used on issues and pull requests</p>
        </div>
        <ul className="divide-y divide-line">
          {labels.map((l, i) => (
            <li key={l.name} className="flex items-center justify-between gap-3 px-5 py-3">
              <LabelColorPicker
                label={l.name}
                value={l.color}
                onValueChange={(hex, c) => {
                  setLabels((all) => all.map((x, j) => (j === i ? { ...x, color: hex } : x)));
                  setNote(`“${l.name}” is now ${c.name}.`);
                }}
              />
              <span className="text-[12.5px] tabular-nums text-mute">{l.issues} open</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2 border-t border-line p-5">
          <span className="text-[12px] text-mute">Preview on an issue:</span>
          {labels.slice(0, 3).map((l) => (
            <LabelChip key={l.name} label={l.name} color={l.color} />
          ))}
        </div>
        <p className="min-h-[18px] px-5 pb-4 text-[12.5px] text-ink-2" aria-live="polite">
          {note || `${LABEL_COLORS.length} named colours. Pick a chip to recolour it.`}
        </p>
      </div>
    </div>
  );
}
