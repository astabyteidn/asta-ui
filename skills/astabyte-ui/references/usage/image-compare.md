# Image compare (`image-compare`)

Install: `pnpm dlx asta-ui@latest add image-compare`. Import from `@/components/astabyte/image-compare`. Page: https://ui.astabyte.com/image-compare

## API

```tsx
export interface ImageCompareProps {
  /** Shown left of the handle. An image URL, or any node that fills the frame. */
  before: string | ReactNode;
  /** Shown right of the handle. */
  after: string | ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Alt text when `before` / `after` are URLs. */
  beforeAlt?: string;
  afterAlt?: string;
  /** Handle position from the left, 0–100. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Arrow-key step, in percent. PageUp/PageDown move ten steps. */
  step?: number;
  /** Accessible name for the handle. */
  label?: string;
  /** Classes for the frame (aspect ratio, radius, width). */
  className?: string;
}

export function ImageCompare({ before, after, beforeLabel = "Before", afterLabel = "After", beforeAlt, afterAlt, value, defaultValue = 50, onValueChange, step = 2, label = "Comparison position", className }: ImageCompareProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { ImageCompare } from "@/components/astabyte/image-compare";

export default function ImageCompareDemo() {
  const [pos, setPos] = useState(50);

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-md rounded-[18px] bg-paper p-2 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <ImageCompare
          value={pos}
          onValueChange={setPos}
          beforeLabel="Scan"
          afterLabel="Restored"
          label="Compare the scan with the restored painting"
          className="aspect-square !rounded-[11px]"
          before={
            <img src="/lab/art/wheat.webp" alt="Wheat field, faded scan" width={640} height={640} loading="lazy" draggable={false} className="pointer-events-none h-full w-full select-none object-cover [filter:sepia(.55)_saturate(.35)_contrast(.78)_brightness(1.08)]" />
          }
          after="/lab/art/wheat.webp"
          afterAlt="Wheat field, restored colours"
        />
        <div className="flex items-center justify-between gap-4 px-2 pb-1.5 pt-3">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium tracking-[-0.01em] text-ink">Wheat field</p>
            <p className="mt-0.5 text-[12.5px] text-mute">Colour pass 3, saved 2 h ago</p>
          </div>
          <p className="shrink-0 text-[13.5px] tabular-nums text-mute">
            <span className="font-medium text-ink">{Math.round(pos)}%</span> scan
          </p>
        </div>
      </div>
    </div>
  );
}
```
