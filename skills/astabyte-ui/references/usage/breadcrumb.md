# Breadcrumb (`breadcrumb`)

Install: `pnpm dlx asta-ui@latest add breadcrumb`. Import from `@/components/astabyte/breadcrumb`. Page: https://ui.astabyte.com/breadcrumb

## API

```tsx
export interface Crumb {
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
}

export interface BreadcrumbProps {
  /** Root first, current page last. The last one is marked as the current page. */
  items: Crumb[];
  /** Between items. Defaults to a slim chevron. */
  separator?: ReactNode;
  /** "auto" folds middle items into a menu when the row overflows. A number caps the visible items. `false` never folds. */
  collapse?: "auto" | number | false;
  /** Render links your way, e.g. with next/link. */
  renderLink?: (props: { href: string; className: string; children: ReactNode; onClick?: () => void }) => ReactNode;
  className?: string;
}

export function Breadcrumb({ items, separator, collapse = "auto", renderLink, className }: BreadcrumbProps)
```

## Example

```tsx
"use client";

import { Breadcrumb, type Crumb } from "@/components/astabyte/breadcrumb";

const Home = (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9v10.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9" />
    <path d="M9.75 20.5V15.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v5" />
  </svg>
);

const PATH: Crumb[] = [
  { label: "Home", href: "#", icon: Home },
  { label: "Projects", href: "#" },
  { label: "Astabyte", href: "#" },
  { label: "Brand refresh", href: "#" },
  { label: "Assets", href: "#" },
  { label: "Logo exports", href: "#" },
];

export default function BreadcrumbDemo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-lg flex-col gap-8">
        <div className="w-full min-w-48 max-w-full resize-x overflow-hidden rounded-xl bg-paper-2 px-4 py-3.5">
          <Breadcrumb items={PATH} />
        </div>
        <div className="px-1">
          <Breadcrumb items={PATH.slice(1)} collapse={3} separator={<span className="text-[13px]">/</span>} />
        </div>
        <p className="text-center text-[12.5px] text-mute">Drag the corner of the card. Middle pages fold into the menu as it narrows.</p>
      </div>
    </div>
  );
}
```
