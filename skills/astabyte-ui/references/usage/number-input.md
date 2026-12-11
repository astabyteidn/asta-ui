# Number input (`number-input`)

Install: `pnpm dlx asta-ui@latest add number-input`. Import from `@/components/astabyte/number-input`. Page: https://ui.astabyte.com/number-input

## API

```tsx
export interface NumberInputProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  /** Submits the value with a form through a hidden input. */
  name?: string;
  /** Text after the number, e.g. "seats" or "kg". */
  suffix?: ReactNode;
  size?: "sm" | "md";
  className?: string;
}

export function NumberInput({ value, defaultValue = 0, onChange, min = 0, max = 999, step = 1, label, name, suffix, size = "md", className }: NumberInputProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { NumberInput } from "@/components/astabyte/number-input";

const Row = ({ title, note, children }: { title: string; note: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 px-5 py-4">
    <div className="min-w-0">
      <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">{title}</p>
      <p className="mt-0.5 text-[12.5px] tabular-nums text-mute">{note}</p>
    </div>
    {children}
  </div>
);

export default function NumberInputDemo() {
  const [seats, setSeats] = useState(8);
  const [storage, setStorage] = useState(100);
  const total = seats * 12 + storage * 0.2;

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-10">
      <div className="w-full max-w-[400px]">
        <div className="divide-y divide-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
          <p className="px-5 py-4 text-[15px] font-medium tracking-[-0.01em] text-ink">Change your plan</p>
          <Row title="Seats" note="$12 each">
            <NumberInput label="Seats" value={seats} onChange={setSeats} min={1} max={250} />
          </Row>
          <Row title="Storage" note="$0.20 per GB">
            <NumberInput label="Storage" size="sm" value={storage} onChange={setStorage} step={50} max={900} suffix="GB" />
          </Row>
          <Row title="Guests" note="Free">
            <NumberInput label="Guests" size="sm" defaultValue={1} max={10} />
          </Row>
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <p className="text-[13.5px] text-mute">
              <span className="text-[20px] font-medium tracking-[-0.03em] tabular-nums text-ink">${total.toFixed(0)}</span> a month
            </p>
            <Button variant="accent">Update plan</Button>
          </div>
        </div>
        <p className="mt-4 text-center text-[12.5px] text-mute">Hold a key to repeat, or type a number.</p>
      </div>
    </div>
  );
}
```
