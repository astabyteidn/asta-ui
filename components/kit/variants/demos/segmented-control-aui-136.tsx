"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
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
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Checkout</p>
            <p className="text-[13px] text-mute">Step 2 of 3 · Shipping</p>
          </div>
          <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">#AST-20481</span>
        </div>
        <CardSegmented label="Delivery" hint="To Jl. Braga 21, Bandung" segments={SPEEDS} value={speed} onChange={setSpeed} />
        <dl className="mt-5 space-y-2 rounded-[10px] bg-paper-2 p-4 text-[13.5px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <div className="flex justify-between gap-3 text-ink-2">
            <dt>Subtotal · 2 items</dt>
            <dd className="whitespace-nowrap tabular-nums">{rp(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3 text-ink-2">
            <dt>Delivery</dt>
            <dd className="whitespace-nowrap tabular-nums" aria-live="polite">
              {FEE[speed] ? rp(FEE[speed]) : "Free"}
            </dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-line pt-2.5 text-[15px] font-medium tracking-[-0.01em] text-ink">
            <dt>Total</dt>
            <dd className="whitespace-nowrap tabular-nums">{rp(subtotal + FEE[speed])}</dd>
          </div>
        </dl>
        <Button variant="solid" size="lg" className="mt-5 w-full">
          Continue to payment
        </Button>
      </div>
    </div>
  );
}
