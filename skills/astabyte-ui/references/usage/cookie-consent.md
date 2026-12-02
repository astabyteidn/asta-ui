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
import { Button } from "@/components/astabyte/button";
import { CookieConsent, type Consent } from "@/components/astabyte/cookie-consent";

export default function CookieConsentDemo() {
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<Consent | null>(null);
  const on = result ? Object.entries(result).filter(([, v]) => v).map(([k]) => k) : [];

  return (
    <div className="relative flex min-h-[520px] w-full overflow-hidden p-6 sm:p-10">
      {/* A page behind the banner */}
      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-3 pt-2 sm:items-end sm:text-right">
        <p className="font-mono text-[11px] uppercase tracking-wider text-mute">astabyte.com</p>
        <p className="text-[26px] font-medium leading-[1.1] tracking-[-0.035em] text-ink sm:text-[32px]">Studio tools for small teams</p>
        <p className="max-w-[420px] text-[13.5px] leading-relaxed text-mute">Plan, design and ship from one place. Your choice below is only kept in this preview.</p>
        <div className="mt-2 flex flex-col gap-2 rounded-xl bg-paper-2 px-4 py-3 text-left text-[12.5px] sm:w-[280px]">
          <p className="font-medium text-ink">Saved choice</p>
          <p className="text-mute">{result ? (on.length ? on.join(", ") : "none") : "Waiting for a choice…"}</p>
          <Button
            size="xs"
            variant="outline"
            className="self-start"
            disabled={!result}
            onClick={() => {
              setResult(null);
              setRound((r) => r + 1);
            }}
          >
            Show the banner again
          </Button>
        </div>
      </div>
      <CookieConsent key={round} contained policyHref="#cookie-consent" onConsent={setResult} />
    </div>
  );
}
```
