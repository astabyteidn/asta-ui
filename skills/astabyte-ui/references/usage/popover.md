# Popover (`popover`)

Install: `pnpm dlx asta-ui@latest add popover`. Import from `@/components/astabyte/popover`. Page: https://ui.astabyte.com/popover

## API

```tsx
export type PopoverSide = "top" | "right" | "bottom" | "left";

export type PopoverAlign = "start" | "center" | "end";

export interface PopoverTriggerProps {
  ref: (el: HTMLElement | null) => void;
  onClick: (e: MouseEvent<HTMLElement>) => void;
  "aria-haspopup": "dialog";
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
  "data-state": "open" | "closed";
}

export interface PopoverProps {
  /** A focusable element (it gets the props merged in), or a function that receives the props to spread. */
  trigger: ReactElement | ((props: PopoverTriggerProps, open: boolean) => ReactNode);
  /** Panel content, or a function that gets `close`. */
  children: ReactNode | ((api: { close: () => void }) => ReactNode);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: PopoverSide;
  align?: PopoverAlign;
  /** Gap between trigger and panel, in px. */
  offset?: number;
  /** Draw a small arrow pointing at the trigger. */
  arrow?: boolean;
  /** Accessible name for the panel. */
  label?: string;
  /** Extra classes for the panel (padding, width). */
  className?: string;
}

export function Popover({ trigger, children, open, defaultOpen = false, onOpenChange, side = "bottom", align = "center", offset = 8, arrow, label, className }: PopoverProps)
```

## Example

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/astabyte/avatar";
import { Button } from "@/components/astabyte/button";
import { Popover } from "@/components/astabyte/popover";
import { SegmentedControl } from "@/components/astabyte/segmented-control";

const LINK = "https://docs.astabyte.com/q4-launch-plan";

const PEOPLE = [
  { name: "Ana Lindqvist", role: "Product lead", status: "online" as const, docs: 42, since: "2023" },
  { name: "Kenji Moto", role: "Designer", status: "away" as const, docs: 18, since: "2024" },
  { name: "Priya Nair", role: "Engineer", status: "online" as const, docs: 31, since: "2022" },
];

const svg = "h-4 w-4";
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function CopyLink() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () => {
    navigator.clipboard?.writeText(LINK).catch(() => {});
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };
  const roll = "flex items-center justify-center gap-1.5 transition-[transform,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none";

  return (
    <Button variant="accent" data-autofocus onClick={copy} className="w-full overflow-hidden" aria-label={copied ? "Copied" : "Copy link"}>
      <span className="grid [&>*]:[grid-area:1/1]">
        <span className={`${roll} ${copied ? "-translate-y-6 opacity-0" : ""}`}>
          <svg viewBox="0 0 24 24" className={svg} {...line}>
            <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
          </svg>
          Copy link
        </span>
        <span className={`${roll} ${copied ? "" : "translate-y-6 opacity-0"}`}>
          <svg viewBox="0 0 24 24" className={svg} {...line} strokeWidth={2.25}>
            <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray="1" className="transition-[stroke-dashoffset] delay-100 duration-300 ease-[cubic-bezier(.16,1,.3,1)]" style={{ strokeDashoffset: copied ? 0 : 1 }} />
          </svg>
          Copied
        </span>
      </span>
    </Button>
  );
}

export default function PopoverDemo() {
  const [access, setAccess] = useState("view");

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-4 sm:p-10">
      <article className="w-full max-w-md rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <header className="flex items-center gap-1.5 p-3 pl-5">
          <p className="mr-auto min-w-0 truncate text-[12.5px] text-mute">Saved 4 minutes ago</p>
          {PEOPLE.map((p) => (
            <Popover
              key={p.name}
              side="top"
              arrow
              label={p.name}
              className="w-[248px] p-4"
              trigger={(props, open) => (
                <button
                  {...props}
                  type="button"
                  aria-label={p.name}
                  className={`-ml-2 rounded-full outline-none transition-transform duration-200 hover:z-10 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand/50 ${open ? "z-10 ring-2 ring-brand" : "ring-2 ring-paper"}`}
                >
                  <Avatar name={p.name} size="sm" />
                </button>
              )}
            >
              <div className="flex items-center gap-3">
                <Avatar name={p.name} status={p.status} />
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{p.name}</p>
                  <p className="truncate text-[12.5px] text-mute">{p.role}</p>
                </div>
              </div>
              <p className="mt-3 text-[13px] tabular-nums text-ink-2">
                {p.docs} documents since {p.since}
              </p>
              <Button size="sm" variant="outline" className="mt-3 w-full">
                Message
              </Button>
            </Popover>
          ))}
          <Popover
            align="end"
            label="Share Q4 launch plan"
            className="w-[320px] p-4"
            trigger={
              <Button size="sm" variant="accent" className="ml-2">
                Share
              </Button>
            }
          >
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Share this document</p>
                <p className="mt-0.5 text-[12.5px] text-mute">Anyone with the link can {access}.</p>
              </div>
              <SegmentedControl
                full
                size="sm"
                label="Link access"
                value={access}
                onChange={setAccess}
                segments={[
                  { value: "view", label: "View" },
                  { value: "comment", label: "Comment" },
                  { value: "edit", label: "Edit" },
                ]}
              />
              <CopyLink />
            </div>
          </Popover>
        </header>
        <div className="px-5 pb-7 pt-3 sm:px-8 sm:pb-9">
          <h3 className="text-[22px] font-medium tracking-[-0.03em] text-ink">Q4 launch plan</h3>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-2">We open the new pricing page on Monday. The changelog goes out the same morning, and a short demo follows on Wednesday.</p>
          <p className="mt-3 text-[14px] leading-relaxed text-mute">Support gets the help articles two days early, so the first replies are ready.</p>
        </div>
      </article>
    </div>
  );
}
```
