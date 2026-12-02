# Navbar (`navbar`)

Install: `pnpm dlx asta-ui@latest add navbar`. Import from `@/components/astabyte/navbar`. Page: https://ui.astabyte.com/navbar

## API

```tsx
export interface NavTile {
  title: string;
  description?: string;
  href: string;
  icon?: ReactNode;
  /** Big tiles get a small mock preview in the corner. */
  preview?: "chart" | "list" | "code";
}

export interface NavMenu {
  /** Panel width in px (clamped to the space available). */
  width?: number;
  /** A plain dropdown: a short list that opens right under its trigger instead of the centred mega panel. */
  list?: NavTile[];
  tiles?: NavTile[];
  columns?: { heading: string; links: NavTile[] }[];
  feature?: { title: string; description: string; href: string; cta: string };
}

export interface NavItem {
  label: string;
  href?: string;
  menu?: NavMenu;
}

export interface NavbarProps {
  brand: ReactNode;
  brandHref?: string;
  items: NavItem[];
  /** Quiet link that folds away once the page scrolls. */
  docs?: { label: string; href: string };
  cta: { label: string; href: string };
  /** Element whose scroll drives the folded state (defaults to the window). */
  scrollRoot?: RefObject<HTMLElement | null>;
  className?: string;
}

export function Navbar({ brand, brandHref = "/", items, docs, cta, scrollRoot, className }: NavbarProps)
```

## Example

```tsx
"use client";

import { useRef } from "react";
import { Navbar, type NavItem } from "@/components/astabyte/navbar";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const NAV: NavItem[] = [
  {
    label: "Product",
    menu: {
      width: 600,
      tiles: [
        { title: "Analytics", description: "See what moves revenue, live.", href: "#", icon: icon("M4 20h16M7 16.5v-4M12 16.5V7M17 16.5v-7"), preview: "chart" },
        { title: "Automations", description: "Rules that run while you sleep.", href: "#", icon: icon("M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6Z"), preview: "list" },
        { title: "API", description: "Everything, programmable.", href: "#", icon: icon("M8.5 7l-5 5 5 5M15.5 7l5 5-5 5"), preview: "code" },
      ],
    },
  },
  {
    label: "Solutions",
    menu: {
      width: 620,
      columns: [
        {
          heading: "By team",
          links: [
            { title: "Marketing", description: "Campaigns that report themselves.", href: "#" },
            { title: "Sales", description: "A pipeline you can trust.", href: "#" },
            { title: "Support", description: "Answers in one place.", href: "#" },
          ],
        },
        {
          heading: "By size",
          links: [
            { title: "Startups", description: "Free for your first year.", href: "#" },
            { title: "Enterprise", description: "SSO, audit logs, SLAs.", href: "#" },
          ],
        },
      ],
      feature: { title: "Customer stories", description: "How 2,000 teams ship faster with Astabyte.", href: "#", cta: "Read stories" },
    },
  },
  {
    label: "Resources",
    menu: {
      list: [
        { title: "Docs", description: "Guides and reference.", href: "#", icon: icon("M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5") },
        { title: "Changelog", description: "What shipped this week.", href: "#", icon: icon("M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M12 7.5V12l3 2") },
        { title: "Community", description: "Ask, share, meet.", href: "#", icon: icon("M6 8.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M3.5 19.5a6 6 0 0 1 12 0M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 14a6 6 0 0 1 3 5.5") },
        { title: "Templates", description: "Start from a working setup.", href: "#", icon: icon("M5.5 4h3.5a1.5 1.5 0 0 1 1.5 1.5v3.5a1.5 1.5 0 0 1-1.5 1.5h-3.5a1.5 1.5 0 0 1-1.5-1.5v-3.5a1.5 1.5 0 0 1 1.5-1.5ZM15 4h3.5a1.5 1.5 0 0 1 1.5 1.5v3.5a1.5 1.5 0 0 1-1.5 1.5h-3.5a1.5 1.5 0 0 1-1.5-1.5v-3.5a1.5 1.5 0 0 1 1.5-1.5ZM5.5 13.5h3.5a1.5 1.5 0 0 1 1.5 1.5v3.5a1.5 1.5 0 0 1-1.5 1.5h-3.5a1.5 1.5 0 0 1-1.5-1.5v-3.5a1.5 1.5 0 0 1 1.5-1.5ZM15 13.5h3.5a1.5 1.5 0 0 1 1.5 1.5v3.5a1.5 1.5 0 0 1-1.5 1.5h-3.5a1.5 1.5 0 0 1-1.5-1.5v-3.5a1.5 1.5 0 0 1 1.5-1.5Z") },
      ],
    },
  },
  {
    label: "Company",
    menu: {
      list: [
        { title: "About", description: "Who builds Astabyte.", href: "#", icon: icon("M8.25 8.5a3.75 3.75 0 1 0 7.5 0a3.75 3.75 0 1 0-7.5 0M5 20a7 7 0 0 1 14 0") },
        { title: "Careers", description: "Four open roles.", href: "#", icon: icon("M5.5 7h13a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-8.5a2 2 0 0 1 2-2ZM9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12.5h17") },
        { title: "Contact", description: "Talk to the team.", href: "#", icon: icon("M5.5 5.5h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 7l8 6 8-6") },
      ],
    },
  },
  { label: "Pricing", href: "#" },
];

const Logo = () => (
  <>
    <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden>
      <circle cx="7.5" cy="10" r="5.5" fill="currentColor" />
      <circle cx="12.5" cy="10" r="5.5" fill="var(--color-brand)" fillOpacity="0.85" />
    </svg>
    Astabyte
  </>
);

export default function NavbarDemo() {
  const page = useRef<HTMLDivElement>(null);
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-3 sm:p-4">
      {/* A small browser frame: the navbar sticks inside it and folds as the page scrolls. */}
      <div className="@container relative w-full max-w-[960px] overflow-hidden rounded-xl bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_24px_60px_-30px_rgb(0_0_0/0.35)]">
        <div ref={page} className="h-[520px] overflow-y-auto overscroll-contain [scrollbar-width:thin]">
          <Navbar brand={<Logo />} items={NAV} docs={{ label: "Docs", href: "#" }} cta={{ label: "Get started", href: "#" }} scrollRoot={page} />
          <main className="px-6 pb-16 pt-14 text-center">
            <p className="mx-auto w-fit rounded-full bg-paper-2 px-3 py-1 text-[12px] text-mute">Hover the menu, then scroll</p>
            <h2 className="mx-auto mt-5 max-w-[16ch] text-[clamp(1.8rem,6cqw,3rem)] font-medium leading-[1.02] tracking-[-0.04em] text-ink">Revenue analytics for teams that ship.</h2>
            <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-mute">A mock page so the header has something to scroll over. The Docs link folds away after 40px.</p>
            <div className="mx-auto mt-10 grid max-w-2xl gap-3 @min-[560px]:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="h-36 rounded-[10px] bg-paper-2" />
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
```
