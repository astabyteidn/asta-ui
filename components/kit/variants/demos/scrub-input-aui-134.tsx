"use client";

import { useState } from "react";
import { RulerScrub } from "@/components/kit/variants/scrub-input-aui-134";

const PRICE = 249000;
const rupiah = (n: number) => `Rp ${Math.round(n).toLocaleString("id-ID")}`;

export default function Demo() {
  const [off, setOff] = useState(20);
  const [days, setDays] = useState(14);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[480px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="border-b border-line px-5 py-4">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">New promo · Studio plan</p>
          <p className="text-[12.5px] text-mute">Drag the ruler or use the arrow keys.</p>
        </div>
        <div className="grid gap-6 p-5">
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
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5 text-[13px]">
          <span className="text-mute">Customer saves</span>
          <span className="font-medium tabular-nums text-ink">− {rupiah((PRICE * off) / 100)} / month</span>
        </div>
      </div>
    </div>
  );
}
