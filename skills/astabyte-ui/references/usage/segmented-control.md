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

const Grid = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </svg>
);
const List = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M9 6.5h11" />
    <path d="M9 12h11" />
    <path d="M9 17.5h11" />
    <path d="M4.5 6.5h.01" />
    <path d="M4.5 12h.01" />
    <path d="M4.5 17.5h.01" />
  </svg>
);
const Board = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <path d="M8 8.5v6" />
    <path d="M12 8.5v3" />
    <path d="M16 8.5v8" />
  </svg>
);

export default function SegmentedControlDemo() {
  const [range, setRange] = useState("week");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-md flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-3">
          <SegmentedControl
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
          <p className="text-[13px] text-mute">
            Showing the last <span className="text-ink">{range}</span>
          </p>
        </div>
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
        <SegmentedControl
          label="Billing"
          full
          defaultValue="yearly"
          segments={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly · save 20%" },
          ]}
        />
      </div>
    </div>
  );
}
```
