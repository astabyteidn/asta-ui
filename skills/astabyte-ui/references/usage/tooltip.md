# Tooltip (`tooltip`)

Install: `pnpm dlx asta-ui@latest add tooltip`. Import from `@/components/astabyte/tooltip`. Page: https://ui.astabyte.com/tooltip

## API

```tsx
export type TooltipSide = "top" | "right" | "bottom" | "left";

export interface TooltipProps {
  content: ReactNode;
  side?: TooltipSide;
  /** First-open delay in ms. Later tooltips open instantly while "warm". */
  delay?: number;
  /** Optional shortcut shown at the end, e.g. "⌘S". */
  shortcut?: string;
  /** A focusable element (a button, a link). Anything else gets wrapped in a span. */
  children: ReactNode;
  /** Extra classes for the tooltip bubble. */
  className?: string;
}

export function Tooltip({ content, side = "top", delay = 500, shortcut, children, className }: TooltipProps)
```

## Example

```tsx
"use client";

import { Button } from "@/components/astabyte/button";
import { Tooltip } from "@/components/astabyte/tooltip";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const TOOLS = [
  { label: "Bold", shortcut: "⌘B", d: "M5 3h4a2.5 2.5 0 0 1 0 5H5zM5 8h4.5a2.5 2.5 0 0 1 0 5H5z" },
  { label: "Italic", shortcut: "⌘I", d: "M10 3H7M9 13H6M9 3 7 13" },
  { label: "Link", shortcut: "⌘K", d: "M7 9a3 3 0 0 0 4 0l2-2a3 3 0 0 0-4-4l-.5.5M9 7a3 3 0 0 0-4 0L3 9a3 3 0 0 0 4 4l.5-.5" },
  { label: "Quote", shortcut: "⌘⇧9", d: "M3 6h4v4H4l-1 3M9 6h4v4h-3l-1 3" },
  { label: "Code", shortcut: "⌘E", d: "m6 4-4 4 4 4M10 4l4 4-4 4" },
];

export default function TooltipDemo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex flex-col items-center gap-14">
        <div className="flex flex-col items-center gap-3">
          <div className="flex gap-0.5 rounded-[10px] bg-paper p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_8px_24px_-12px_rgb(0_0_0/0.2)]">
            {TOOLS.map((t) => (
              <Tooltip key={t.label} content={t.label} shortcut={t.shortcut}>
                <Button variant="ghost" size="sm" iconOnly aria-label={t.label}>
                  {icon(t.d)}
                </Button>
              </Tooltip>
            ))}
          </div>
          <p className="text-[12px] text-mute">Wait once, then slide along: the rest open instantly.</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(["top", "right", "bottom", "left"] as const).map((side) => (
            <Tooltip key={side} side={side} content={`Opens on the ${side}`} delay={200}>
              <Button variant="outline" size="sm" className="w-24 capitalize">
                {side}
              </Button>
            </Tooltip>
          ))}
        </div>
      </div>
    </div>
  );
}
```
