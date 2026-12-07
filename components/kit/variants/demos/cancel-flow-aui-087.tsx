"use client";

import { useState } from "react";
import { CancelDowngradeOffer, type DowngradeStep } from "@/components/kit/variants/cancel-flow-aui-087";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const VIEWS: { id: string; label: string; step: DowngradeStep; fail?: boolean }[] = [
  { id: "offer", label: "Offer", step: "offer" },
  { id: "fail", label: "Switch fails", step: "offer", fail: true },
  { id: "cancelled", label: "Cancelled", step: "cancelled" },
];

export default function Demo() {
  const [view, setView] = useState(VIEWS[0]);
  const [run, setRun] = useState(0);

  return (
    <div className="flex min-h-[720px] w-full flex-col items-center justify-center gap-5 p-5 sm:p-8">
      <CancelDowngradeOffer
        key={`${view.id}-${run}`}
        defaultStep={view.step}
        current={{ name: "Astabyte Pro", price: 1_490_000, features: ["Unlimited projects", "15 seats", "Custom domains", "Version history, 1 year", "Priority support"] }}
        target={{ name: "Starter", price: 390_000, features: ["Unlimited projects", "3 seats", "Custom domains", "Version history, 30 days"] }}
        periodEnd="Jan 4, 2027"
        onDowngrade={async () => {
          await wait(900);
          if (view.fail) throw new Error("Network");
        }}
        onCancel={() => wait(900)}
        onUndo={() => wait(700)}
      />
      <div role="group" aria-label="Preview state" className="flex flex-wrap justify-center gap-0.5 rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view.id === v.id}
            onClick={() => {
              setView(v);
              setRun((n) => n + 1);
            }}
            className="h-8 rounded-[7px] px-3 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
          >
            {v.label}
          </button>
        ))}
      </div>
    </div>
  );
}
