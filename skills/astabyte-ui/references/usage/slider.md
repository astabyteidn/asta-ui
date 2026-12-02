# Slider (`slider`)

Install: `pnpm dlx asta-ui@latest add slider`. Import from `@/components/astabyte/slider`. Page: https://ui.astabyte.com/slider

## API

```tsx
export interface SliderProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  /** Fires once when the user lets go (pointer up or a key press). */
  onValueCommit?: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Draw a tick for every step (true) or this many evenly spaced ticks. */
  ticks?: boolean | number;
  /** Format the value in the bubble and for screen readers. */
  format?: (v: number) => string;
  disabled?: boolean;
  /** Form field name. */
  name?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
}

export function Slider({
  value,
  defaultValue = 50,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  ticks,
  format = (v) => String(v),
  disabled,
  name,
  className,
  ...aria
}: SliderProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Slider } from "@/components/astabyte/slider";

export default function SliderDemo() {
  const [budget, setBudget] = useState(24);
  const [weeks, setWeeks] = useState(6);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-md flex-col gap-8">
        <div>
          <div className="flex items-baseline justify-between">
            <span id="budget" className="text-[13px] font-medium text-ink">
              Budget
            </span>
            <span className="text-[13px] tabular-nums text-mute">${budget}k</span>
          </div>
          <Slider aria-labelledby="budget" value={budget} onValueChange={setBudget} min={5} max={100} format={(v) => `$${v}k`} />
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <span id="weeks" className="text-[13px] font-medium text-ink">
              Timeline
            </span>
            <span className="text-[13px] tabular-nums text-mute">{weeks} weeks</span>
          </div>
          <Slider aria-labelledby="weeks" value={weeks} onValueChange={setWeeks} min={2} max={12} step={2} ticks format={(v) => `${v} wk`} />
        </div>
        <p className="text-[12.5px] text-mute">Drag, click the track, or focus a thumb and use the arrow keys, Page Up/Down, Home and End.</p>
      </div>
    </div>
  );
}
```
