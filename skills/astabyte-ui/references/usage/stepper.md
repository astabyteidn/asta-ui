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
import { Stepper, type StepItem } from "@/components/astabyte/stepper";

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5 text-[13.5px]">
      <span className="text-mute">{k}</span>
      <span className="text-right tabular-nums text-ink">{v}</span>
    </div>
  );
}

function Choice({ title, sub, price, on, onPick }: { title: string; sub: string; price: string; on: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onPick}
      className={
        "flex w-full items-center justify-between gap-3 rounded-[10px] px-3.5 py-3 text-left outline-none transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-brand/50 " +
        (on ? "shadow-[inset_0_0_0_1.5px_var(--color-brand)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]")
      }
    >
      <span>
        <span className="block text-[13.5px] font-medium text-ink">{title}</span>
        <span className="block text-[12px] text-mute">{sub}</span>
      </span>
      <span className="text-[13px] tabular-nums text-ink">{price}</span>
    </button>
  );
}

export default function StepperDemo() {
  const [step, setStep] = useState(0);
  const [ship, setShip] = useState<"standard" | "express">("standard");
  const shipping = ship === "express" ? 14 : 0;

  const steps: StepItem[] = [
    {
      title: "Cart",
      description: "2 items",
      content: (
        <div className="rounded-xl bg-paper-2 px-4 py-2">
          <Row k="Linen overshirt · M" v="$89.00" />
          <Row k="Canvas tote" v="$34.00" />
        </div>
      ),
    },
    {
      title: "Shipping",
      description: "Delivery",
      content: (
        <div role="radiogroup" aria-label="Shipping" className="flex flex-col gap-2">
          <Choice title="Standard" sub="3–5 business days" price="Free" on={ship === "standard"} onPick={() => setShip("standard")} />
          <Choice title="Express" sub="Next business day" price="$14.00" on={ship === "express"} onPick={() => setShip("express")} />
        </div>
      ),
    },
    {
      title: "Payment",
      description: "Card",
      content: (
        <div className="flex items-center gap-3 rounded-xl bg-paper-2 px-4 py-3.5">
          <span className="flex h-7 w-10 items-center justify-center rounded-md bg-ink text-[9px] font-semibold tracking-[0.06em] text-paper">CARD</span>
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-medium text-ink">•••• 4242</p>
            <p className="text-[12px] text-mute">Expires 08/29</p>
          </div>
          <span className="text-[12px] text-brand">Default</span>
        </div>
      ),
    },
    {
      title: "Review",
      description: "Confirm",
      content: (
        <div className="rounded-xl bg-paper-2 px-4 py-2">
          <Row k="Subtotal" v="$123.00" />
          <Row k="Shipping" v={shipping ? `$${shipping}.00` : "Free"} />
          <Row k="Total" v={`$${123 + shipping}.00`} />
        </div>
      ),
    },
  ];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-lg flex-col gap-8">
        <Stepper
          steps={steps}
          step={step}
          onStepChange={setStep}
          complete={
            <div className="flex flex-col items-center gap-1 rounded-xl bg-paper-2 px-4 py-6 text-center">
              <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Order placed</p>
              <p className="text-[13px] text-mute">Order #10482 · a receipt is on its way.</p>
            </div>
          }
        >
          {({ back, next, isFirst, isLast, isComplete }) =>
            isComplete ? (
              <div className="flex justify-center">
                <Button variant="outline" size="sm" onClick={() => setStep(0)}>
                  Start over
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <Button variant="ghost" size="sm" onClick={back} disabled={isFirst}>
                  Back
                </Button>
                <Button variant={isLast ? "accent" : "solid"} size="sm" onClick={next}>
                  {isLast ? `Pay $${123 + shipping}.00` : "Continue"}
                </Button>
              </div>
            )
          }
        </Stepper>
        <p className="text-center text-[12.5px] text-mute">Click a finished step to go back to it.</p>
      </div>
    </div>
  );
}
```
