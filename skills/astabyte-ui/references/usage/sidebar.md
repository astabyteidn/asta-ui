# Sidebar (`sidebar`)

Install: `pnpm dlx asta-ui@latest add sidebar`. Import from `@/components/astabyte/sidebar`. Page: https://ui.astabyte.com/sidebar

## API

```tsx
export interface SidebarItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** Small count on the right. In the icon rail it becomes a dot. */
  badge?: number;
}

export interface SidebarGroup {
  label?: string;
  items: SidebarItem[];
}

export interface SidebarWorkspace {
  id: string;
  name: string;
  plan?: string;
  /** Square logo. Leave it out and the first letter is used. */
  logo?: ReactNode;
}

export interface SidebarPromo {
  title: string;
  text?: string;
  icon?: ReactNode;
  onClick?: () => void;
  /** Shows a close button. The card hides itself and this is called. */
  onDismiss?: () => void;
}

export interface SidebarProps {
  /** Wordmark at the top. Defaults to the current workspace name. */
  brand?: ReactNode;
  groups: SidebarGroup[];
  /** Links pinned to the bottom, under the promo card. */
  footer?: SidebarItem[];
  promo?: SidebarPromo;
  /** The brand button near the bottom, for an upgrade or a plan. */
  cta?: { label: string; icon?: ReactNode; onClick?: () => void };
  /** Workspace switcher at the very bottom. The menu opens upward. */
  workspaces?: SidebarWorkspace[];
  defaultWorkspace?: string;
  onWorkspaceChange?: (id: string) => void;
  /** Controlled active item. Leave it out and the sidebar tracks clicks itself. */
  active?: string;
  defaultActive?: string;
  onNavigate?: (id: string) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  user?: { name: string; email: string; src?: string };
  className?: string;
}

export function Sidebar({
  brand,
  groups,
  footer = [],
  promo,
  cta,
  workspaces = [],
  defaultWorkspace,
  onWorkspaceChange,
  active: activeProp,
  defaultActive,
  onNavigate,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  user,
  className,
}: SidebarProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { Sidebar, type SidebarGroup, type SidebarItem } from "@/components/astabyte/sidebar";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const GROUPS: SidebarGroup[] = [
  {
    items: [
      { id: "home", label: "Home", icon: icon("M4 10.5 12 4l8 6.5M6 9v10.5h12V9M10 19.5v-5h4v5") },
      { id: "projects", label: "Projects", icon: icon("M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z") },
      { id: "review", label: "Review", icon: icon("M5 5.5h14v10h-9l-4 3.5v-3.5H5z"), badge: 3 },
      { id: "assets", label: "Assets", icon: icon("M12 4l8.5 4.5L12 13 3.5 8.5ZM3.5 12.5l8.5 4.5 8.5-4.5M3.5 16.5l8.5 4.5 8.5-4.5") },
    ],
  },
  {
    label: "Pinned",
    items: [
      { id: "autumn", label: "Autumn campaign", icon: icon("M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM7.25 9.5a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0M4 17l5-5 4 4 2.5-2.5 4.5 4.5") },
      { id: "launch", label: "Launch video", icon: icon("M5 6h8.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM15.5 10.5l5.5-3.5v10l-5.5-3.5") },
    ],
  },
];

const FILES: [art: string, name: string, when: string][] = [
  ["bathers", "Riverside cover", "12 minutes ago"],
  ["wheat", "Field notes", "1 hour ago"],
  ["parasol", "Summer poster", "Yesterday"],
  ["grande-jatte", "Sunday park", "Monday"],
  ["hoarfrost", "Winter teaser", "Last week"],
];

const FOOTER: SidebarItem[] = [{ id: "api", label: "MCP and API", icon: icon("M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM7.5 9.5l3 2.5-3 2.5M12.5 15h4") }];

export default function SidebarDemo() {
  const [page, setPage] = useState("projects");
  const items = [...GROUPS.flatMap((g) => g.items), ...FOOTER];
  const at = items.findIndex((i) => i.id === page);
  // Each page starts the same files at a different place, so moving around feels real.
  const files = [...FILES.slice(at % FILES.length), ...FILES.slice(0, at % FILES.length)].slice(0, 4);

  return (
    <div className="flex min-h-[680px] w-full items-center justify-center p-3 sm:p-6">
      <div className="flex h-[640px] overflow-hidden rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] sm:w-full sm:max-w-[860px]">
        <Sidebar
          brand="Astabyte"
          groups={GROUPS}
          footer={FOOTER}
          active={page}
          onNavigate={setPage}
          promo={{
            title: "Invite your team",
            text: "Work on the same files together.",
            onDismiss: () => {},
          }}
          cta={{ label: "Upgrade to Pro" }}
          workspaces={[
            { id: "studio", name: "Astabyte Studio", plan: "12 members" },
            { id: "labs", name: "Astabyte Labs", plan: "4 members" },
            { id: "personal", name: "Personal", plan: "Just you" },
          ]}
        />
        <main className="min-w-0 flex-1 p-6 max-sm:hidden">
          <div className="flex items-center justify-between gap-3">
            <h3 className="truncate text-[20px] font-medium tracking-[-0.03em] text-ink">{items[at]?.label}</h3>
            <Button size="sm" variant="accent">
              New file
            </Button>
          </div>
          <div key={page} className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6">
            {files.map(([art, name, when]) => (
              <div key={name} className="min-w-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none starting:translate-y-1.5 starting:opacity-0">
                <img src={`/lab/art/${art}.webp`} alt="" width={320} height={240} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
                <p className="mt-2.5 truncate text-[14px] font-medium text-ink">{name}</p>
                <p className="text-[12.5px] text-mute">{when}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
```
