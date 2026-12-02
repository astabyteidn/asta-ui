# Context menu (`context-menu`)

Install: `pnpm dlx asta-ui@latest add context-menu`. Import from `@/components/astabyte/context-menu`. Page: https://ui.astabyte.com/context-menu

## API

```tsx
export interface ContextMenuItem {
  label: string;
  icon?: ReactNode;
  /** Shown on the right, e.g. "⌘C". Display only. */
  shortcut?: string;
  disabled?: boolean;
  onSelect?: () => void;
  /** Nested items open as a submenu to the side. */
  items?: ContextMenuEntry[];
}

export type ContextMenuEntry = ContextMenuItem | "separator";

export interface ContextMenuProps {
  items: ContextMenuEntry[];
  /** The area that listens for right-click, long-press and Shift+F10. */
  children: ReactNode;
  /** Accessible name for the menu. */
  label?: string;
  /** Keep the menu inside this area instead of the viewport. */
  contained?: boolean;
  disabled?: boolean;
  /** Long-press time on touch, in ms. */
  longPress?: number;
  onOpenChange?: (open: boolean) => void;
  /** Classes for the target area. */
  className?: string;
  /** Classes for the menu panel. */
  menuClassName?: string;
}

export function ContextMenu({ items, children, label, contained = false, disabled = false, longPress = 500, onOpenChange, className, menuClassName }: ContextMenuProps)
```

## Example

```tsx
"use client";

import { useState, type ReactNode } from "react";
import { ContextMenu, type ContextMenuEntry } from "@/components/astabyte/context-menu";

const icon = (d: string): ReactNode => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function ContextMenuDemo() {
  const [last, setLast] = useState<string | null>(null);
  const act = (label: string) => () => setLast(label);

  const items: ContextMenuEntry[] = [
    { label: "Open", icon: icon("M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z"), shortcut: "⌘O", onSelect: act("Opened") },
    { label: "Copy link", icon: icon("M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"), shortcut: "⌘L", onSelect: act("Link copied") },
    { label: "Duplicate", icon: icon("M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"), shortcut: "⌘D", onSelect: act("Duplicated") },
    "separator",
    {
      label: "Move to",
      icon: icon("M4 12h15M13 6l6 6-6 6"),
      items: [
        { label: "Inbox", onSelect: act("Moved to Inbox") },
        { label: "Shared with me", onSelect: act("Moved to Shared with me") },
        { label: "Archive", onSelect: act("Moved to Archive") },
      ],
    },
    { label: "Rename", icon: icon("M4.5 19.5 5 16 15.5 5.5a2.1 2.1 0 0 1 3 3L8 19ZM13.5 7.5l3 3"), shortcut: "F2", onSelect: act("Renaming") },
    { label: "Add to favourites", icon: icon("M12 3.8l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8Z"), disabled: true },
    "separator",
    { label: "Move to trash", icon: icon("M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5"), shortcut: "⌫", onSelect: act("Moved to trash") },
  ];

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-md flex-col gap-4">
        <ContextMenu items={items} label="File actions" contained className="rounded-xl">
          <div className="flex flex-col gap-3 rounded-xl bg-paper-2 p-3">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[10px]">
              <img src="/lab/headphones.jpg" alt="" draggable={false} className="h-full w-full object-cover" />
            </div>
            <div className="flex items-center justify-between gap-3 px-1 pb-1">
              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">studio-shot-04.jpg</p>
                <p className="mt-0.5 text-[12.5px] text-mute">2.4 MB · Edited yesterday</p>
              </div>
              <span className="shrink-0 text-[12px] text-mute">JPG</span>
            </div>
          </div>
        </ContextMenu>
        <p className="text-center text-[12.5px] text-mute" aria-live="polite">
          {last ? (
            <>
              <span className="text-ink-2">{last}</span> · right-click again
            </>
          ) : (
            "Right-click the card, long-press on touch, or focus it and press Shift+F10."
          )}
        </p>
      </div>
    </div>
  );
}
```
