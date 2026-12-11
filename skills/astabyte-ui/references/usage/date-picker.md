# Date picker (`date-picker`)

Install: `pnpm dlx asta-ui@latest add date-picker`. Import from `@/components/astabyte/date-picker`. Page: https://ui.astabyte.com/date-picker

## API

```tsx
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface SingleDatePickerProps extends CommonProps {
  mode?: "single";
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
}

export interface RangeDatePickerProps extends CommonProps {
  mode: "range";
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (value: DateRange) => void;
}

export type DatePickerProps = SingleDatePickerProps | RangeDatePickerProps;

export function DatePicker(props: DatePickerProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { DatePicker, type DateRange } from "@/components/astabyte/date-picker";

const NIGHTLY = 148;
const CLEANING = 40;
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

const Line = ({ k, v, strong }: { k: string; v: string; strong?: boolean }) => (
  <div className={`flex justify-between gap-4 text-[13.5px] tabular-nums ${strong ? "font-medium text-ink" : "text-mute"}`}>
    <span>{k}</span>
    <span className="text-ink">{v}</span>
  </div>
);

export default function DatePickerDemo() {
  const [stay, setStay] = useState<DateRange>({ start: new Date(2027, 2, 12), end: new Date(2027, 2, 16) });
  const nights = stay.start && stay.end ? Math.round((stay.end.getTime() - stay.start.getTime()) / 864e5) : 0;

  return (
    <div className="flex min-h-[540px] w-full items-start justify-center p-5 pt-10 sm:p-10 sm:pt-14">
      <div className="flex w-full max-w-[380px] flex-col gap-5">
        <div className="rounded-2xl bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
          <div className="flex items-center gap-3.5">
            <img src="/lab/art/poppies.webp" alt="" width={56} height={56} loading="lazy" className="h-14 w-14 rounded-xl object-cover" />
            <div>
              <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">The poppy field house</p>
              <p className="mt-0.5 text-[13px] tabular-nums text-mute">${NIGHTLY} a night</p>
            </div>
          </div>
          <DatePicker className="mt-4" mode="range" label="Check-in and check-out" placeholder="Check-in → Check-out" value={stay} onChange={setStay} />
          <div className="mt-4 flex flex-col gap-2">
            <Line k={nights === 1 ? "1 night" : `${nights} nights`} v={usd(nights * NIGHTLY)} />
            <Line k="Cleaning" v={usd(CLEANING)} />
            <div className="mt-1 border-t border-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] pt-3">
              <Line strong k="Total" v={usd(nights ? nights * NIGHTLY + CLEANING : 0)} />
            </div>
          </div>
          <Button variant="accent" className="mt-4 w-full" disabled={!nights}>
            Reserve
          </Button>
        </div>
        <div className="flex items-center justify-between gap-4 px-5">
          <p className="text-[13.5px] text-mute">Remind me on</p>
          <DatePicker label="Remind me on" size="sm" locale="en-GB" weekStartsOn={1} className="!w-40" />
        </div>
      </div>
    </div>
  );
}
```
