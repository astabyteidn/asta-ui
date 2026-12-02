# Testimonials (`testimonials`)

Install: `pnpm dlx asta-ui@latest add testimonials`. Import from `@/components/astabyte/testimonials`. Page: https://ui.astabyte.com/testimonials

## API

```tsx
export interface Testimonial {
  quote: string;
  name: string;
  /** Role and company, e.g. "Head of Product, Juniper Goods". */
  title?: string;
  avatar?: string;
  /** 1–5. Shows stars when set. */
  rating?: number;
}

export interface TestimonialsProps {
  items: Testimonial[];
  /** Two rows drifting in opposite directions, or a still grid. Reduced motion always gets the grid. */
  variant?: "marquee" | "grid";
  /** Seconds for one full loop of a row. */
  speed?: number;
  label?: string;
  className?: string;
}

export function Testimonials({ items, variant = "marquee", speed = 60, label = "What customers say", className }: TestimonialsProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/astabyte/segmented-control";
import { Testimonials, type Testimonial } from "@/components/astabyte/testimonials";

const ITEMS: Testimonial[] = [
  { quote: "They shipped our checkout redesign in three weeks and conversion went up the first Monday.", name: "Ingrid Solberg", title: "Head of Product, Juniper Goods", rating: 5 },
  { quote: "The design system they set up is the first one our engineers actually use.", name: "Kwame Asante", title: "CTO, Fieldnote", rating: 5 },
  { quote: "Clear weekly demos, no surprises on the invoice. That is rarer than it should be.", name: "Yuki Tanabe", title: "Founder, Northpeak", rating: 5 },
  { quote: "Our dashboard finally loads before the coffee does.", name: "Tomasz Wrona", title: "Engineering lead, Tidewater", rating: 4 },
  { quote: "Every animation has a reason. Our support tickets about 'where did it go' dropped to zero.", name: "Zainab Okoro", title: "Design director, Oakline", rating: 5 },
  { quote: "They pushed back on two of our ideas and were right both times.", name: "Arjun Mehta", title: "COO, Brightmill", rating: 5 },
  { quote: "Handover docs were so good we onboarded a new hire from them alone.", name: "Elif Kaya", title: "Product manager, Lumen Labs", rating: 5 },
  { quote: "Fast, calm and very detailed. We'd hire them again tomorrow.", name: "Mateo Ferraz", title: "CEO, Coastline Travel", rating: 5 },
];

export default function TestimonialsDemo() {
  const [variant, setVariant] = useState<"marquee" | "grid">("marquee");
  return (
    <div className="flex min-h-[640px] w-full flex-col items-center justify-center gap-8 py-10">
      <div className="flex flex-col items-center gap-4 px-4 text-center">
        <h2 className="max-w-[520px] text-[28px] font-medium leading-tight tracking-[-0.04em]">Teams who build with Astabyte</h2>
        <SegmentedControl
          size="sm"
          label="Layout"
          value={variant}
          onChange={(v) => setVariant(v as "marquee" | "grid")}
          segments={[
            { value: "marquee", label: "Marquee" },
            { value: "grid", label: "Grid" },
          ]}
        />
      </div>
      <Testimonials items={ITEMS} variant={variant} className={variant === "grid" ? "max-w-[1040px] px-4" : ""} />
    </div>
  );
}
```
