# Cookie consent (`cookie-consent`)

Install: `pnpm dlx asta-ui@latest add cookie-consent`. Import from `@/components/astabyte/cookie-consent`. Page: https://ui.astabyte.com/cookie-consent

## API

```tsx
export interface ConsentCategory {
  id: string;
  label: string;
  description: string;
  /** Always on and can't be switched off, e.g. cookies the site needs to work. */
  required?: boolean;
  /** Starting value in the preferences view. */
  defaultOn?: boolean;
}

export type Consent = Record<string, boolean>;

export const DEFAULT_CONSENT_CATEGORIES

export interface CookieConsentProps {
  categories?: ConsentCategory[];
  title?: string;
  message?: ReactNode;
  /** Link to the cookie policy. */
  policyHref?: string;
  /** Saves the choice in localStorage under this key, and stays hidden once a choice is saved. */
  storageKey?: string;
  onConsent?: (consent: Consent) => void;
  /** Where it sits. Default bottom-left. */
  position?: "bottom-left" | "bottom-right" | "bottom";
  /** Position inside the nearest positioned parent instead of the viewport (previews, docs). */
  contained?: boolean;
  /** Controlled visibility. Leave it out and the banner manages itself. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function CookieConsent({
  categories = DEFAULT_CONSENT_CATEGORIES,
  title = "We use cookies",
  message = "Some keep the site working. Others help us understand what's useful. You choose which.",
  policyHref,
  storageKey,
  onConsent,
  position = "bottom-left",
  contained,
  open,
  onOpenChange,
  className,
}: CookieConsentProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Badge } from "@/components/astabyte/badge";
import { Button } from "@/components/astabyte/button";
import { CookieConsent, DEFAULT_CONSENT_CATEGORIES, type Consent } from "@/components/astabyte/cookie-consent";

const ROOMS = [
  ["wheat", "Field print", "$48"],
  ["parasol", "Parasol print", "$52"],
  ["hoarfrost", "Frost print", "$48"],
];

export default function CookieConsentDemo() {
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<Consent | null>(null);
  const allowed = DEFAULT_CONSENT_CATEGORIES.filter((c) => result?.[c.id]);

  return (
    <div className="relative flex min-h-[560px] w-full flex-col overflow-hidden px-5 pb-5 sm:px-10">
      <header className="flex h-16 items-center gap-6 text-[14px]">
        <span className="text-[16px] font-medium tracking-[-0.02em] text-ink">Astabyte Prints</span>
        <nav className="ml-auto hidden gap-5 text-ink-2 sm:flex">
          <span>Shop</span>
          <span>Framing</span>
          <span>About</span>
        </nav>
        <span className="text-ink-2 max-sm:ml-auto">Cart</span>
      </header>

      <p className="mt-4 max-w-md text-[30px] font-medium leading-[1.05] tracking-[-0.04em] text-ink sm:text-[36px]">Old paintings for new walls</p>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {ROOMS.map(([art, name, price], i) => (
          <div key={name} className={i === 2 ? "max-sm:hidden" : ""}>
            <img src={`/lab/art/${art}.webp`} alt="" width={320} height={320} loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover" />
            <p className="mt-2 flex justify-between gap-2 text-[14px] text-ink">
              <span className="truncate">{name}</span>
              <span className="tabular-nums text-mute">{price}</span>
            </p>
          </div>
        ))}
      </div>

      {result && (
        <footer className="mt-auto flex flex-wrap items-center gap-2 pt-6 transition-opacity duration-300 starting:opacity-0">
          <span className="text-[13.5px] text-mute">Cookies you allow</span>
          {allowed.map((c) => (
            <Badge key={c.id} tone="accent">
              {c.label}
            </Badge>
          ))}
          <Button
            size="sm"
            variant="outline"
            className="ml-auto"
            onClick={() => {
              setResult(null);
              setRound((r) => r + 1);
            }}
          >
            Change
          </Button>
        </footer>
      )}
      <CookieConsent key={round} contained position="bottom-right" policyHref="#cookie-consent" onConsent={setResult} />
    </div>
  );
}
```
