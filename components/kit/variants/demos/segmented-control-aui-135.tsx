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

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

function money(total: string) {
  const [cur, ...rest] = total.split(" ");
  return (
    <span className="whitespace-nowrap">
      <span className="mr-1 text-[0.55em] text-mute">{cur}</span>
      {rest.join(" ")}
    </span>
  );
}

export default function Demo() {
  const [range, setRange] = useState("1w");
  const d = DATA[range];
  const max = Math.max(...d.bars);
  const up = d.change >= 0;
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[560px] p-5 sm:p-6 ${CARD}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[13px] text-mute">
              <span className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" aria-hidden />
              Net sales · Astabyte Store
            </p>
            <p className="mt-3 text-[32px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">{money(d.total)}</p>
            <p className="mt-2.5 flex items-center gap-2 text-[12.5px] tabular-nums" aria-live="polite">
              <span
                className={
                  "rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium " +
                  (up
                    ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand"
                    : "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")
                }
              >
                {up ? "▲ +" : "▼ −"}
                {Math.abs(d.change).toFixed(1)}%
              </span>
              <span className="text-mute">vs the period before</span>
            </p>
          </div>
          <RangeSegmented options={OPTIONS} value={range} onChange={setRange} label="Sales range" />
        </div>
        <div className="relative mt-7 h-40">
          <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-px w-full bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)]" />
            ))}
          </div>
          <div className="relative flex h-full items-end gap-1.5" role="img" aria-label={`Sales bars, ${d.note.toLowerCase()}`}>
            {d.bars.map((b, i) => {
              const last = i === d.bars.length - 1;
              return (
                <span key={i} className="relative h-full flex-1">
                  <span
                    className={
                      "absolute inset-0 origin-bottom rounded-[4px] transition-[transform] duration-500 motion-reduce:transition-none " +
                      (last ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)]")
                    }
                    style={{ transform: `scaleY(${b / max})`, transitionTimingFunction: "cubic-bezier(.16,1,.3,1)", transitionDelay: `${i * 18}ms` }}
                  />
                </span>
              );
            })}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-mute">
          <span>{d.note}</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-3 rounded-full bg-brand" aria-hidden />
            Latest
          </span>
        </div>
      </div>
    </div>
  );
}
