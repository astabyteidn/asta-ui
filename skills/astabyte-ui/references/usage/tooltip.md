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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const TOOLS = [
  { label: "Bold", shortcut: "⌘B", d: "M7 4.5h5.5a3.75 3.75 0 0 1 0 7.5H7ZM7 12h6.5a3.75 3.75 0 0 1 0 7.5H7Z" },
  { label: "Italic", shortcut: "⌘I", d: "M10 4.5h8M6 19.5h8M14 4.5l-4 15" },
  { label: "Link", shortcut: "⌘K", d: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" },
  { label: "Quote", shortcut: "⌘⇧9", d: "M9.5 11.5h-4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v4c0 3.5-1.5 5.5-5 6.5M19 11.5h-4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v4c0 3.5-1.5 5.5-5 6.5" },
  { label: "Code", shortcut: "⌘E", d: "M8.5 7l-5 5 5 5M15.5 7l5 5-5 5" },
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
