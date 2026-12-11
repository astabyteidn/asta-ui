# Stepper (`stepper`)

Install: `pnpm dlx asta-ui@latest add stepper`. Import from `@/components/astabyte/stepper`. Page: https://ui.astabyte.com/stepper

## API

```tsx
export interface StepItem {
  title: string;
  description?: string;
  content?: ReactNode;
}

export interface StepperControls {
  step: number;
  next: () => void;
  back: () => void;
  goTo: (step: number) => void;
  isFirst: boolean;
  isLast: boolean;
  /** True once `step` has moved past the last step. */
  isComplete: boolean;
}

export interface StepperProps {
  steps: StepItem[];
  /** Current step, 0-based. `steps.length` means every step is done. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** Lets people click a finished step to go back to it. */
  clickable?: boolean;
  /** Shown in place of step content once every step is done. */
  complete?: ReactNode;
  /** Rendered under the content, e.g. Back / Next buttons. A function gets the controls. */
  children?: ReactNode | ((controls: StepperControls) => ReactNode);
  className?: string;
}

export function Stepper({ steps, step, defaultStep = 0, onStepChange, clickable = true, complete, children, className }: StepperProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { RadioGroup } from "@/components/astabyte/radio-group";
import { Stepper, type StepItem } from "@/components/astabyte/stepper";

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5 text-[13.5px]">
      <span className="text-mute">{k}</span>
      <span className="text-right tabular-nums text-ink">{v}</span>
    </div>
  );
}

export default function StepperDemo() {
  const [step, setStep] = useState(0);
  const [ship, setShip] = useState("standard");
  const shipping = ship === "express" ? 14 : 0;

  const steps: StepItem[] = [
    {
      title: "Cart",
      description: "3 items",
      content: (
        <div className="rounded-xl px-4 py-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
          <Row k="Linen overshirt, M" v="$89" />
          <Row k="Canvas tote" v="$34" />
          <Row k="Wool socks" v="$18" />
        </div>
      ),
    },
    {
      title: "Shipping",
      description: "Delivery",
      content: (
        <RadioGroup
          label="Shipping"
          variant="list"
          value={ship}
          onChange={setShip}
          options={[
            { value: "standard", label: "Standard", aside: "Free", description: "3 to 5 business days" },
            { value: "express", label: "Express", aside: "$14", description: "Next business day" },
          ]}
        />
      ),
    },
    {
      title: "Payment",
      description: "Card",
      content: (
        <RadioGroup
          label="Payment"
          variant="list"
          defaultValue="card"
          options={[
            { value: "card", label: "Card ending in 4242", aside: "Default", description: "Expires 08/29" },
            { value: "later", label: "Pay later", aside: "30 days", description: "We send you an invoice" },
          ]}
        />
      ),
    },
    {
      title: "Review",
      description: "Confirm",
      content: (
        <div className="rounded-xl px-4 py-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
          <Row k="Subtotal" v="$141" />
          <Row k="Shipping" v={shipping ? `$${shipping}` : "Free"} />
          <Row k="Total" v={`$${141 + shipping}`} />
        </div>
      ),
    },
  ];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-10">
      <div className="w-full max-w-lg rounded-2xl bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] sm:p-6">
        <Stepper
          // The panel keeps one height, so the buttons stay put between steps.
          steps={steps.map((s) => ({ ...s, content: <div className="min-h-[136px]">{s.content}</div> }))}
          step={step}
          onStepChange={setStep}
          complete={
            <div className="flex min-h-[136px] flex-col items-center justify-center gap-1 text-center">
              <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] text-brand">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m4 12.5 5.5 5.5L20 7" pathLength={1} strokeDasharray="1 2" className="transition-[stroke-dashoffset] delay-200 duration-500 [stroke-dashoffset:0] starting:[stroke-dashoffset:1.1] motion-reduce:transition-none" />
                </svg>
              </span>
              <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Order placed</p>
              <p className="text-[13.5px] text-mute">We sent your receipt by email.</p>
            </div>
          }
        >
          {({ back, next, isFirst, isLast, isComplete }) =>
            isComplete ? (
              <div className="flex justify-center">
                <Button variant="outline" onClick={() => setStep(0)}>
                  Start over
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <Button variant="ghost" onClick={back} disabled={isFirst}>
                  Back
                </Button>
                <Button variant="accent" onClick={next}>
                  {isLast ? `Pay $${141 + shipping}` : "Continue"}
                </Button>
              </div>
            )
          }
        </Stepper>
      </div>
    </div>
  );
}
```
