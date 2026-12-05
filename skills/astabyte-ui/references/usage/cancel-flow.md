# Cancel subscription (`cancel-flow`)

Install: `pnpm dlx asta-ui@latest add cancel-flow`. Import from `@/components/astabyte/cancel-flow`. Page: https://ui.astabyte.com/cancel-flow

## API

```tsx
export type CancelOffer =
  | { kind: "discount"; percent: number; months: number }
  | { kind: "pause"; options?: number[] }
  | { kind: "talk"; title?: string; body?: string; acceptLabel?: string };

export interface CancelReason {
  value: string;
  label: string;
  /** The offer shown on step 2 for this reason. */
  offer: CancelOffer;
}

export interface CancelPlan {
  name: string;
  /** Price per month, before tax. */
  price?: number;
  seats?: number;
  /** Already formatted, e.g. "Jan 4, 2027". */
  accessUntil: string;
}

export interface CancelInput {
  reason: string;
  /** What the person typed for "Other". */
  detail?: string;
}

export interface CancelAccept extends CancelInput {
  offer: CancelOffer["kind"];
  /** Months picked for a pause. */
  months?: number;
}

export type CancelStep = "reason" | "offer" | "confirm" | "done";

export interface CancelFlowProps {
  plan?: CancelPlan;
  reasons?: CancelReason[];
  /** Days data is kept after the period ends. */
  dataDays?: number;
  currency?: string;
  locale?: string;
  /** Resolve to accept the offer, reject to show an error. */
  onAcceptOffer?: (input: CancelAccept) => Promise<void> | void;
  /** Resolve once the subscription is cancelled, reject to show an error. */
  onCancel?: (input: CancelInput) => Promise<void> | void;
  onResubscribe?: () => Promise<void> | void;
  onExport?: () => Promise<void> | void;
  /** Shows "Keep my plan" on the first and last step. */
  onKeep?: () => void;
  /** Shows a placeholder in the final layout. */
  loading?: boolean;
  /** Start somewhere else, e.g. "done" to show the confirmation. */
  defaultStep?: CancelStep;
  title?: string;
  className?: string;
}

export function CancelFlow({
  plan = DEFAULT_PLAN,
  reasons = DEFAULT_REASONS,
  dataDays = 30,
  currency = "USD",
  locale = "en-US",
  onAcceptOffer,
  onCancel,
  onResubscribe,
  onExport,
  onKeep,
  loading,
  defaultStep = "reason",
  title = "Cancel subscription",
  className,
}: CancelFlowProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { CancelFlow, type CancelPlan } from "@/components/astabyte/cancel-flow";

const PLAN: CancelPlan = { name: "Astabyte Pro", price: 96, seats: 8, accessUntil: "Jan 4, 2027" };

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const VIEWS = ["Flow", "Cancel fails", "Done", "Loading"] as const;

export default function CancelFlowDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Flow");
  const [run, setRun] = useState(0);

  return (
    <div className="flex min-h-[640px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <CancelFlow
        key={`${view}-${run}`}
        plan={PLAN}
        loading={view === "Loading"}
        defaultStep={view === "Done" ? "done" : "reason"}
        onAcceptOffer={() => wait(700)}
        onCancel={async () => {
          await wait(900);
          if (view === "Cancel fails") throw new Error("Network");
        }}
        onResubscribe={() => wait(700)}
        onExport={() => wait(800)}
        onKeep={() => setRun((n) => n + 1)}
        className="max-w-[560px]"
      />
      <div role="group" aria-label="Preview state" className="flex flex-wrap justify-center gap-1 rounded-lg bg-paper-2 p-1">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => {
              setView(v);
              setRun((n) => n + 1);
            }}
            className="h-7 rounded-md px-2.5 text-[12.5px] text-mute outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
```
