# Accordion (`accordion`)

Install: `pnpm dlx asta-ui@latest add accordion`. Import from `@/components/astabyte/accordion`. Page: https://ui.astabyte.com/accordion

## API

```tsx
export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** `single` keeps at most one open; `multiple` lets several stay open. */
  type?: "single" | "multiple";
  defaultOpen?: string[];
  className?: string;
}

export function Accordion({ items, type = "single", defaultOpen = [], className }: AccordionProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Accordion } from "@/components/astabyte/accordion";
import { SegmentedControl } from "@/components/astabyte/segmented-control";

const FAQ = [
  { id: "own", title: "Do I own the code?", content: "Yes. The CLI copies the source into your repo. There is no package to update and nothing to override." },
  { id: "stack", title: "What does it need?", content: "React and Tailwind v4. A few motion pieces use GSAP. The kit itself has no extra dependencies." },
  { id: "dark", title: "Does it work in dark mode?", content: "Every component reads colour tokens like paper, ink and brand. Change the tokens and the whole kit follows." },
  { id: "a11y", title: "Is it accessible?", content: "Headers are real buttons with aria-expanded, panels are labelled regions, and arrow keys move between questions." },
];

export default function AccordionDemo() {
  const [type, setType] = useState<"single" | "multiple">("single");

  return (
    <div className="flex min-h-[480px] w-full items-start justify-center p-4 pt-10 sm:p-10 sm:pt-14">
      <div className="w-full max-w-lg">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-1">
          <div>
            <h2 className="text-[17px] font-medium tracking-[-0.02em] text-ink">Before you start</h2>
            <p className="mt-0.5 text-[13.5px] text-mute">Four questions people ask first.</p>
          </div>
          <SegmentedControl
            label="How many stay open"
            size="sm"
            value={type}
            onChange={(v) => setType(v as typeof type)}
            segments={[
              { value: "single", label: "One open" },
              { value: "multiple", label: "Many open" },
            ]}
          />
        </div>
        <Accordion key={type} type={type} items={FAQ} defaultOpen={["own"]} />
      </div>
    </div>
  );
}
```
