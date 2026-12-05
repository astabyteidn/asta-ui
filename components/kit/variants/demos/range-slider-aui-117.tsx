"use client";

import { useState } from "react";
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
      <div className="w-full max-w-[440px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Filters · Bali, 12–15 Jan</p>
        </div>
        <div className="p-5">
          <HistogramRangeSlider values={PRICES} min={0} max={3200} step={50} value={range} onChange={setRange} />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5">
          <span className="text-[12.5px] text-mute">
            Applied: Rp {applied[0]}k – {applied[1]}k
          </span>
          <button
            type="button"
            disabled={count === 0}
            onClick={() => setApplied(range)}
            className="h-10 rounded-[8px] bg-ink px-4 text-[14px] font-medium text-paper outline-none transition-[opacity,transform] duration-150 active:scale-[0.98] disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            {count === 0 ? "No stays in range" : `Show ${count} stays`}
          </button>
        </div>
      </div>
    </div>
  );
}
