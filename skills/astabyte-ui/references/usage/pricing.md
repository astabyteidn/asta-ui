# Pricing (`pricing`)

Install: `pnpm dlx asta-ui@latest add pricing`. Import from `@/components/astabyte/pricing`. Page: https://ui.astabyte.com/pricing

## API

```tsx
export type Billing = "monthly" | "yearly";

export interface Plan {
  name: string;
  description: string;
  /** Price per month for each billing period. */
  price: Record<Billing, number>;
  features: string[];
  cta: { label: string; href: string };
  /** The recommended plan gets the raised card with a brand edge, and this as its badge. */
  highlight?: string;
}

export interface PricingProps {
  plans: Plan[];
  currency?: string;
  /** Badge next to "Yearly", e.g. "−20%". */
  saving?: string;
  defaultBilling?: Billing;
  className?: string;
}

export function RollingNumber({ value, className = "" }: { value: number; className?: string })

export function BillingSwitch({ value, onChange, saving }: { value: Billing; onChange: (b: Billing) => void; saving?: string })

export function Pricing({ plans, currency = "$", saving, defaultBilling = "monthly", className }: PricingProps)
```

## Example

```tsx
"use client";

import { Pricing, type Plan } from "@/components/astabyte/pricing";

const PLANS: Plan[] = [
  {
    name: "Starter",
    description: "For side projects and trying things out.",
    price: { monthly: 0, yearly: 0 },
    features: ["1 project", "1,000 events a month", "Community support"],
    cta: { label: "Start free", href: "#" },
  },
  {
    name: "Pro",
    description: "For small teams shipping every week.",
    price: { monthly: 24, yearly: 19 },
    features: ["Unlimited projects", "100k events a month", "Automations", "Email support"],
    cta: { label: "Start 14-day trial", href: "#" },
    highlight: "Popular",
  },
  {
    name: "Business",
    description: "For companies that need control.",
    price: { monthly: 89, yearly: 71 },
    features: ["Everything in Pro", "SSO and audit logs", "99.9% uptime SLA", "A real human on call"],
    cta: { label: "Talk to sales", href: "#" },
  },
];

export default function PricingDemo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-3 sm:p-6">
      <div className="@container w-full max-w-[880px]">
        <Pricing plans={PLANS} saving="−20%" />
      </div>
    </div>
  );
}
```
