"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { WeekdayToggle, describeWeekdays, type Weekday } from "@/components/kit/variants/toggle-group-aui-115";

export default function Demo() {
  const [days, setDays] = useState<Weekday[]>([0, 2, 4]);
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form
        className="w-full max-w-[420px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (days.length) setSaved(true);
        }}
      >
        <div className="flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="2.5" y="3.5" width="11" height="10" rx="2" />
              <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" />
            </svg>
          </span>
          <div className="min-w-0">
            <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Weekly sales report</h3>
            <p className="mt-0.5 text-[13px] text-mute">Sent to #finance at 08:00 WIB.</p>
          </div>
        </div>
        <div className="mt-5">
          <WeekdayToggle
            value={days}
            required
            onChange={(d) => {
              setDays(d);
              setSaved(false);
            }}
          />
        </div>
        <div className="mt-7 flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-1.5 text-[12px] text-mute" aria-live="polite">
            {saved && <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />}
            {saved ? `Saved · ${describeWeekdays(days)}` : "Not saved yet"}
          </p>
          <Button type="submit" size="sm" disabled={!days.length}>
            Save schedule
          </Button>
        </div>
      </form>
    </div>
  );
}
