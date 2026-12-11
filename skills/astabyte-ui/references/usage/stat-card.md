# Stat card (`stat-card`)

Install: `pnpm dlx asta-ui@latest add stat-card`. Import from `@/components/astabyte/stat-card`. Page: https://ui.astabyte.com/stat-card

## API

```tsx
export interface StatCardProps {
  label: string;
  value: number;
  /** Number format, e.g. `{ style: "currency", currency: "USD", maximumFractionDigits: 0 }`. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  prefix?: string;
  suffix?: string;
  /** Change in percent. Up is blue, down stays neutral. */
  delta?: number;
  /** What the delta compares against, e.g. "vs last week". */
  deltaLabel?: string;
  /** Points for the sparkline, oldest first. */
  data?: number[];
  /** Count-up length in ms. */
  duration?: number;
  className?: string;
}

export function StatCard({ label, value, format, locale = "en-US", prefix = "", suffix = "", delta, deltaLabel, data, duration = 1100, className }: StatCardProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/astabyte/segmented-control";
import { StatCard } from "@/components/astabyte/stat-card";

const USD = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const WEEKS = {
  last: {
    revenue: { value: 48250, delta: 12.4, data: [31, 34, 33, 38, 36, 41, 44, 48] },
    orders: { value: 1284, delta: 4.1, data: [10.8, 11.6, 11, 12.1, 11.4, 12.6, 12.2, 12.8] },
    refunds: { value: 1.8, delta: -0.4, data: [2.1, 2.3, 2, 2.2, 1.9, 2, 1.7, 1.8] },
  },
  this: {
    revenue: { value: 52910, delta: 9.7, data: [44, 41, 45, 43, 48, 46, 51, 53] },
    orders: { value: 1391, delta: 8.3, data: [12.2, 12.9, 12.4, 13.1, 12.8, 13.6, 13.4, 13.9] },
    refunds: { value: 1.6, delta: -11.1, data: [1.9, 1.8, 2, 1.8, 1.7, 1.8, 1.7, 1.6] },
  },
};

export default function StatCardDemo() {
  const [w, setW] = useState<keyof typeof WEEKS>("this");
  const week = WEEKS[w];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-4 sm:p-10">
      <div className="w-full max-w-3xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[17px] font-medium tracking-[-0.02em] text-ink">Store overview</h2>
          <SegmentedControl
            label="Period"
            size="sm"
            value={w}
            onChange={(v) => setW(v as keyof typeof WEEKS)}
            segments={[
              { value: "last", label: "Last week" },
              { value: "this", label: "This week" },
            ]}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard label="Revenue" format={USD} deltaLabel="vs prior week" {...week.revenue} />
          <StatCard label="Orders" deltaLabel="vs prior week" {...week.orders} />
          <StatCard label="Refund rate" suffix="%" format={{ maximumFractionDigits: 1, minimumFractionDigits: 1 }} deltaLabel="vs prior week" {...week.refunds} />
        </div>
      </div>
    </div>
  );
}
```
