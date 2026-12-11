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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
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
        { title: "Automations", description: "Rules that run on their own.", href: "#", icon: icon("M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6Z"), preview: "list" },
        { title: "API", description: "Read and write all your data.", href: "#", icon: icon("M8.5 7l-5 5 5 5M15.5 7l5 5-5 5"), preview: "code" },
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
      feature: { title: "Customer stories", description: "How three small studios plan their week.", href: "#", cta: "Read stories" },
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
      {/* A small page: the navbar sticks inside it and folds as the page scrolls. */}
      <div className="@container relative w-full max-w-[960px] overflow-hidden rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <div ref={page} className="h-[520px] overflow-y-auto overscroll-contain [scrollbar-width:thin]">
          <Navbar brand={<Logo />} items={NAV} docs={{ label: "Docs", href: "#" }} cta={{ label: "Get started", href: "#" }} scrollRoot={page} />
          <main className="px-5 pb-6 pt-12 sm:px-8">
            <h2 className="max-w-[14ch] text-[clamp(2rem,7cqw,3.25rem)] font-medium leading-none tracking-[-0.045em] text-ink">Know your numbers by Monday</h2>
            <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-mute">Astabyte reads your sales and writes one page you can act on.</p>

            <section className="mt-9 rounded-2xl bg-paper-2 p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                <div>
                  <p className="text-[13px] text-mute">Sales this week</p>
                  <p className="text-[30px] font-medium tabular-nums tracking-[-0.04em] text-ink">$48,200</p>
                </div>
                <p className="text-[13.5px] font-medium text-brand">+12% on last week</p>
              </div>
              <div aria-hidden className="mt-5 flex h-36 items-end gap-2 sm:gap-3">
                {[46, 58, 52, 70, 64, 88, 100].map((h, i) => (
                  <span key={i} style={{ height: `${h}%` }} className={`flex-1 rounded-md ${i === 6 ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-brand)_24%,transparent)]"}`} />
                ))}
              </div>
            </section>

            <div className="mt-4 grid gap-4 @min-[560px]:grid-cols-3">
              {[
                ["Best seller", "Walnut desk", "142 sold"],
                ["New customers", "318", "27 more than last week"],
                ["Waiting on you", "4 refunds", "Oldest is 2 days"],
              ].map(([label, value, meta]) => (
                <div key={label} className="rounded-2xl bg-paper-2 p-5">
                  <p className="text-[13px] text-mute">{label}</p>
                  <p className="mt-1 text-[18px] font-medium tracking-[-0.02em] text-ink">{value}</p>
                  <p className="text-[13px] text-mute">{meta}</p>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
```
