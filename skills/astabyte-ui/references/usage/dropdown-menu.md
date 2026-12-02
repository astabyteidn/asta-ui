# Dropdown menu (`dropdown-menu`)

Install: `pnpm dlx asta-ui@latest add dropdown-menu`. Import from `@/components/astabyte/dropdown-menu`. Page: https://ui.astabyte.com/dropdown-menu

## API

```tsx
export interface MenuItem {
  label: string;
  icon?: ReactNode;
  /** Shown on the right, e.g. "⌘D". Display only. */
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface MenuGroup {
  label?: string;
  items: MenuItem[];
}

export interface DropdownMenuProps {
  /** Trigger content. */
  children: ReactNode;
  groups: MenuGroup[];
  align?: "start" | "end";
  variant?: ButtonVariant;
  className?: string;
  /** Accessible name for the trigger when its content is only an icon. */
  label?: string;
}

export function DropdownMenu({ children, groups, align = "start", variant = "outline", className, label }: DropdownMenuProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { DropdownMenu } from "@/components/astabyte/dropdown-menu";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function DropdownMenuDemo() {
  const [last, setLast] = useState("Nothing yet");
  const pick = (label: string) => () => setLast(label);

  return (
    <div className="relative flex min-h-[420px] w-full flex-col items-center justify-start gap-4 p-6 pt-16 sm:p-10 sm:pt-20">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <DropdownMenu
          groups={[
            {
              items: [
                { label: "Edit", icon: icon("M10.5 3.5l2 2L6 12H4v-2l6.5-6.5Z"), shortcut: "⌘E", onSelect: pick("Edit") },
                { label: "Duplicate", icon: icon("M5.5 5.5h7v7h-7zM3.5 10.5v-7h7"), shortcut: "⌘D", onSelect: pick("Duplicate") },
                { label: "Share", icon: icon("M8 2.5v8M5 5.5l3-3 3 3M3.5 9.5v4h9v-4"), onSelect: pick("Share") },
              ],
            },
            {
              label: "Move",
              items: [
                { label: "Archive", icon: icon("M2.5 4h11v3h-11zM3.5 7v6h9V7M6.5 9.5h3"), shortcut: "⌘A", onSelect: pick("Archive") },
                { label: "Move to folder", icon: icon("M2.5 4.5h4l1.5 1.5h5.5v6.5h-11z"), disabled: true },
              ],
            },
            { items: [{ label: "Delete", icon: icon("M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5"), shortcut: "⌫", danger: true, onSelect: pick("Delete") }] },
          ]}
        >
          Options
        </DropdownMenu>

        <DropdownMenu
          align="end"
          variant="ghost"
          label="More"
          groups={[
            {
              label: "Sort by",
              items: [
                { label: "Newest", onSelect: pick("Sort: Newest") },
                { label: "Oldest", onSelect: pick("Sort: Oldest") },
                { label: "Name", onSelect: pick("Sort: Name") },
              ],
            },
          ]}
        >
          Sort
        </DropdownMenu>
      </div>
      <p className="text-[13px] text-mute" aria-live="polite">
        Selected: <span className="text-ink">{last}</span>
      </p>
      <p className="mt-auto text-[12px] text-mute">Try the keyboard: ↓ to open, type a letter to jump, Esc to close.</p>
    </div>
  );
}
```
