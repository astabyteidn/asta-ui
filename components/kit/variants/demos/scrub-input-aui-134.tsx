"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { RulerScrub } from "@/components/kit/variants/scrub-input-aui-134";

const PRICE = 249000;
const rupiah = (n: number) => `Rp ${Math.round(n).toLocaleString("id-ID")}`;

export default function Demo() {
  const [off, setOff] = useState(20);
  const [days, setDays] = useState(14);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[480px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-start gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 8.6V3.2a.7.7 0 0 1 .7-.7h5.4l5 5a.7.7 0 0 1 0 1l-4.4 4.4a.7.7 0 0 1-1 0Z" />
              <circle cx="5.6" cy="5.6" r="1" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">New promo</p>
            <p className="text-[13px] text-mute">Studio plan · drag a ruler or use arrow keys</p>
          </div>
          <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Draft</span>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-7 p-5 sm:p-6">
          <RulerScrub
            label="Discount"
            unit="%"
            max={90}
            value={off}
            onChange={setOff}
            presets={[10, 15, 20, 25, 50]}
            caption={(n) => `${rupiah(PRICE * (1 - n / 100))} a month instead of ${rupiah(PRICE)}`}
          />
          <RulerScrub label="Runs for" unit=" days" min={1} max={90} majorEvery={7} gap={12} value={days} onChange={setDays} presets={[7, 14, 30]} />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[12px] text-mute">Customer saves</p>
            <p className="whitespace-nowrap text-[15px] font-medium tabular-nums tracking-[-0.015em] text-ink">− {rupiah((PRICE * off) / 100)} / month</p>
          </div>
          <Button size="sm">Start promo</Button>
        </div>
      </div>
    </div>
  );
}
