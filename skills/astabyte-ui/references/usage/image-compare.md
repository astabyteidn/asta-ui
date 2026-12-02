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
      <div className="flex w-full max-w-md flex-col gap-3">
        <ImageCompare
          value={pos}
          onValueChange={setPos}
          beforeLabel="Raw"
          afterLabel="Graded"
          label="Compare raw and graded photo"
          className="aspect-square"
          before={
            <img src="/lab/headphones.jpg" alt="Headphones, raw capture" draggable={false} className="pointer-events-none h-full w-full select-none object-cover [filter:grayscale(1)_contrast(.85)_brightness(1.06)]" />
          }
          after="/lab/headphones.jpg"
          afterAlt="Headphones, colour graded"
        />
        <div className="flex items-center justify-between px-1 text-[12.5px] text-mute">
          <span>studio-shot-04.jpg</span>
          <span className="tabular-nums">
            <span className="text-ink-2">{Math.round(pos)}%</span> raw
          </span>
        </div>
      </div>
    </div>
  );
}
```
