"use client";

import { useState } from "react";
import { RangeSegmented } from "@/components/kit/variants/segmented-control-aui-135";

const OPTIONS = [
  { value: "1d", label: "1D", spoken: "Today" },
  { value: "1w", label: "1W", spoken: "1 week" },
  { value: "1m", label: "1M", spoken: "1 month" },
  { value: "3m", label: "3M", spoken: "3 months" },
  { value: "1y", label: "1Y", spoken: "1 year" },
  { value: "all", label: "All", spoken: "All time", disabled: true, reason: "Your store opened 9 months ago, so 1Y already covers everything." },
];

const DATA: Record<string, { total: string; change: number; bars: number[]; note: string }> = {
  "1d": { total: "Rp 4,2 jt", change: 6.1, bars: [12, 8, 5, 4, 9, 22, 40, 52, 48, 61, 70, 58], note: "Hourly, since 00:00" },
  "1w": { total: "Rp 31,8 jt", change: 12.4, bars: [44, 52, 49, 60, 72, 88, 80, 64, 70, 75, 83, 91], note: "Daily, last 7 days" },
  "1m": { total: "Rp 128 jt", change: -3.2, bars: [70, 66, 72, 61, 58, 64, 55, 60, 57, 63, 59, 62], note: "Every 2–3 days" },
  "3m": { total: "Rp 402 jt", change: 18.9, bars: [30, 34, 41, 39, 45, 52, 50, 58, 63, 70, 74, 82], note: "Weekly" },
  "1y": { total: "Rp 1,21 M", change: 64.0, bars: [8, 10, 14, 18, 24, 30, 38, 47, 55, 68, 79, 92], note: "Monthly" },
};

export default function Demo() {
  const [range, setRange] = useState("1w");
  const d = DATA[range];
  const max = Math.max(...d.bars);
  const up = d.change >= 0;
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[13px] text-mute">Net sales · Astabyte Store</p>
            <p className="mt-1 text-[26px] leading-none tracking-[-0.03em] tabular-nums text-ink">{d.total}</p>
            <p className="mt-1.5 text-[12.5px] font-medium tabular-nums text-ink-2" aria-live="polite">
              <span className={up ? "text-brand" : "text-ink"}>
                {up ? "▲ +" : "▼ −"}
                {Math.abs(d.change).toFixed(1)}%
              </span>{" "}
              <span className="font-normal text-mute">vs the period before</span>
            </p>
          </div>
          <RangeSegmented options={OPTIONS} value={range} onChange={setRange} label="Sales range" />
        </div>
        <div className="mt-6 flex h-40 items-end gap-1.5" role="img" aria-label={`Sales bars, ${d.note.toLowerCase()}`}>
          {d.bars.map((b, i) => (
            <span key={i} className="relative h-full flex-1">
              <span
                className="absolute inset-0 origin-bottom rounded-t-[4px] bg-ink transition-[transform] duration-500 motion-reduce:transition-none"
                style={{ transform: `scaleY(${b / max})`, transitionTimingFunction: "cubic-bezier(.16,1,.3,1)", transitionDelay: `${i * 18}ms`, opacity: i === d.bars.length - 1 ? 1 : 0.18 + (b / max) * 0.5 }}
              />
            </span>
          ))}
        </div>
        <p className="mt-2 text-[12px] text-mute">{d.note}</p>
      </div>
    </div>
  );
}
