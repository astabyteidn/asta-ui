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
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const GROUPS: SidebarGroup[] = [
  {
    items: [
      { id: "home", label: "Home", icon: icon("M2.5 7 8 2.5 13.5 7v6.5h-11zM6.5 13.5v-4h3v4") },
      { id: "projects", label: "Projects", icon: icon("M2.5 4.5h4l1.5 1.5h5.5v7h-11z") },
      { id: "studio", label: "Studio", icon: icon("M2.5 3.5h8v9h-8zM10.5 6.5l3-2v7l-3-2M5.5 6.5l2 1.5-2 1.5z") },
      { id: "flows", label: "Flows", icon: icon("M4 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM4 5.5v2a2 2 0 0 0 2 2h4a2 2 0 0 1 2 2") },
      { id: "assets", label: "Assets", icon: icon("M2.5 5.5h11v7h-11zM4 3.5h8"), badge: 3 },
    ],
  },
  {
    label: "Pinned",
    items: [
      { id: "image", label: "Image editor", icon: icon("M2.5 3.5h11v9h-11zM2.5 10.5l3-3 3 3 2-2 3 3M10.5 6.5h.01") },
      { id: "video", label: "Video", icon: icon("M2.5 4.5h8v7h-8zM10.5 7l3-1.5v5l-3-1.5") },
      { id: "voice", label: "Voice", icon: icon("M8 2.5a2 2 0 0 0-2 2v3a2 2 0 1 0 4 0v-3a2 2 0 0 0-2-2ZM4.5 7.5a3.5 3.5 0 0 0 7 0M8 11v2.5") },
      { id: "captions", label: "Captions", icon: icon("M2.5 3.5h11v9h-11zM5 8h3M9.5 8H11M5 10.5h6") },
      { id: "more", label: "More tools", icon: icon("M3.5 8h.01M8 8h.01M12.5 8h.01") },
    ],
  },
];

const FOOTER: SidebarItem[] = [{ id: "api", label: "MCP and API", icon: icon("M2.5 3.5h11v9h-11zM5 6.5l2 1.5-2 1.5M8.5 10h2.5") }];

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
            icon: icon("M13.5 2.5 7 9M13.5 2.5l-4 11-2.5-4.5-4.5-2.5z"),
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
