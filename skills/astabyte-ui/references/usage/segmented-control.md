# Segmented control (`segmented-control`)

Install: `pnpm dlx asta-ui@latest add segmented-control`. Import from `@/components/astabyte/segmented-control`. Page: https://ui.astabyte.com/segmented-control

## API

```tsx
export interface Segment {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
}

export interface SegmentedControlProps {
  segments: Segment[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  size?: "sm" | "md";
  /** Stretch to the parent's width, segments sharing it evenly. */
  full?: boolean;
  label?: string;
  className?: string;
}

export function SegmentedControl({ segments, value, defaultValue, onChange, size = "md", full, label, className }: SegmentedControlProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/astabyte/segmented-control";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const Grid = () => <Icon d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />;
const List = () => <Icon d="M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01" />;
const Board = () => <Icon d="M4 5h16v14H4zM9.5 5v14M15 5v14" />;

const DATA: Record<string, { total: string; change: string; bars: number[] }> = {
  day: { total: "1,284", change: "4%", bars: [18, 12, 9, 22, 46, 71, 88, 64, 58, 79, 52, 31] },
  week: { total: "9,310", change: "18%", bars: [52, 61, 48, 70, 66, 38, 34, 58, 74, 82, 91, 100] },
  month: { total: "38,902", change: "11%", bars: [40, 44, 52, 49, 60, 58, 67, 72, 70, 81, 86, 94] },
  year: { total: "412,765", change: "62%", bars: [14, 19, 24, 28, 37, 41, 52, 60, 66, 78, 89, 100] },
};

export default function SegmentedControlDemo() {
  const [range, setRange] = useState("week");
  const { total, change, bars } = DATA[range];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-md flex-col gap-5">
        <div className="rounded-2xl bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] text-mute">Visitors</p>
              <p className="mt-0.5 text-[26px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">{total}</p>
            </div>
            <p className="text-[12.5px] tabular-nums text-brand">↑ {change}</p>
          </div>
          <div aria-hidden className="mt-5 flex h-24 items-end gap-1.5">
            {bars.map((v, i) => (
              <span
                key={i}
                className={`h-full flex-1 origin-bottom rounded-[3px] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none ${i === bars.length - 1 ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-brand)_24%,transparent)]"}`}
                style={{ transform: `scaleY(${v / 100})`, transitionDelay: `${i * 18}ms` }}
              />
            ))}
          </div>
          <SegmentedControl
            className="mt-5"
            full
            label="Range"
            value={range}
            onChange={setRange}
            segments={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
              { value: "year", label: "Year" },
            ]}
          />
        </div>
        <div className="flex items-center justify-between gap-3 pl-1">
          <p className="text-[12.5px] text-mute">Drag it</p>
          <SegmentedControl
            label="Layout"
            size="sm"
            defaultValue="grid"
            segments={[
              { value: "grid", label: "Grid", icon: <Grid /> },
              { value: "list", label: "List", icon: <List /> },
              { value: "board", label: "Board", icon: <Board /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
```
