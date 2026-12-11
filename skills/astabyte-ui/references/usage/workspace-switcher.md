# Workspace switcher (`workspace-switcher`)

Install: `pnpm dlx asta-ui@latest add workspace-switcher`. Import from `@/components/astabyte/workspace-switcher`. Page: https://ui.astabyte.com/workspace-switcher

## API

```tsx
export interface Workspace {
  id: string;
  name: string;
  /** A short tag after the name, e.g. "Pro" or "Free". */
  plan?: string;
  /** A logo URL. Falls back to the first letter. */
  logo?: string;
  /** Muted text under the name in the list, e.g. "4 members". */
  meta?: string;
}

export interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string, workspace: Workspace) => void;
  /** Shows a "New workspace" row at the bottom. */
  onCreate?: () => void;
  createLabel?: string;
  /** Who is signed in, shown at the top of the menu. */
  account?: { name: string; email?: string };
  /** Extra rows under the list, e.g. settings or sign out. */
  footer?: ReactNode;
  className?: string;
}

export function WorkspaceSwitcher({ workspaces, value, defaultValue, onChange, onCreate, createLabel = "New workspace", account, footer, className }: WorkspaceSwitcherProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { WorkspaceSwitcher, type Workspace } from "@/components/astabyte/workspace-switcher";

const WORKSPACES: Workspace[] = [
  { id: "studio", name: "Astabyte Studio", plan: "Pro", meta: "12 members", logo: "/lab/art/poppies.webp" },
  { id: "labs", name: "Astabyte Labs", plan: "Team", meta: "4 members", logo: "/lab/art/hoarfrost.webp" },
  { id: "me", name: "Personal", plan: "Free", meta: "Just you" },
];

const FILES: Record<string, [art: string, name: string, when: string][]> = {
  studio: [
    ["bathers", "Autumn campaign", "12 minutes ago"],
    ["parasol", "Poster series", "Yesterday"],
    ["wheat", "Homepage hero", "Monday"],
    ["grande-jatte", "Brand guide", "Last week"],
  ],
  labs: [
    ["hoarfrost", "Grain study", "1 hour ago"],
    ["grande-jatte", "Dot pattern", "Tuesday"],
  ],
  me: [
    ["wheat", "Holiday album", "Sunday"],
    ["parasol", "Birthday card", "2 weeks ago"],
    ["bathers", "Kitchen mood", "Last month"],
  ],
};

const NAV: [label: string, path: string][] = [
  ["Recents", "M12 7.5V12l3 2M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"],
  ["Drafts", "M7 3.5h7l4.5 4.5v12.5h-11.5zM13.5 3.5V8.5h5"],
  ["Projects", "M3.5 6.5h6l2 2.5h9v10h-17z"],
  ["Trash", "M4.5 6.5h15M9 6.5v-2h6v2M6.5 6.5l1 13.5h9l1-13.5"],
];

export default function WorkspaceSwitcherDemo() {
  const [ws, setWs] = useState("studio");
  const [extra, setExtra] = useState(0);
  const list = [...WORKSPACES, ...Array.from({ length: extra }, (_, i) => ({ id: `new-${i}`, name: `Untitled ${i + 1}`, plan: "Free", meta: "Just you" }))];
  const files = FILES[ws] ?? [];

  return (
    <div className="flex min-h-[460px] w-full items-start justify-center p-4 sm:p-8">
      <div className="flex min-h-[400px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] sm:flex-row">
        <aside className="shrink-0 bg-paper-2 p-2 sm:w-60">
          <WorkspaceSwitcher
            workspaces={list}
            value={ws}
            onChange={setWs}
            onCreate={() => {
              setExtra((n) => n + 1);
              setWs(`new-${extra}`);
            }}
            account={{ name: "Rina Putri", email: "rina@astabyte.com" }}
          />
          <nav className="mt-3 hidden space-y-0.5 sm:block">
            {NAV.map(([label, d], i) => (
              <span key={label} aria-current={i === 0 ? "page" : undefined} className={`flex h-9 items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] ${i === 0 ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] font-medium text-brand" : "text-ink-2"}`}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={d} />
                </svg>
                {label}
              </span>
            ))}
          </nav>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          <p className="text-[16px] font-medium tracking-[-0.02em] text-ink">Recents</p>
          {files.length ? (
            <div key={ws} className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">
              {files.map(([art, name, when]) => (
                <div key={name} className="min-w-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none starting:translate-y-1.5 starting:opacity-0">
                  <img src={`/lab/art/${art}.webp`} alt="" width={320} height={200} loading="lazy" className="aspect-[16/10] w-full rounded-lg object-cover" />
                  <p className="mt-2 truncate text-[13.5px] font-medium text-ink">{name}</p>
                  <p className="truncate text-[12.5px] text-mute">{when}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid flex-1 place-content-center justify-items-center gap-1 py-10 text-center">
              <p className="text-[14px] font-medium text-ink">Nothing here yet</p>
              <p className="text-[13px] text-mute">Files you open show up here.</p>
              <Button size="sm" variant="outline" className="mt-3" onClick={() => setWs("studio")}>
                Back to Studio
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
```
