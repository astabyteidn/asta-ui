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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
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
                { label: "Edit", icon: icon("M4.5 19.5 5 16 15.5 5.5a2.1 2.1 0 0 1 3 3L8 19ZM13.5 7.5l3 3"), shortcut: "⌘E", onSelect: pick("Edit") },
                { label: "Duplicate", icon: icon("M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"), shortcut: "⌘D", onSelect: pick("Duplicate") },
                { label: "Share", icon: icon("M8 9.5H6.5A1.5 1.5 0 0 0 5 11v8a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-8a1.5 1.5 0 0 0-1.5-1.5H16M12 14V3.5M8.5 7 12 3.5 15.5 7"), onSelect: pick("Share") },
              ],
            },
            {
              label: "Move",
              items: [
                { label: "Archive", icon: icon("M4 4.5h16a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-16a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1ZM5 8.5v10A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-10M10 12h4"), shortcut: "⌘A", onSelect: pick("Archive") },
                { label: "Move to folder", icon: icon("M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z"), disabled: true },
              ],
            },
            { items: [{ label: "Delete", icon: icon("M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5"), shortcut: "⌫", danger: true, onSelect: pick("Delete") }] },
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
