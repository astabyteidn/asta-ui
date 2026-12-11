# Hover card (`hover-card`)

Install: `pnpm dlx asta-ui@latest add hover-card`. Import from `@/components/astabyte/hover-card`. Page: https://ui.astabyte.com/hover-card

## API

```tsx
export type HoverCardSide = "top" | "bottom";

export type HoverCardAlign = "start" | "center" | "end";

export interface HoverCardProps {
  /** A focusable element, usually a link. It gets the hover and focus handlers merged in. */
  trigger: ReactElement;
  /** Card content. */
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Wait this long on hover or focus before opening, in ms. */
  openDelay?: number;
  /** Wait this long after the pointer leaves before closing, in ms. */
  closeDelay?: number;
  side?: HoverCardSide;
  align?: HoverCardAlign;
  /** Gap between the trigger and the card, in px. */
  offset?: number;
  /** Accessible name for the card. */
  label?: string;
  /** Extra classes for the card (width, padding). */
  className?: string;
}

export function HoverCard({ trigger, children, open, defaultOpen = false, onOpenChange, openDelay = 500, closeDelay = 220, side = "bottom", align = "center", offset = 8, label, className }: HoverCardProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Avatar } from "@/components/astabyte/avatar";
import { Button } from "@/components/astabyte/button";
import { HoverCard } from "@/components/astabyte/hover-card";

const PEOPLE = {
  maya: { name: "Maya Lindqvist", handle: "maya", role: "Design systems", bio: "Writes about type, spacing and calm interfaces.", following: 182, followers: 4120 },
  jonah: { name: "Jonah Reyes", handle: "jonah", role: "Frontend engineer", bio: "Motion, accessibility and fast pages.", following: 96, followers: 1840 },
  priya: { name: "Priya Nair", handle: "priya", role: "Research", bio: "Asks people what they were trying to do, then waits.", following: 240, followers: 2310 },
};
type Person = (typeof PEOPLE)["maya"];

const link = "rounded-sm font-medium text-ink underline decoration-[color-mix(in_srgb,var(--color-brand)_45%,transparent)] underline-offset-4 outline-none transition-[text-decoration-color] duration-200 hover:decoration-brand focus-visible:ring-2 focus-visible:ring-brand/50 data-[state=open]:text-brand data-[state=open]:decoration-brand";
const roll = "transition-[transform,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none";

function Profile({ p, followed, onFollow }: { p: Person; followed: boolean; onFollow: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Avatar name={p.name} size="lg" status="online" />
        <Button size="sm" variant={followed ? "outline" : "accent"} aria-pressed={followed} onClick={onFollow} className="overflow-hidden">
          <span className="grid [&>*]:[grid-area:1/1]">
            <span className={`${roll} ${followed ? "-translate-y-5 opacity-0" : ""}`}>Follow</span>
            <span aria-hidden={!followed} className={`${roll} ${followed ? "" : "translate-y-5 opacity-0"}`}>Following</span>
          </span>
        </Button>
      </div>
      <div>
        <p className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">{p.name}</p>
        <p className="truncate text-[12.5px] text-mute">
          @{p.handle} · {p.role}
        </p>
      </div>
      <p className="text-[13.5px] leading-relaxed text-ink-2">{p.bio}</p>
      <p className="flex gap-4 text-[12.5px] text-mute">
        <span>
          <span className="font-medium tabular-nums text-ink">{p.following}</span> following
        </span>
        <span>
          <span className="font-medium tabular-nums text-ink">{(p.followers + (followed ? 1 : 0)).toLocaleString("en")}</span> followers
        </span>
      </p>
    </div>
  );
}

export default function HoverCardDemo() {
  const [followed, setFollowed] = useState<string[]>([]);

  const at = (p: Person) => (
    <HoverCard
      label={p.name}
      trigger={
        <a href={`#${p.handle}`} onClick={(e) => e.preventDefault()} className={link}>
          @{p.handle}
        </a>
      }
    >
      <Profile p={p} followed={followed.includes(p.handle)} onFollow={() => setFollowed((f) => (f.includes(p.handle) ? f.filter((h) => h !== p.handle) : [...f, p.handle]))} />
    </HoverCard>
  );

  return (
    <div className="flex min-h-[440px] w-full items-start justify-center p-4 pt-10 sm:p-10">
      <article className="w-full max-w-md rounded-2xl bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] sm:p-6">
        <p className="text-[12.5px] text-mute">Changelog · Version 2.4</p>
        <h3 className="mt-1.5 text-[22px] font-medium tracking-[-0.03em] text-ink">A calmer focus ring</h3>
        <p className="mt-2 text-[14px] text-mute">
          By {at(PEOPLE.maya)}, {at(PEOPLE.jonah)} and {at(PEOPLE.priya)}
        </p>
        <p className="mt-5 text-[14.5px] leading-relaxed text-ink-2">
          The ring is softer, and it stays put while you type. Twelve people who only use the keyboard tried it for a week, and every one of them kept it.
        </p>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">The spacing scale grew by one step too, so dense tables have room to breathe.</p>
      </article>
    </div>
  );
}
```
