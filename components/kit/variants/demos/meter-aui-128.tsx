"use client";

import { useState } from "react";
import { TierMeter, type MeterTier } from "@/components/kit/variants/meter-aui-128";

const TIERS: MeterTier[] = [
  { name: "Included", upTo: 20_000, price: "Rp 0" },
  { name: "Growth", upTo: 60_000, price: "Rp 12 / email" },
  { name: "Scale", upTo: 100_000, price: "Rp 8 / email" },
];

const DAYS = 30;
const BTN =
  "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium outline-none transition-[background-color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-45";

export default function Demo() {
  const [day, setDay] = useState(12);
  const [sent, setSent] = useState(17_480);
  const forecast = Math.round((sent / day) * DAYS);

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-4 sm:p-8">
      <div className="flex w-full max-w-[540px] flex-col gap-5 rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-6">
        <TierMeter
          label="Emails sent in December"
          value={sent}
          tiers={TIERS}
          forecast={forecast}
          unit="emails"
          format={(n) => n.toLocaleString("id-ID")}
          action={
            <button type="button" className={`${BTN} text-ink-2 hover:bg-paper-2 hover:text-ink`}>
              Set a cap
            </button>
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-[12.5px] tabular-nums text-mute">
            Day {day} of {DAYS} · Astabyte Mail
          </p>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDay(12);
                setSent(17_480);
              }}
              className={`${BTN} text-ink-2 hover:bg-paper-2 hover:text-ink`}
            >
              Reset
            </button>
            <button
              type="button"
              disabled={day >= DAYS}
              onClick={() => {
                setDay((d) => Math.min(DAYS, d + 3));
                setSent((s) => s + 6_200 + Math.round(Math.random() * 2_400));
              }}
              className={`${BTN} bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]`}
            >
              Skip 3 days
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
