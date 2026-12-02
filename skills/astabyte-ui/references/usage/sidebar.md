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
  /** The striped button near the bottom, for an upgrade or a plan. */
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
import { Sidebar, type SidebarGroup, type SidebarItem } from "@/components/astabyte/sidebar";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const GROUPS: SidebarGroup[] = [
  {
    items: [
      { id: "home", label: "Home", icon: icon("M4 10.5 12 4l8 6.5M6 9v10.5h12V9M10 19.5v-5h4v5") },
      { id: "projects", label: "Projects", icon: icon("M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z") },
      { id: "studio", label: "Studio", icon: icon("M5 6h8.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM15.5 10.5l5.5-3.5v10l-5.5-3.5") },
      { id: "flows", label: "Flows", icon: icon("M5 3.5h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5ZM15 13.5h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5ZM7 10.5V14a2.5 2.5 0 0 0 2.5 2.5h4") },
      { id: "assets", label: "Assets", icon: icon("M12 4l8.5 4.5L12 13 3.5 8.5ZM3.5 12.5l8.5 4.5 8.5-4.5M3.5 16.5l8.5 4.5 8.5-4.5"), badge: 3 },
    ],
  },
  {
    label: "Pinned",
    items: [
      { id: "image", label: "Image editor", icon: icon("M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM7.25 9.5a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0M4 17l5-5 4 4 2.5-2.5 4.5 4.5") },
      { id: "video", label: "Video", icon: icon("M5 6h8.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM15.5 10.5l5.5-3.5v10l-5.5-3.5") },
      { id: "voice", label: "Voice", icon: icon("M12 3.5h0a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h0a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3ZM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5") },
      { id: "captions", label: "Captions", icon: icon("M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM7 12.5h3M13 12.5h4M7 15.5h6M16 15.5h1") },
      { id: "more", label: "More tools", icon: icon("M4.5 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M17.5 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0") },
    ],
  },
];

const FOOTER: SidebarItem[] = [{ id: "api", label: "MCP and API", icon: icon("M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM7.5 9.5l3 2.5-3 2.5M12.5 15h4") }];

export default function SidebarDemo() {
  const [page, setPage] = useState("studio");
  const title = [...GROUPS.flatMap((g) => g.items), ...FOOTER].find((i) => i.id === page)?.label;

  return (
    <div className="flex min-h-[820px] w-full items-center justify-center p-3 sm:p-6">
      {/* A small app frame: the sidebar on the left, a mock page on the right. */}
      <div className="flex h-[820px] w-full max-w-[860px] overflow-hidden rounded-xl bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_24px_60px_-30px_rgb(0_0_0/0.35)]">
        <Sidebar
          brand="Astabyte"
          groups={GROUPS}
          footer={FOOTER}
          active={page}
          onNavigate={setPage}
          promo={{
            title: "Invite your team",
            text: "Bring people in to edit and share projects together.",
            icon: icon("M20.5 3.5 10 14M20.5 3.5l-6.5 17-4-6.5-6.5-4Z"),
            onClick: () => setPage("home"),
            onDismiss: () => {},
          }}
          cta={{ label: "Upgrade" }}
          workspaces={[
            { id: "studio", name: "Astabyte Studio", plan: "Team plan" },
            { id: "personal", name: "Personal", plan: "Pro plan" },
            { id: "labs", name: "Astabyte Labs", plan: "Free" },
          ]}
        />
        <main className="min-w-0 flex-1 p-6 max-sm:hidden">
          <p className="text-[12px] text-mute">Astabyte Studio</p>
          <h3 className="mt-1 text-[20px] font-medium tracking-[-0.02em] text-ink">{title}</h3>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-24 rounded-[10px] bg-paper-2" />
            ))}
          </div>
          <div className="mt-3 h-40 rounded-[10px] bg-paper-2" />
        </main>
      </div>
    </div>
  );
}
```
