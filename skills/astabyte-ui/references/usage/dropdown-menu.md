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
  /** Makes the item a check item: the tick draws when it turns true, and picking it keeps the menu open. */
  checked?: boolean;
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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const COPY = icon("M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2");
const PIN = icon("M9 4h6l-.8 6 3.3 3.5h-11L9.8 10ZM12 13.5V20");
const FOLDER = icon("M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z");
const TRASH = icon("M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5");
const FILE = icon("M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5ZM13.5 3.5V8.5h5");

const ROW = 56;
const START = [
  { id: 1, name: "Launch plan", age: 2, edited: "2 hours ago" },
  { id: 2, name: "Pricing page copy", age: 26, edited: "Yesterday" },
  { id: 3, name: "Brand guide", age: 96, edited: "Monday" },
  { id: 4, name: "Customer interviews", age: 400, edited: "2 weeks ago" },
];
type Sort = "Newest" | "Oldest" | "Name";

export default function DropdownMenuDemo() {
  const [files, setFiles] = useState(START);
  const [current, setCurrent] = useState(2);
  const [pinned, setPinned] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>("Newest");

  const file = files.find((f) => f.id === current) ?? files[0];
  const order = [...files].sort((a, b) => {
    if ((a.id === pinned) !== (b.id === pinned)) return a.id === pinned ? -1 : 1;
    return sort === "Name" ? a.name.localeCompare(b.name) : sort === "Newest" ? a.age - b.age : b.age - a.age;
  });

  const duplicate = () => {
    const id = Math.max(...files.map((f) => f.id)) + 1;
    setFiles([...files, { id, name: `${file.name} copy`, age: 0, edited: "Just now" }]);
    setCurrent(id);
  };
  const remove = () => {
    const left = files.filter((f) => f.id !== file.id);
    setFiles(left.length ? left : START);
    setCurrent((left[0] ?? START[0]).id);
  };

  return (
    <div className="flex min-h-[460px] w-full justify-center p-4 pt-8 sm:p-10">
      <section className="w-full max-w-md">
        <header className="flex items-center gap-2 pb-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-[16px] font-medium tracking-[-0.02em] text-ink">Documents</h3>
            <p className="text-[12.5px] tabular-nums text-mute">{files.length} files</p>
          </div>
          <DropdownMenu
            align="end"
            variant="ghost"
            className="h-9 px-3 text-[13px]"
            groups={[{ label: "Sort by", items: (["Newest", "Oldest", "Name"] as const).map((s) => ({ label: s, checked: s === sort, onSelect: () => setSort(s) })) }]}
          >
            {sort}
          </DropdownMenu>
          <DropdownMenu
            align="end"
            className="h-9 px-3 text-[13px]"
            groups={[
              {
                label: file.name,
                items: [
                  { label: "Duplicate", icon: COPY, shortcut: "⌘D", onSelect: duplicate },
                  { label: "Pin to top", icon: PIN, checked: pinned === file.id, onSelect: () => setPinned(pinned === file.id ? null : file.id) },
                  { label: "Move to folder", icon: FOLDER, disabled: true },
                ],
              },
              { items: [{ label: "Delete", icon: TRASH, shortcut: "⌫", danger: true, onSelect: remove }] },
            ]}
          >
            Options
          </DropdownMenu>
        </header>

        <ul className="relative" style={{ height: files.length * ROW }}>
          {files.map((f) => {
            const on = f.id === file.id;
            return (
              <li
                key={f.id}
                className="absolute inset-x-0 top-0 transition-transform duration-[400ms] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
                style={{ height: ROW, transform: `translateY(${order.indexOf(f) * ROW}px)` }}
              >
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCurrent(f.id)}
                  className={`flex h-[52px] w-full items-center gap-3 rounded-xl px-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${on ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)]" : "hover:bg-ink/4"}`}
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg [&_svg]:h-[18px] [&_svg]:w-[18px] ${on ? "bg-brand text-on-brand" : "bg-ink/6 text-mute"}`}>{FILE}</span>
                  <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-ink">{f.name}</span>
                  {f.id === pinned && <span className="text-brand [&_svg]:h-4 [&_svg]:w-4">{PIN}</span>}
                  <span className="shrink-0 text-[12.5px] text-mute">{f.edited}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
```
