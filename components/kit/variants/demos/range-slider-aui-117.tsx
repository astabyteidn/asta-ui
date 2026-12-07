"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { HistogramRangeSlider, type HistogramRange } from "@/components/kit/variants/range-slider-aui-117";

// Nightly prices in thousands of rupiah: most stays are cheap, a long tail of villas.
const PRICES = Array.from({ length: 420 }, (_, i) => {
  const a = Math.sin(i * 91.17) * 24634.63;
  const r = a - Math.floor(a);
  return Math.round(180 + Math.pow(r, 2.2) * 2900);
});

export default function Demo() {
  const [range, setRange] = useState<HistogramRange>([400, 1500]);
  const [applied, setApplied] = useState<HistogramRange>([400, 1500]);
  const count = PRICES.filter((p) => p >= range[0] && p <= range[1]).length;

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[440px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <p className="text-[12px] font-medium text-mute">Filters</p>
          <span className="whitespace-nowrap rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Bali · 12–15 Jan</span>
        </div>
        <div className="px-5 pb-6 pt-3 sm:px-6">
          <HistogramRangeSlider values={PRICES} min={0} max={3200} step={50} value={range} onChange={setRange} />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-6">
          <span className="min-w-0 text-[12px] tabular-nums text-mute">
            Applied: Rp {applied[0]}k – {applied[1]}k
          </span>
          <Button disabled={count === 0} onClick={() => setApplied(range)} className="tabular-nums">
            {count === 0 ? "No stays in range" : `Show ${count} stays`}
          </Button>
        </div>
      </div>
    </div>
  );
}
