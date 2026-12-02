# Countdown (`countdown`)

Install: `pnpm dlx asta-ui@latest add countdown`. Import from `@/components/astabyte/countdown`. Page: https://ui.astabyte.com/countdown

## API

```tsx
export type CountdownUnit = "d" | "h" | "m" | "s";

export interface CountdownProps {
  /** The moment it counts down to: a Date, a timestamp in ms, or an ISO string. */
  to: Date | number | string;
  /** Which units to show, biggest first. The biggest one soaks up the rest, e.g. ["h","m","s"] shows 49 hours. */
  units?: CountdownUnit[];
  /** `boxed` puts each unit on a tile with a label under it. `inline` reads like a clock, 04:59. */
  variant?: "boxed" | "inline";
  size?: "sm" | "md" | "lg";
  /** Called once when it reaches zero. */
  onComplete?: () => void;
  /** Accessible name in front of the time, e.g. "Sale ends in". */
  label?: string;
  className?: string;
}

export function Countdown({ to, units = ["d", "h", "m", "s"], variant = "boxed", size = "md", onComplete, label = "Time left", className }: CountdownProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { Countdown } from "@/components/astabyte/countdown";

const Label = ({ children }: { children: React.ReactNode }) => <p className="font-mono text-[11px] uppercase tracking-wider text-mute">{children}</p>;

export default function CountdownDemo() {
  // Fixed offsets from when the demo mounts, so the page always shows a live timer.
  const [base] = useState(() => Date.now());
  const [resendAt, setResendAt] = useState(() => Date.now() + 12_000);
  const [canResend, setCanResend] = useState(false);

  const resend = () => {
    setCanResend(false);
    setResendAt(Date.now() + 12_000);
  };

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-[560px] flex-col gap-9">
        <div className="flex flex-col items-center gap-4 text-center">
          <Label>Launch sale ends in</Label>
          <Countdown to={base + 2 * 86_400_000 + 7 * 3_600_000 + 42 * 60_000 + 9_000} size="lg" label="Launch sale ends in" className="max-sm:hidden" />
          <Countdown to={base + 2 * 86_400_000 + 7 * 3_600_000 + 42 * 60_000 + 9_000} size="md" label="Launch sale ends in" className="sm:hidden" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-paper-2 px-4 py-3.5">
            <div className="min-w-0">
              <p className="text-[13.5px] font-medium text-ink">Lot 24 · Studio chair</p>
              <p className="text-[12px] text-mute">Bidding closes in</p>
            </div>
            <Countdown to={base + 4 * 60_000 + 59_000} units={["m", "s"]} variant="inline" size="sm" label="Bidding closes in" />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl bg-paper-2 px-4 py-3.5">
            <div className="min-w-0">
              <p className="text-[13.5px] font-medium text-ink">Hold your seats</p>
              <p className="text-[12px] text-mute">Reserved for</p>
            </div>
            <Countdown to={base + 9 * 60_000 + 30_000} units={["m", "s"]} size="sm" label="Seats reserved for" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-[13px] text-mute">We sent a code to amara@astabyte.com</p>
          {canResend ? (
            <Button size="sm" variant="outline" onClick={resend}>
              Resend code
            </Button>
          ) : (
            <p className="flex h-8 items-center gap-1.5 text-[13px] text-ink-2">
              Resend in
              <Countdown key={resendAt} to={resendAt} units={["m", "s"]} variant="inline" size="sm" label="Resend available in" onComplete={() => setCanResend(true)} className="text-[13px]" />
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
```
