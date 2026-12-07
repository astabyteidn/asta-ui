"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { TierMeter, type MeterTier } from "@/components/kit/variants/meter-aui-128";

const TIERS: MeterTier[] = [
  { name: "Included", upTo: 20_000, price: "Rp 0" },
  { name: "Growth", upTo: 60_000, price: "Rp 12 / email" },
  { name: "Scale", upTo: 100_000, price: "Rp 8 / email" },
];

const DAYS = 30;

export default function Demo() {
  const [day, setDay] = useState(12);
  const [sent, setSent] = useState(17_480);
  const forecast = Math.round((sent / day) * DAYS);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[540px] flex-col gap-6 rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6">
        <TierMeter
          label="Emails sent in December"
          value={sent}
          tiers={TIERS}
          forecast={forecast}
          unit="emails"
          format={(n) => n.toLocaleString("id-ID")}
          action={
            <Button variant="outline" size="sm">
              Set a cap
            </Button>
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <p className="text-[12px] tabular-nums text-mute">
            Day {day} of {DAYS} · Astabyte Mail
          </p>
          <div className="flex gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDay(12);
                setSent(17_480);
              }}
            >
              Reset
            </Button>
            <Button
              size="sm"
              disabled={day >= DAYS}
              onClick={() => {
                setDay((d) => Math.min(DAYS, d + 3));
                setSent((s) => s + 6_200 + Math.round(Math.random() * 2_400));
              }}
            >
              Skip 3 days
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
