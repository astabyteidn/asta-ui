# Timeline (`timeline`)

Install: `pnpm dlx asta-ui@latest add timeline`. Import from `@/components/astabyte/timeline`. Page: https://ui.astabyte.com/timeline

## API

```tsx
export type TimelineState = "done" | "active" | "pending";

export interface TimelineItem {
  title: ReactNode;
  description?: ReactNode;
  /** A short time label, e.g. "09:41" or "Mon 12". */
  time?: ReactNode;
  /** Default `done`. `active` gets a soft blue pulse, `pending` a hollow dot and muted text. */
  state?: TimelineState;
}

export interface TimelineProps {
  items: TimelineItem[];
  /** Reveal the items one after another when the list scrolls into view. */
  animate?: boolean;
  /** Accessible name for the list. */
  label?: string;
  className?: string;
}

export function Timeline({ items, animate = true, label = "Timeline", className }: TimelineProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Badge } from "@/components/astabyte/badge";
import { Button } from "@/components/astabyte/button";
import { Timeline, type TimelineItem } from "@/components/astabyte/timeline";

const STEPS = [
  { title: "Order placed", description: "Linen overshirt and canvas tote", time: "Mon 09:41" },
  { title: "Packed", description: "Lisbon warehouse", time: "Mon 16:20" },
  { title: "On the way", description: "With the courier, 4 stops before you", time: "Today 13:05" },
  { title: "Delivered", description: "Left at the front door", time: "Today 14:32" },
];
const HEAD = [
  { title: "We have your order", badge: "Placed" },
  { title: "Packed and ready", badge: "Packed" },
  { title: "Arriving 14:00 to 16:00", badge: "On the way" },
  { title: "Delivered today", badge: "Delivered" },
];

export default function TimelineDemo() {
  // How many steps have started.
  const [at, setAt] = useState(2);
  const end = at === STEPS.length - 1;
  const items = STEPS.map<TimelineItem>((s, i) =>
    i < at || (end && i === at) ? { ...s, state: "done" } : i === at ? { ...s, state: "active" } : { title: s.title, description: "Not yet", state: "pending" },
  );

  return (
    <div className="flex min-h-[500px] w-full items-center justify-center p-4 sm:p-10">
      <div className="w-full max-w-sm rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <div className="flex items-start justify-between gap-4 p-5 pb-6">
          <div className="min-w-0">
            <h2 className="text-[16px] font-medium tracking-[-0.02em] text-ink">{HEAD[at].title}</h2>
            <p className="mt-0.5 text-[12.5px] tabular-nums text-mute">Order 10482</p>
          </div>
          <Badge tone="accent">{HEAD[at].badge}</Badge>
        </div>
        <Timeline items={items} label="Delivery progress" className="px-5 pb-6" />
        <div className="flex gap-2 rounded-b-[14px] bg-paper-2 p-3">
          <Button variant="accent" size="sm" className="flex-1" onClick={() => setAt(end ? 0 : at + 1)}>
            {end ? "Start again" : "Check for updates"}
          </Button>
          <Button variant="outline" size="sm">
            Get help
          </Button>
        </div>
      </div>
    </div>
  );
}
```
