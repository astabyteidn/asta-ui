# Menubar (`menubar`)

Install: `pnpm dlx asta-ui@latest add menubar`. Import from `@/components/astabyte/menubar`. Page: https://ui.astabyte.com/menubar

## API

```tsx
export type MenubarItem =
  | (Common & { type?: "item"; icon?: ReactNode; onSelect?: () => void })
  | (Common & { type: "checkbox"; checked: boolean; onCheckedChange: (checked: boolean) => void })
  | (Common & { type: "radio"; checked: boolean; onSelect: () => void })
  | { type: "separator" }
  | { type: "label"; label: string };

export interface MenubarMenu {
  label: string;
  items: MenubarItem[];
}

export interface MenubarProps {
  menus: MenubarMenu[];
  /** Accessible name for the bar. */
  label?: string;
  className?: string;
}

export function Menubar({ menus, label = "Menu bar", className }: MenubarProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Checkbox } from "@/components/astabyte/checkbox";
import { Menubar, type MenubarMenu } from "@/components/astabyte/menubar";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const I = {
  save: icon("M5 4.5h11l3.5 3.5v11.5h-14.5zM8.5 4.5v4h6v-4M8.5 19.5v-6h7v6"),
  pdf: icon("M7 3.5h7l4.5 4.5v12.5h-11.5zM12 10.5v6m-2.5-2.5 2.5 2.5 2.5-2.5"),
  share: icon("M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3.5 19.5c.6-3 3-5 6-5s5.4 2 6 5M18 8v6M15 11h6"),
  undo: icon("M8.5 5 4.5 9l4 4M5 9h9a5 5 0 0 1 0 10h-4"),
  redo: icon("m15.5 5 4 4-4 4M19 9h-9a5 5 0 0 0 0 10h4"),
  todo: icon("M4.5 4.5h15v15h-15zM8.5 12l2.5 2.5 4.5-5"),
  quote: icon("M5.5 5v14M10 8h9M10 12h9M10 16h5"),
  rule: icon("M4 12h16M8 7h8M8 17h8"),
};

type Kind = "todo" | "quote" | "rule";

export default function MenubarDemo() {
  // Everything added from Insert, in order. Undo and Redo move `n` through it.
  const [added, setAdded] = useState<Kind[]>([]);
  const [n, setN] = useState(0);
  const [saved, setSaved] = useState(0);
  const [done, setDone] = useState([true, true, false]);
  const [ruler, setRuler] = useState(false);
  const [count, setCount] = useState(true);
  const [zoom, setZoom] = useState(100);

  const insert = (k: Kind) => () => {
    setAdded([...added.slice(0, n), k]);
    setN(n + 1);
  };

  const menus: MenubarMenu[] = [
    {
      label: "File",
      items: [
        { label: "Save", icon: I.save, shortcut: "⌘S", disabled: n === saved, onSelect: () => setSaved(n) },
        { label: "Export as PDF", icon: I.pdf, shortcut: "⌘E" },
        { type: "separator" },
        { label: "Share with team", icon: I.share, disabled: true },
      ],
    },
    {
      label: "Edit",
      items: [
        { label: "Undo", icon: I.undo, shortcut: "⌘Z", disabled: n === 0, onSelect: () => setN(n - 1) },
        { label: "Redo", icon: I.redo, shortcut: "⇧⌘Z", disabled: n === added.length, onSelect: () => setN(n + 1) },
      ],
    },
    {
      label: "Insert",
      items: [
        { label: "To-do", icon: I.todo, onSelect: insert("todo") },
        { label: "Quote", icon: I.quote, onSelect: insert("quote") },
        { label: "Divider", icon: I.rule, onSelect: insert("rule") },
      ],
    },
    {
      label: "View",
      items: [
        { type: "checkbox", label: "Ruler", shortcut: "⌘R", checked: ruler, onCheckedChange: setRuler },
        { type: "checkbox", label: "Word count", checked: count, onCheckedChange: setCount },
        { type: "separator" },
        { type: "label", label: "Zoom" },
        ...[90, 100, 115].map((z) => ({ type: "radio" as const, label: `${z}%`, checked: zoom === z, onSelect: () => setZoom(z) })),
      ],
    },
  ];

  return (
    <div className="flex min-h-[480px] w-full items-start justify-center p-4 sm:p-8">
      <div className="flex w-full max-w-[640px] flex-col rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <div className="flex items-center px-2 py-1.5">
          <Menubar menus={menus} label="Notes" />
          <span className="ml-auto hidden pr-2 text-[12.5px] text-mute sm:block">{n === saved ? "Saved" : "Edited"}</span>
        </div>

        <div className="mx-1.5 mb-1.5 min-h-[340px] rounded-[10px] bg-paper-2 px-5 py-6 sm:px-10">
          {ruler && (
            <div
              aria-hidden
              className="mb-5 h-2.5 border-b border-ink/15 bg-[repeating-linear-gradient(to_right,color-mix(in_srgb,var(--color-ink)_22%,transparent)_0_1px,transparent_1px_12px)] transition-opacity duration-200 starting:opacity-0"
            />
          )}
          <div style={{ fontSize: `${(zoom / 100) * 15}px` }} className="max-w-[460px] space-y-[.8em] leading-relaxed text-ink-2">
            <p className="text-[1.65em] font-medium leading-tight tracking-[-0.035em] text-ink">Launch week</p>
            <p>The new pricing page goes live on Monday. Wednesday is for the changelog and a short video, so the newsletter has something to show on Friday.</p>
            <div className="space-y-1">
              {["Proofread the pricing page", "Pick three screenshots", "Record the video"].map((t, i) => (
                <Checkbox key={t} label={t} checked={done[i]} onCheckedChange={(v) => setDone(done.map((d, j) => (j === i ? v : d)))} />
              ))}
            </div>
            {added.slice(0, n).map((k, i) => (
              <div key={i} className="transition-[transform,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none starting:translate-y-1.5 starting:opacity-0">
                {k === "todo" && <Checkbox label="Book the meeting room" />}
                {k === "quote" && <p className="border-l-2 border-brand pl-3 text-ink">Ship the small thing first.</p>}
                {k === "rule" && <hr className="border-ink/10" />}
              </div>
            ))}
          </div>
          {count && <p className="mt-7 text-[12.5px] tabular-nums text-mute">{42 + added.slice(0, n).filter((k) => k !== "rule").length * 5} words</p>}
        </div>
      </div>
    </div>
  );
}
```
