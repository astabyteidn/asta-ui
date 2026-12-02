# Meter (`meter`)

Install: `pnpm dlx asta-ui@latest add meter`. Import from `@/components/astabyte/meter`. Page: https://ui.astabyte.com/meter

## API

```tsx
export interface MeterSegment {
  label: string;
  value: number;
}

export interface MeterProps {
  label: string;
  /** Total used. Ignored when `segments` is given (their sum is used). */
  value?: number;
  max: number;
  /** Split the bar into parts, e.g. photos, video and documents. */
  segments?: MeterSegment[];
  /** Formats every number shown. Defaults to plain grouping. */
  format?: (n: number) => string;
  /** From this share of max (0–1) the bar turns ink and a note shows. Default 0.9. */
  warnAt?: number;
  /** Note shown past `warnAt`. */
  warning?: ReactNode;
  /** Something on the right of the label row, e.g. an Upgrade link. */
  action?: ReactNode;
  size?: "sm" | "md";
  /** Show the legend under the bar (segments only). Default true. */
  legend?: boolean;
  className?: string;
}

export function Meter({ label, value = 0, max, segments, format = (n) => n.toLocaleString("en-US"), warnAt = 0.9, warning = "Almost at your limit", action, size = "md", legend = true, className }: MeterProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { Meter } from "@/components/astabyte/meter";

const gb = (n: number) => `${n.toFixed(1)} GB`;

const FULL = [
  { label: "Photos", value: 38.4 },
  { label: "Videos", value: 27.9 },
  { label: "Documents", value: 9.6 },
  { label: "Other", value: 4.1 },
];

export default function MeterDemo() {
  const [cleaned, setCleaned] = useState(false);
  const [calls, setCalls] = useState(8420);
  const storage = cleaned ? FULL.map((s) => (s.label === "Videos" ? { ...s, value: 11.2 } : s.label === "Other" ? { ...s, value: 0.8 } : s)) : FULL;

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-[520px] flex-col gap-8">
        <Meter
          label="Storage"
          max={100}
          segments={storage}
          format={gb}
          warnAt={0.85}
          warning="Running low on space"
          action={
            <Button size="xs" variant="ghost" onClick={() => setCleaned((c) => !c)}>
              {cleaned ? "Undo clean-up" : "Clean up"}
            </Button>
          }
        />
        <Meter
          label="API requests this month"
          value={calls}
          max={10_000}
          action={
            <Button size="xs" variant="ghost" onClick={() => setCalls((c) => (c >= 9800 ? 6200 : c + 700))}>
              {calls >= 9800 ? "Reset" : "Send 700"}
            </Button>
          }
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <Meter label="Seats" value={7} max={10} size="sm" format={(n) => String(n)} />
          <Meter label="Projects" value={3} max={5} size="sm" format={(n) => String(n)} />
        </div>
      </div>
    </div>
  );
}
```
