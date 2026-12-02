# Command palette (`command-palette`)

Install: `pnpm dlx asta-ui@latest add command-palette`. Import from `@/components/astabyte/command-palette`. Page: https://ui.astabyte.com/command-palette

## API

```tsx
export interface Command {
  id: string;
  label: string;
  group: string;
  icon?: ReactNode;
  /** Shortcut hint shown on the right, e.g. "⌘N". */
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
import { Button } from "@/components/astabyte/button";
import { CommandPalette, type Command } from "@/components/astabyte/command-palette";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const DOC = "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5";
const CLOCK = "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M12 7.5V12l3 2";

export default function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const inside = useRef(false);

  // ⌘J / Ctrl+J opens it, but only while the pointer or focus is inside this demo.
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

  const go = (label: string) => () => setLast(label);
  const commands: Command[] = [
    { id: "r1", group: "Recent", label: "Pricing page", icon: icon(CLOCK), onSelect: go("Pricing page") },
    { id: "r2", group: "Recent", label: "Invite teammates", icon: icon(CLOCK), onSelect: go("Invite teammates") },
    { id: "p1", group: "Pages", label: "Dashboard", icon: icon(DOC), shortcut: "G D", onSelect: go("Dashboard") },
    { id: "p2", group: "Pages", label: "Projects", icon: icon(DOC), shortcut: "G P", onSelect: go("Projects") },
    { id: "p3", group: "Pages", label: "Billing and invoices", icon: icon(DOC), keywords: "payment plan", onSelect: go("Billing and invoices") },
    { id: "p4", group: "Pages", label: "Team settings", icon: icon(DOC), keywords: "members", onSelect: go("Team settings") },
    { id: "a1", group: "Actions", label: "Create new project", icon: icon("M12 5v14M5 12h14"), shortcut: "⌘N", onSelect: go("Create new project") },
    { id: "a2", group: "Actions", label: "Copy current link", icon: icon("M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"), shortcut: "⌘⇧C", onSelect: go("Copy current link") },
    { id: "a3", group: "Actions", label: "Switch theme", icon: icon("M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"), keywords: "dark light mode", onSelect: go("Switch theme") },
    { id: "a4", group: "Actions", label: "Log out", icon: icon("M10 4.5H6A1.5 1.5 0 0 0 4.5 6v12A1.5 1.5 0 0 0 6 19.5h4M10 12h10M16 8l4 4-4 4"), onSelect: go("Log out") },
  ];

  return (
    <div
      ref={root}
      onPointerEnter={() => (inside.current = true)}
      onPointerLeave={() => (inside.current = false)}
      className="relative flex min-h-[420px] w-full flex-col items-center justify-center gap-4 overflow-hidden p-4 sm:p-8"
    >
      <Button
        variant="outline"
        kbd="⌘J"
        onClick={() => setOpen(true)}
        className="w-full max-w-[300px] !justify-between font-normal text-mute"
        iconLeft={icon("M4.5 10.5a6 6 0 1 0 12 0a6 6 0 1 0-12 0M15 15l5 5")}
      >
        <span className="mr-auto">Search or run a command…</span>
      </Button>
      <p className="text-[13px] text-mute" aria-live="polite">
        {last ? (
          <>
            Ran <span className="text-ink">{last}</span>
          </>
        ) : (
          "Click it, or hover here and press ⌘J."
        )}
      </p>

      <CommandPalette open={open} onOpenChange={setOpen} commands={commands} groups={["Recent", "Pages", "Actions"]} contained />
    </div>
  );
}
```
