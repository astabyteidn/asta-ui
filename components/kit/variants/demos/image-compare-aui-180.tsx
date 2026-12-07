"use client";

import { useState } from "react";
import { WipeCompare } from "@/components/kit/variants/image-compare-aui-180";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const WELL = "rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

const STATS = [
  { label: "Varnish removed", value: "6", unit: "layers" },
  { label: "Time on bench", value: "11", unit: "weeks" },
];

export default function Demo() {
  const [pos, setPos] = useState(45);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`grid w-full max-w-[660px] grid-cols-[minmax(0,1fr)] items-center gap-6 p-5 sm:grid-cols-[minmax(0,280px)_minmax(0,1fr)] sm:p-6 ${CARD}`}>
        <WipeCompare value={pos} onValueChange={setPos} label="Compare before and after cleaning" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
              Restored
            </span>
            <span className="font-mono text-[11.5px] text-mute">CR-0412</span>
          </div>
          <h3 className="mt-3 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Hilltop with parasol</h3>
          <p className="mt-1.5 text-pretty text-[13.5px] leading-relaxed text-ink-2">
            Six layers of yellowed varnish lifted over eleven weeks. Drag the bar to watch the sky return to its first blue.
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-2">
            {STATS.map((s) => (
              <div key={s.label} className={`p-3 ${WELL}`}>
                <dt className="text-[12px] text-mute">{s.label}</dt>
                <dd className="mt-1.5 flex items-baseline gap-1">
                  <span className="text-[28px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">{s.value}</span>
                  <span className="text-[12px] text-mute">{s.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
              SW
            </span>
            <p className="min-w-0 text-[12px] text-mute">
              <span className="font-medium text-ink-2">Sari Wulandari</span> · Lead conservator
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
