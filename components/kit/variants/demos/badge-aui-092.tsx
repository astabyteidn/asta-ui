"use client";

import { useState } from "react";
import { DeltaBadge } from "@/components/kit/variants/badge-aui-092";

type Range = "7d" | "30d";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const KEY = "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";

type Metric = { label: string; prefix?: string; value: Record<Range, string>; suffix?: string; delta: Record<Range, number>; invert?: boolean; format?: "percent" | "number"; unit?: string; note: string };

const METRICS: Metric[] = [
  { label: "Revenue", prefix: "Rp", value: { "7d": "48,2", "30d": "191,4" }, suffix: "jt", delta: { "7d": 12.4, "30d": 8.1 }, note: "Paid invoices" },
  { label: "Active seats", value: { "7d": "1.284", "30d": "1.284" }, delta: { "7d": 0, "30d": 46 }, format: "number", unit: " seats", note: "Used at least once" },
  { label: "Churn", value: { "7d": "1,9", "30d": "2,3" }, suffix: "%", delta: { "7d": -0.4, "30d": 0.6 }, invert: true, note: "Lower is better" },
  { label: "API latency p95", value: { "7d": "182", "30d": "201" }, suffix: "ms", delta: { "7d": -24, "30d": 31 }, invert: true, format: "number", unit: " ms", note: "Lower is better" },
];

export default function Demo() {
  const [range, setRange] = useState<Range>("7d");
  const period = range === "7d" ? "vs last week" : "vs last month";

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[620px] p-5 sm:p-6 ${CARD}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Overview</p>
            <p className="mt-0.5 text-[13px] text-mute">Astabyte workspace · Jakarta</p>
          </div>
          <div role="radiogroup" aria-label="Range" className="inline-flex rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {(["7d", "30d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={range === r}
                onClick={() => setRange(r)}
                className={`h-7 rounded-[7px] px-3 text-[12.5px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 ${range === r ? KEY : "text-mute hover:text-ink"}`}
              >
                {r === "7d" ? "7 days" : "30 days"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {METRICS.map((m) => (
            <div key={m.label} className="rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] text-mute">{m.label}</p>
                <span className="text-[11px] text-mute">{m.note}</span>
              </div>
              <p className="mt-2 whitespace-nowrap text-[28px] font-medium leading-none tracking-[-0.035em] text-ink tabular-nums">
                {m.prefix && <span className="mr-1 text-[0.55em] font-normal tracking-normal text-mute">{m.prefix}</span>}
                {m.value[range]}
                {m.suffix && <span className="ml-0.5 text-[0.55em] font-normal tracking-normal text-mute">{m.suffix}</span>}
              </p>
              <DeltaBadge
                className="mt-3"
                value={m.delta[range]}
                invert={m.invert}
                format={m.format}
                unit={m.unit}
                precision={m.format === "number" ? 0 : 1}
                flatBelow={m.format === "number" ? 1 : 0.05}
                period={period}
                size="sm"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
