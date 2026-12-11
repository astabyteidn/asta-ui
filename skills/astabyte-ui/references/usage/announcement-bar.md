# Announcement bar (`announcement-bar`)

Install: `pnpm dlx asta-ui@latest add announcement-bar`. Import from `@/components/astabyte/announcement-bar`. Page: https://ui.astabyte.com/announcement-bar

## API

```tsx
export interface AnnouncementMessage {
  text: ReactNode;
  href?: string;
  /** Link text after the message. Defaults to "Learn more" when there's an `href`. */
  linkLabel?: string;
  /** A short tag before the message, e.g. "New". */
  badge?: string;
}

export type AnnouncementBarVariant = "ink" | "brand" | "subtle";

export interface AnnouncementBarProps {
  /** One message stays put. Two or more take turns, sliding up. */
  messages: AnnouncementMessage[];
  /** `subtle` is a soft brand tint, `brand` the full colour, `ink` the strongest. Default subtle. */
  variant?: AnnouncementBarVariant;
  /** Time each message stays, in ms. Hover or focus pauses it. */
  interval?: number;
  dismissible?: boolean;
  /** Controlled visibility. Set it to false to play the exit. */
  open?: boolean;
  /** Called when the close button is pressed. */
  onDismiss?: () => void;
  /** Called once the bar has slid away. */
  onExited?: () => void;
  /** Remember the dismissal in localStorage under this key, so it stays closed on the next visit. */
  storageKey?: string;
  /** Accessible name for the region. */
  label?: string;
  className?: string;
}

export function AnnouncementBar({ messages, variant = "subtle", interval = 5000, dismissible = true, open, onDismiss, onExited, storageKey, label = "Announcement", className }: AnnouncementBarProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { AnnouncementBar, type AnnouncementBarVariant, type AnnouncementMessage } from "@/components/astabyte/announcement-bar";
import { Button } from "@/components/astabyte/button";
import { SegmentedControl } from "@/components/astabyte/segmented-control";

const MESSAGES: AnnouncementMessage[] = [
  { badge: "New", text: "Saved views are here. Pin the filters you use every day.", href: "#views", linkLabel: "See how" },
  { text: "Spring plans are 20% off for the first year.", href: "#pricing", linkLabel: "View plans" },
  { text: "Join the live walkthrough on Thursday.", href: "#event", linkLabel: "Save a seat" },
];

const VARIANTS = [
  { value: "subtle", label: "Subtle" },
  { value: "brand", label: "Brand" },
  { value: "ink", label: "Ink" },
];

export default function AnnouncementBarDemo() {
  const [variant, setVariant] = useState<AnnouncementBarVariant>("subtle");
  const [open, setOpen] = useState(true);
  const [gone, setGone] = useState(false);

  return (
    <div className="flex min-h-[460px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-8">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <AnnouncementBar messages={MESSAGES} variant={variant} interval={4000} open={open} onDismiss={() => setOpen(false)} onExited={() => setGone(true)} />
        <header className="flex h-14 items-center gap-6 px-5">
          <span className="text-[15px] font-medium tracking-[-0.02em] text-ink">Astabyte</span>
          <nav className="hidden gap-5 text-[13.5px] text-ink-2 sm:flex">
            <span>Product</span>
            <span>Pricing</span>
            <span>Docs</span>
          </nav>
          <span className="ml-auto text-[13.5px] text-ink-2">Sign in</span>
        </header>
        <div className="grid items-center gap-5 px-5 pb-6 pt-3 sm:grid-cols-[1fr_200px]">
          <div>
            <p className="text-[28px] font-medium leading-[1.05] tracking-[-0.04em] text-ink">Every project, one clear view</p>
            <p className="mt-2 text-[14px] leading-relaxed text-mute">See what moved today and what needs you next.</p>
            <Button variant="accent" size="sm" className="mt-4">
              Start free
            </Button>
          </div>
          <img src="/lab/art/wheat.webp" alt="" width={400} height={320} loading="lazy" className="hidden aspect-[5/4] w-full rounded-xl object-cover sm:block" />
        </div>
      </div>

      <div className="flex min-h-9 flex-wrap items-center justify-center gap-2">
        <SegmentedControl label="Colour" size="sm" segments={VARIANTS} value={variant} onChange={(v) => setVariant(v as AnnouncementBarVariant)} />
        {gone && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setOpen(true);
              setGone(false);
            }}
          >
            Show the bar
          </Button>
        )}
      </div>
    </div>
  );
}
```
