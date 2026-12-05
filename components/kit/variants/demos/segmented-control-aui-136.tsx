"use client";

import { useState } from "react";
import { CardSegmented } from "@/components/kit/variants/segmented-control-aui-136";

const icon = (d: string) => (
  <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const SPEEDS = [
  { value: "standard", title: "Regular", caption: "3–5 days · arrives Thu 11 Dec", meta: "Free", icon: icon("M2.5 6h9v7h-9zM11.5 8.5h3l2.5 2.5v2h-5.5M5.5 15.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM14.5 15.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z") },
  { value: "express", title: "Express", caption: "1–2 days · arrives Mon 8 Dec", meta: "Rp 25.000", icon: icon("M11 2.5 4.5 11h5L9 17.5l6.5-8.5h-5L11 2.5Z") },
  { value: "same", title: "Same day", caption: "Order by 14:00 · Jakarta only", meta: "Rp 48.000", icon: icon("M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM10 6v4l2.5 2") },
];
const FEE: Record<string, number> = { standard: 0, express: 25000, same: 48000 };
const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function Demo() {
  const [speed, setSpeed] = useState("express");
  const subtotal = 386000;
  return (
    <div className="flex min-h-[440px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)] sm:p-6">
        <CardSegmented label="Delivery" hint="To Jl. Braga 21, Bandung" segments={SPEEDS} value={speed} onChange={setSpeed} />
        <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-[13.5px]">
          <div className="flex justify-between text-ink-2">
            <dt>Subtotal · 2 items</dt>
            <dd className="tabular-nums">{rp(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-ink-2">
            <dt>Delivery</dt>
            <dd className="tabular-nums" aria-live="polite">
              {FEE[speed] ? rp(FEE[speed]) : "Free"}
            </dd>
          </div>
          <div className="flex justify-between pt-1 text-[15px] font-medium text-ink">
            <dt>Total</dt>
            <dd className="tabular-nums">{rp(subtotal + FEE[speed])}</dd>
          </div>
        </dl>
        <button
          type="button"
          className="mt-4 h-11 w-full rounded-[9px] bg-ink text-[14px] font-medium text-paper outline-none transition-[transform] duration-150 active:scale-[.985] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2"
        >
          Continue to payment
        </button>
      </div>
    </div>
  );
}
