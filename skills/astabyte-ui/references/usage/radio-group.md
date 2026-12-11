# Radio group (`radio-group`)

Install: `pnpm dlx asta-ui@latest add radio-group`. Import from `@/components/astabyte/radio-group`. Page: https://ui.astabyte.com/radio-group

## API

```tsx
export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  /** Shown on the right of a card, e.g. a price. */
  aside?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** `cards` (default): option cards with a ring that glides to the selection. `list`: compact rows with a tint that glides. */
  variant?: "cards" | "list";
  /** Cards per row when there is room. Narrow boxes stack them. */
  columns?: 1 | 2 | 3;
  label?: string;
  name?: string;
  className?: string;
}

export function RadioGroup({ options, value, defaultValue, onChange, variant = "cards", columns = 3, label, name, className }: RadioGroupProps)

export function Dot({ on }: { on: boolean })
```

## Example

```tsx
"use client";

import { useState } from "react";
import { RadioGroup } from "@/components/astabyte/radio-group";

const PLANS = [
  { value: "starter", label: "Starter", aside: "$0", description: "Side projects and trying things out." },
  { value: "pro", label: "Pro", aside: "$24", description: "Unlimited projects, your own domain." },
  { value: "team", label: "Team", aside: "$79", description: "Shared workspaces and audit logs." },
];

const SHIPPING = [
  { value: "standard", label: "Standard", aside: "Free", description: "3 to 5 business days" },
  { value: "express", label: "Express", aside: "$12", description: "Next business day" },
  { value: "pickup", label: "Pick up in store", aside: "Free", disabled: true, description: "Not available near you" },
];

export default function RadioGroupDemo() {
  const [plan, setPlan] = useState("pro");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-[640px] flex-col gap-7">
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Choose a plan</p>
            <p className="text-[12.5px] text-mute">Billed monthly</p>
          </div>
          <RadioGroup label="Plan" options={PLANS} value={plan} onChange={setPlan} />
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Delivery</p>
          <RadioGroup label="Delivery" variant="list" options={SHIPPING} defaultValue="standard" />
        </div>
      </div>
    </div>
  );
}
```
