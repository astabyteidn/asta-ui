"use client";

import { useState } from "react";
import { PaymentReceipt, type ReceiptStatus } from "@/components/kit/variants/invoice-aui-227";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const VIEWS: { id: ReceiptStatus | "loading"; label: string }[] = [
  { id: "paid", label: "Paid" },
  { id: "pending", label: "Pending" },
  { id: "refunded", label: "Refunded" },
  { id: "loading", label: "Loading" },
];

export default function Demo() {
  const [view, setView] = useState<ReceiptStatus | "loading">("paid");
  const [fail, setFail] = useState(false);

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-5 p-5 sm:p-8">
      <PaymentReceipt
        key={view}
        status={view === "loading" ? "paid" : view}
        loading={view === "loading"}
        merchant="Astabyte"
        logo={<span className="grid h-5 w-5 place-items-center rounded-[5px] bg-ink text-[10px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">A</span>}
        lines={[
          { label: "Astabyte Pro", detail: "Dec 4 – Jan 3, 8 seats", amount: 1_240_000 },
          { label: "Extra storage", detail: "100 GB", amount: 150_000 },
        ]}
        paidAt="5 Dec 2026, 14:32 WIB"
        method={view === "pending" ? "Mandiri virtual account" : "BCA virtual account"}
        last4="4821"
        reference="TRX-26120514-8F3KQ"
        email="rani@astabyte.com"
        onDownload={async () => {
          await wait(1100);
          if (fail) throw new Error("offline");
        }}
        onEmail={() => wait(900)}
      />
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div role="group" aria-label="Receipt state" className="flex gap-0.5 rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => setView(v.id)}
              className="h-8 rounded-[7px] px-3 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
            >
              {v.label}
            </button>
          ))}
        </div>
        <label className="flex h-10 items-center gap-2 px-2 text-[12.5px] text-ink-2">
          <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
          Make the download fail
        </label>
      </div>
    </div>
  );
}
