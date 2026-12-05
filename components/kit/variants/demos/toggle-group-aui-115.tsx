"use client";

import { useState } from "react";
import { WeekdayToggle, describeWeekdays, type Weekday } from "@/components/kit/variants/toggle-group-aui-115";

export default function Demo() {
  const [days, setDays] = useState<Weekday[]>([0, 2, 4]);
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form
        className="w-full max-w-[420px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)] sm:p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (days.length) setSaved(true);
        }}
      >
        <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Weekly sales report</p>
        <p className="mt-0.5 text-[13px] text-mute">Sent to #finance at 08:00 WIB.</p>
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
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-[12.5px] text-mute" aria-live="polite">
            {saved ? `Saved · ${describeWeekdays(days)}` : "Not saved yet"}
          </p>
          <button
            type="submit"
            disabled={!days.length}
            className="h-9 rounded-[8px] bg-ink px-3.5 text-[13px] font-medium text-paper outline-none transition-[opacity,transform] duration-150 active:scale-[.97] disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2"
          >
            Save schedule
          </button>
        </div>
      </form>
    </div>
  );
}
