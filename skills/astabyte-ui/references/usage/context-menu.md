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
  /** Classes for the target area. It carries `data-state="open"` while its menu is up. */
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
import { Button } from "@/components/astabyte/button";
import { ContextMenu, type ContextMenuEntry } from "@/components/astabyte/context-menu";

const icon = (d: string): ReactNode => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const LINK = icon("M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1");
const COPY = icon("M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2");
const STAR = icon("M12 3.8l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8Z");
const MOVE = icon("M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z");
const TRASH = icon("M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5");

const START = [
  { id: 1, name: "Sunday afternoon", file: "grande-jatte" },
  { id: 2, name: "Parasol", file: "parasol" },
  { id: 3, name: "Wheat field", file: "wheat" },
  { id: 4, name: "Hoarfrost", file: "hoarfrost" },
];

export default function ContextMenuDemo() {
  const [files, setFiles] = useState(START);
  const [starred, setStarred] = useState<number[]>([2]);
  const [note, setNote] = useState("Right-click or hold a picture");

  const drop = (f: (typeof START)[number], where: string) => {
    setFiles((all) => all.filter((x) => x.id !== f.id));
    setNote(`${f.name} moved to ${where}`);
  };

  const menu = (f: (typeof START)[number]): ContextMenuEntry[] => [
    { label: "Copy link", icon: LINK, shortcut: "⌘L", onSelect: () => setNote(`Link to ${f.name} copied`) },
    {
      label: "Duplicate",
      icon: COPY,
      shortcut: "⌘D",
      disabled: files.length > 5,
      onSelect: () => {
        setFiles((all) => all.flatMap((x) => (x.id === f.id ? [x, { ...f, id: Date.now(), name: `${f.name} copy` }] : [x])));
        setNote(`${f.name} duplicated`);
      },
    },
    {
      label: starred.includes(f.id) ? "Remove star" : "Add star",
      icon: STAR,
      shortcut: "S",
      onSelect: () => setStarred((s) => (s.includes(f.id) ? s.filter((x) => x !== f.id) : [...s, f.id])),
    },
    { label: "Move to", icon: MOVE, items: ["Moodboard", "Client work", "Archive"].map((w) => ({ label: w, onSelect: () => drop(f, w) })) },
    "separator",
    { label: "Move to trash", icon: TRASH, shortcut: "⌫", onSelect: () => drop(f, "trash") },
  ];

  return (
    <div className="flex min-h-[460px] w-full justify-center p-4 pt-8 sm:p-10">
      <section className="w-full max-w-lg">
        <header className="flex min-h-9 items-center justify-between gap-3 pb-4">
          <div className="min-w-0">
            <h3 className="text-[16px] font-medium tracking-[-0.02em] text-ink">Paintings</h3>
            <p className="truncate text-[12.5px] text-mute" aria-live="polite">
              {note}
            </p>
          </div>
          {files.length < START.length && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setFiles(START);
                setNote("Everything is back");
              }}
            >
              Undo
            </Button>
          )}
        </header>
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {files.map((f) => (
            <ContextMenu
              key={f.id}
              items={menu(f)}
              label={`Actions for ${f.name}`}
              className="group/tile cursor-default rounded-xl p-1.5 transition-[background-color,box-shadow] duration-150 hover:bg-ink/4 data-[state=open]:bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] data-[state=open]:shadow-[0_0_0_1.5px_var(--color-brand)]"
            >
              <img src={`/lab/art/${f.file}.webp`} alt="" width={240} height={160} loading="lazy" draggable={false} className="aspect-[3/2] w-full rounded-lg object-cover" />
              <p className="flex items-center gap-1.5 px-1 pb-0.5 pt-2 text-[13.5px] text-ink">
                <span className="truncate">{f.name}</span>
                {starred.includes(f.id) && <span className="shrink-0 text-brand [&_path]:fill-current [&_svg]:h-3.5 [&_svg]:w-3.5">{STAR}</span>}
              </p>
            </ContextMenu>
          ))}
        </div>
      </section>
    </div>
  );
}
```
