"use client";

import { useState } from "react";
import { MetricTabsChart, type TabMetric } from "@/components/kit/variants/chart-card-aui-225";

// A deterministic wobble, so the numbers look real but never change between renders.
const wave = (n: number, base: number, amp: number, seed: number, trend = 0) =>
  Array.from({ length: n }, (_, i) => Math.round(base + trend * i + amp * (Math.sin(i * 0.9 + seed) * 0.6 + Math.sin(i * 0.37 + seed * 2) * 0.4)));

const rp = (n: number) => (n >= 1e6 ? `Rp ${(n / 1e6).toFixed(1)} jt` : `Rp ${Math.round(n / 1000)}k`);
const pct = (n: number) => `${(n / 100).toFixed(2)}%`;

const RANGES = {
  "7d": { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], n: 7, k: 1 },
  "30d": { labels: Array.from({ length: 30 }, (_, i) => `${i + 1} Nov`), n: 30, k: 4.2 },
};
type Range = keyof typeof RANGES;

function metrics(range: Range): TabMetric[] {
  const { n, k } = RANGES[range];
  return [
    { id: "revenue", label: "Revenue", value: range === "7d" ? "Rp 48,2 jt" : "Rp 196,4 jt", delta: range === "7d" ? 12.4 : 8.1, data: wave(n, 6_800_000, 1_400_000, 1, 90_000), previous: wave(n, 6_100_000, 1_100_000, 4), format: rp },
    { id: "orders", label: "Orders", value: range === "7d" ? "1.284" : "5.402", delta: range === "7d" ? 6.3 : 3.9, data: wave(n, 180, 34, 2, 2), previous: wave(n, 170, 30, 5) },
    { id: "conversion", label: "Conversion", value: range === "7d" ? "3.42%" : "3.18%", delta: range === "7d" ? -0.8 : 1.2, data: wave(n, 340, 30, 3), previous: wave(n, 345, 26, 6), format: pct, type: "line" },
    { id: "refunds", label: "Refund rate", value: range === "7d" ? "1.06%" : "1.21%", delta: -18.5 / k, lowerIsBetter: true, data: wave(n, 110, 18, 7, -1), previous: wave(n, 130, 20, 8), format: pct, type: "line" },
  ];
}

export default function Demo() {
  const [range, setRange] = useState<Range>("7d");
  const [metric, setMetric] = useState("revenue");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <MetricTabsChart
        className="w-full max-w-[880px]"
        title="Astabyte Store"
        labels={RANGES[range].labels}
        metrics={metrics(range)}
        defaultMetric={metric}
        onMetricChange={setMetric}
        actions={
          <div role="group" aria-label="Range" className="inline-flex rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {(Object.keys(RANGES) as Range[]).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={range === r}
                onClick={() => setRange(r)}
                className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
              >
                {r === "7d" ? "7 days" : "30 days"}
              </button>
            ))}
          </div>
        }
      />
    </div>
  );
}
