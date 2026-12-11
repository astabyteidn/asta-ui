# Carousel (`carousel`)

Install: `pnpm dlx asta-ui@latest add carousel`. Import from `@/components/astabyte/carousel`. Page: https://ui.astabyte.com/carousel

## API

```tsx
export interface CarouselProps {
  /** One child per slide. */
  children: ReactNode;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Wrap from the last slide to the first and back. */
  loop?: boolean;
  /** How much of the next slide shows at the edge, in px. Default 0. */
  peek?: number;
  /** Milliseconds per slide. Pauses on hover, focus and drag, and stays off for reduced motion. */
  autoplay?: number;
  /** Accessible name, e.g. "Featured products". */
  label?: string;
  className?: string;
}

export function Carousel({ children, index, defaultIndex = 0, onIndexChange, loop = false, peek = 0, autoplay, label = "Carousel", className }: CarouselProps)
```

## Example

```tsx
"use client";

import { Avatar } from "@/components/astabyte/avatar";
import { Carousel } from "@/components/astabyte/carousel";

const QUOTES = [
  { text: "We moved our checkout over in a weekend. Sales went up the first week.", name: "Maya Rahman", role: "Head of Product, design studio" },
  { text: "The components feel finished. We stopped arguing about spacing in review.", name: "Tomás Keller", role: "Design Lead, finance team" },
  { text: "Keyboard support was there on day one. It saved us a full sprint.", name: "Ana Lindqvist", role: "Engineer, parcel service" },
];

export default function CarouselDemo() {
  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-4 sm:p-10">
      <div className="w-full max-w-lg">
        <h2 className="mb-4 text-[17px] font-medium tracking-[-0.02em] text-ink">What teams say</h2>
        <Carousel label="What teams say" autoplay={6000} peek={44} loop>
          {QUOTES.map((q) => (
            <figure key={q.name} className="flex min-h-[248px] flex-col justify-between gap-8 rounded-[14px] bg-paper-2 p-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <div>
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-brand" fill="currentColor" aria-hidden>
                  <path d="M10 5.5v3C7.8 9 7 10 7 12h3v6.5H3V12c0-4 2.3-6.2 7-6.5Zm11 0v3c-2.2.5-3 1.5-3 3.5h3v6.5h-7V12c0-4 2.3-6.2 7-6.5Z" />
                </svg>
                <blockquote className="mt-4 text-[20px] leading-[1.35] tracking-[-0.02em] text-ink">{q.text}</blockquote>
              </div>
              <figcaption className="flex items-center gap-3">
                <Avatar name={q.name} size="sm" />
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-medium text-ink">{q.name}</span>
                  <span className="block truncate text-[12.5px] text-mute">{q.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </Carousel>
      </div>
    </div>
  );
}
```
