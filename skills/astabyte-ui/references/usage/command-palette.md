# Command palette (`command-palette`)

Install: `pnpm dlx asta-ui@latest add command-palette`. Import from `@/components/astabyte/command-palette`. Page: https://ui.astabyte.com/command-palette

## API

```tsx
export interface Command {
  id: string;
  label: string;
  group: string;
  icon?: ReactNode;
  /** Muted text on the right, e.g. a role or when it was last open. */
  hint?: string;
  /** Shortcut shown as key chips on the right, e.g. "⌘N" or "G D". */
  shortcut?: string;
  /** Extra words that match as a plain substring, e.g. synonyms or a description. */
  keywords?: string;
  onSelect?: () => void;
}

export function fuzzy(text: string, query: string)

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: Command[];
  /** Order of groups; groups not listed follow in the order they appear. */
  groups?: string[];
  placeholder?: string;
  /** `contained` positions it inside the nearest relative parent instead of over the whole page. */
  contained?: boolean;
  className?: string;
}

export function CommandPalette({ open, onOpenChange, commands, groups, placeholder = "Type a command or search…", contained = false, className }: CommandPaletteProps)
```

## Example

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/astabyte/avatar";
import { Button } from "@/components/astabyte/button";
import { CommandPalette, type Command } from "@/components/astabyte/command-palette";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const DOC = icon("M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5");

const PAGES: Record<string, [title: string, meta: string][]> = {
  Projects: [
    ["Autumn campaign", "Edited 12 minutes ago"],
    ["Poster series", "Edited yesterday"],
    ["Brand guide", "Edited on Monday"],
  ],
  Invoices: [
    ["November", "$480, paid"],
    ["October", "$480, paid"],
    ["September", "$420, paid"],
  ],
  Team: [
    ["Maya Lindqvist", "Design lead"],
    ["Jonah Reyes", "Engineer"],
    ["Priya Nair", "Research"],
  ],
};

export default function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState("Projects");
  const [made, setMade] = useState(0);
  const [note, setNote] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const inside = useRef(false);

  // ⌘J or Ctrl+J opens it, but only while the pointer or focus is inside this demo.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const here = inside.current || root.current?.contains(document.activeElement);
      if (here && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visit = (name: string) => () => {
    setPage(name);
    setNote("");
  };
  const commands: Command[] = [
    { id: "p1", group: "Go to", label: "Projects", icon: DOC, shortcut: "G P", onSelect: visit("Projects") },
    { id: "p2", group: "Go to", label: "Invoices", icon: DOC, shortcut: "G I", keywords: "billing payment", onSelect: visit("Invoices") },
    { id: "p3", group: "Go to", label: "Team", icon: DOC, shortcut: "G T", keywords: "members people", onSelect: visit("Team") },
    {
      id: "a1",
      group: "Actions",
      label: "New project",
      icon: icon("M12 5v14M5 12h14"),
      shortcut: "⌘N",
      keywords: "create add",
      onSelect: () => {
        visit("Projects")();
        setMade((n) => n + 1);
      },
    },
    { id: "a2", group: "Actions", label: "Copy link to this page", icon: icon("M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"), shortcut: "⌘⇧C", onSelect: () => setNote("Link copied") },
    ...PAGES.Team.map(([name, role], i) => ({ id: `t${i}`, group: "People", label: name, hint: role, icon: <Avatar name={name} size="xs" />, onSelect: visit("Team") })),
  ];
  const rows = page === "Projects" ? [...Array.from({ length: made }, (_, i) => [`Untitled ${made - i}`, "Just now"]), ...PAGES.Projects].slice(0, 5) : PAGES[page];

  return (
    <div
      ref={root}
      onPointerEnter={() => (inside.current = true)}
      onPointerLeave={() => (inside.current = false)}
      className="relative flex min-h-[500px] w-full items-start justify-center overflow-hidden p-4 sm:p-8"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <header className="flex items-center gap-4 border-b border-ink/8 p-3 pl-5">
          <span className="text-[15px] font-medium tracking-[-0.02em] text-ink max-sm:hidden">Astabyte</span>
          <Button
            variant="outline"
            kbd="⌘J"
            onClick={() => setOpen(true)}
            className="ml-auto w-full font-normal sm:max-w-[320px] [&>span]:w-full"
            iconLeft={icon("M4.5 10.5a6 6 0 1 0 12 0a6 6 0 1 0-12 0M15 15l5 5")}
          >
            <span className="mr-auto text-mute">Search or run a command</span>
          </Button>
        </header>
        <div className="p-5">
          <p className="flex items-baseline justify-between text-[17px] font-medium tracking-[-0.02em] text-ink">
            {page}
            <span role="status" className="text-[13px] font-normal tracking-normal text-brand">
              {note}
            </span>
          </p>
          <ul className="mt-2">
            {rows.map(([title, meta]) => (
              <li key={title} className="flex items-center gap-3 border-b border-ink/8 py-3 transition-[transform,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] last:border-0 motion-reduce:transition-none starting:translate-y-1 starting:opacity-0">
                {page === "Team" ? <Avatar name={title} size="sm" /> : <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink/6 text-mute [&_svg]:h-4 [&_svg]:w-4">{DOC}</span>}
                <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-ink">{title}</span>
                <span className="shrink-0 text-[13px] tabular-nums text-mute">{meta}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <CommandPalette open={open} onOpenChange={setOpen} commands={commands} groups={["Go to", "Actions", "People"]} placeholder="Search pages, actions and people" contained />
    </div>
  );
}
```
