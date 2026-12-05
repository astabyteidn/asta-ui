"use client";

import { useState } from "react";
import { SnapSheet } from "@/components/kit/variants/drawer-aui-158";

const ITEMS = [
  { name: "Nasi goreng kampung", qty: 2, price: 64_000 },
  { name: "Es teh manis", qty: 2, price: 16_000 },
  { name: "Sate ayam, 10 tusuk", qty: 1, price: 45_000 },
];
const idr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const total = ITEMS.reduce((s, i) => s + i.qty * i.price, 0) + 10_000;

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="relative h-[460px] w-full max-w-[400px] overflow-hidden rounded-[18px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        {/* A stand-in map: a street grid and the courier’s route. */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(color-mix(in_srgb,var(--color-ink)_6%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-ink)_6%,transparent)_1px,transparent_1px)] bg-[size:36px_36px]" />
        <svg aria-hidden viewBox="0 0 400 460" className="absolute inset-0 size-full" fill="none">
          <path d="M70 70 L70 180 L214 180 L214 288 L322 288" stroke="var(--color-brand)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="70" cy="70" r="9" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="3" />
          <circle cx="214" cy="230" r="11" fill="var(--color-brand)" stroke="var(--color-paper)" strokeWidth="3" />
          <rect x="312" y="278" width="20" height="20" rx="5" fill="var(--color-ink)" />
        </svg>
        <p className="absolute left-3 top-3 rounded-[8px] bg-paper px-2.5 py-1.5 text-[12px] font-medium text-ink shadow-[0_2px_8px_rgb(0_0_0/0.12)]">Order #A-3184</p>

        <SnapSheet
          expanded={open}
          onExpandedChange={setOpen}
          peek={124}
          labels={{ expand: "Show order details", collapse: "Hide order details" }}
          summary={
            <div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Arriving in 8 min</p>
                  <p className="text-[12.5px] text-mute">Dimas is 1.2 km away on a Honda Beat</p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-medium text-paper" aria-hidden>
                  DA
                </span>
              </div>
              <div className="mt-3 flex gap-1" role="img" aria-label="Step 3 of 4: on the way">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full ${i < 3 ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]"}`} />
                ))}
              </div>
            </div>
          }
        >
          <p className="text-[12px] font-medium text-mute">Warung Bu Rani · 3 items</p>
          <ul className="mt-2 divide-y divide-line">
            {ITEMS.map((i) => (
              <li key={i.name} className="flex justify-between gap-3 py-2 text-[13.5px]">
                <span className="text-ink-2">
                  {i.qty}× {i.name}
                </span>
                <span className="tabular-nums text-ink">{idr(i.qty * i.price)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-3 py-2 text-[13.5px]">
              <span className="text-mute">Delivery</span>
              <span className="tabular-nums text-ink">{idr(10_000)}</span>
            </li>
            <li className="flex justify-between gap-3 py-2 text-[14px] font-medium">
              <span className="text-ink">Total · paid with QRIS</span>
              <span className="tabular-nums text-ink">{idr(total)}</span>
            </li>
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setNote("Calling Dimas…")} className="h-10 rounded-[8px] bg-ink text-[13.5px] font-medium text-paper outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper">
              Call courier
            </button>
            <button type="button" onClick={() => setNote("Cancelling is only possible before the courier picks up.")} className="h-10 rounded-[8px] text-[13.5px] font-medium text-ink-2 outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50">
              Cancel order
            </button>
          </div>
          <p className="mt-2 min-h-[18px] text-[12.5px] text-mute" aria-live="polite">
            {note}
          </p>
        </SnapSheet>
      </div>
    </div>
  );
}
