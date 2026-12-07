"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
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
      <div className="relative h-[460px] w-full max-w-[400px] overflow-hidden rounded-[22px] bg-paper-2 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        {/* A stand-in map: a street grid and the courier’s route. */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(color-mix(in_srgb,var(--color-ink)_6%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-ink)_6%,transparent)_1px,transparent_1px)] bg-[size:36px_36px]" />
        <svg aria-hidden viewBox="0 0 400 460" className="absolute inset-0 size-full" fill="none">
          <path d="M70 70 L70 180 L214 180 L214 288 L322 288" stroke="var(--color-brand)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="70" cy="70" r="9" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="3" />
          <circle cx="214" cy="230" r="11" fill="var(--color-brand)" stroke="var(--color-paper)" strokeWidth="3" />
          <rect x="312" y="278" width="20" height="20" rx="5" fill="var(--color-ink)" />
        </svg>
        <p className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-[9px] bg-paper px-2.5 py-1.5 text-[12px] font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_4px_12px_-4px_color-mix(in_srgb,var(--color-ink)_22%,transparent),inset_0_1px_0_var(--color-highlight)]">
          <span className="size-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" aria-hidden />
          <span className="font-mono text-[11.5px]">#A-3184</span>
          <span className="text-mute">On the way</span>
        </p>

        <SnapSheet
          expanded={open}
          onExpandedChange={setOpen}
          peek={124}
          labels={{ expand: "Show order details", collapse: "Hide order details" }}
          summary={
            <div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] text-mute">Arriving in</p>
                  <p className="mt-0.5 text-[24px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">
                    8 <span className="text-[0.6em] text-mute">min</span>
                  </p>
                  <p className="mt-1.5 text-[13px] text-mute">Dimas · 1,2 km away · B 4821 KJT</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-paper-2 text-[12px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_0_0_3px_var(--color-paper),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_40%,transparent)]" aria-hidden>
                  DA
                </span>
              </div>
              <div className="mt-3.5 flex gap-1" role="img" aria-label="Step 3 of 4: on the way">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full ${i < 3 ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]"}`} />
                ))}
              </div>
            </div>
          }
        >
          <p className="text-[12px] text-mute">Warung Bu Rani · 3 items</p>
          <ul className="mt-2 rounded-[10px] bg-paper-2 px-3.5 py-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] [&>li+li]:border-t [&>li+li]:border-line">
            {ITEMS.map((i) => (
              <li key={i.name} className="flex justify-between gap-3 py-2.5 text-[13.5px]">
                <span className="min-w-0 text-ink-2">
                  {i.qty}× {i.name}
                </span>
                <span className="whitespace-nowrap tabular-nums text-ink">{idr(i.qty * i.price)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-3 py-2.5 text-[13.5px]">
              <span className="text-mute">Delivery</span>
              <span className="whitespace-nowrap tabular-nums text-ink">{idr(10_000)}</span>
            </li>
            <li className="flex justify-between gap-3 py-2.5 text-[14px] font-medium tracking-[-0.01em]">
              <span className="text-ink">
                Total <span className="font-normal text-mute">· QRIS</span>
              </span>
              <span className="whitespace-nowrap tabular-nums text-ink">{idr(total)}</span>
            </li>
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="solid" onClick={() => setNote("Calling Dimas…")}>
              Call courier
            </Button>
            <Button variant="outline" onClick={() => setNote("You can cancel only before the courier picks up.")}>
              Cancel order
            </Button>
          </div>
          <p className="mt-2 min-h-[18px] text-[12.5px] text-mute" aria-live="polite">
            {note}
          </p>
        </SnapSheet>
      </div>
    </div>
  );
}
