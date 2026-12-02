# Button (`button`)

Install: `pnpm dlx asta-ui@latest add button`. Import from `@/components/astabyte/button`. Page: https://ui.astabyte.com/button

## API

```tsx
export type ButtonVariant = "solid" | "accent" | "outline" | "soft" | "ghost" | "link" | "danger";

export type ButtonSize = "xs" | "sm" | "md" | "lg";

export type ButtonProps = Own &
  ((Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Own> & { href?: undefined }) | (Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof Own> & { href: string }));

export function buttonClass({ variant = "solid", size = "md", shape = "rounded", iconOnly = false }: Pick<Own, "variant" | "size" | "shape" | "iconOnly"> = {})

export function Spinner({ className = "" }: { className?: string })

export function Button(props: ButtonProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 12h15" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);
const Heart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />
  </svg>
);

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
    <span className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-wider text-mute">{label}</span>
    <div className="flex flex-wrap items-center gap-2.5">{children}</div>
  </div>
);

export default function ButtonDemo() {
  const [saving, setSaving] = useState(false);
  const [liked, setLiked] = useState(false);

  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1600);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex flex-col gap-6">
        <Row label="Variant">
          <Button>Solid</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Delete</Button>
          <Button variant="link">Link</Button>
        </Row>
        <Row label="Size">
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </Row>
        <Row label="Icons">
          <Button variant="accent" iconRight={<Arrow />} nudge>
            Get started
          </Button>
          <Button variant="outline" iconLeft={<Plus />}>
            New project
          </Button>
          <Button variant="soft" kbd="⌘K">
            Search
          </Button>
          <Button variant="outline" iconOnly aria-label="Like" aria-pressed={liked} onClick={() => setLiked((v) => !v)} className={liked ? "text-ink" : ""}>
            <Heart />
          </Button>
        </Row>
        <Row label="Shape">
          <Button shape="pill" iconRight={<Arrow />} nudge>
            Launch app
          </Button>
          <Button shape="pill" variant="outline">
            Read docs
          </Button>
          <Button shape="pill" variant="soft" size="sm">
            Pill small
          </Button>
        </Row>
        <Row label="State">
          <Button loading={saving} onClick={save}>
            Save changes
          </Button>
          <Button variant="outline" loading>
            Loading
          </Button>
          <Button variant="accent" disabled>
            Disabled
          </Button>
        </Row>
      </div>
    </div>
  );
}
```
