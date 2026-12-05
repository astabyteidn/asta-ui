"use client";

import { useState } from "react";
import { DeltaBadge } from "@/components/kit/variants/badge-aui-092";

type Range = "7d" | "30d";

const METRICS: { label: string; value: Record<Range, string>; delta: Record<Range, number>; invert?: boolean; format?: "percent" | "number"; unit?: string; note: string }[] = [
  { label: "Monthly revenue", value: { "7d": "Rp 48,2 jt", "30d": "Rp 191 jt" }, delta: { "7d": 12.4, "30d": 8.1 }, note: "Paid invoices only" },
  { label: "Active seats", value: { "7d": "1.284", "30d": "1.284" }, delta: { "7d": 0, "30d": 46 }, format: "number", unit: " seats", note: "Seats used at least once" },
  { label: "Churn", value: { "7d": "1,9%", "30d": "2,3%" }, delta: { "7d": -0.4, "30d": 0.6 }, invert: true, note: "Lower is better" },
  { label: "API latency p95", value: { "7d": "182 ms", "30d": "201 ms" }, delta: { "7d": -24, "30d": 31 }, invert: true, format: "number", unit: " ms", note: "Lower is better" },
];

export default function Demo() {
  const [range, setRange] = useState<Range>("7d");
  const period = range === "7d" ? "vs last week" : "vs last month";

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[640px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Astabyte · Overview</p>
          <div role="radiogroup" aria-label="Range" className="inline-flex rounded-[8px] bg-paper-2 p-0.5">
            {(["7d", "30d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={range === r}
                onClick={() => setRange(r)}
                className={`h-7 rounded-[7px] px-3 text-[12.5px] font-medium outline-none transition-[background-color,color] focus-visible:ring-2 focus-visible:ring-brand/50 ${range === r ? "bg-paper text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-mute hover:text-ink"}`}
              >
                {r === "7d" ? "7 days" : "30 days"}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {METRICS.map((m) => (
            <div key={m.label} className="rounded-[12px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_10px_30px_-22px_rgb(0_0_0/0.3)]">
              <p className="text-[12.5px] text-mute">{m.label}</p>
              <p className="mt-1 text-[24px] font-medium tabular-nums tracking-[-0.02em] text-ink">{m.value[range]}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <DeltaBadge value={m.delta[range]} invert={m.invert} format={m.format} unit={m.unit} precision={m.format === "number" ? 0 : 1} flatBelow={m.format === "number" ? 1 : 0.05} period={period} size="sm" />
                <span className="text-[11.5px] text-mute">{m.note}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
