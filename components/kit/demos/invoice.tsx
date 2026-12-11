"use client";

import { useState } from "react";
import { Invoice } from "@/components/kit/invoice";

export default function InvoiceDemo() {
  const [round, setRound] = useState(0);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[640px] w-full flex-col items-center justify-center gap-3 p-3 sm:p-8">
      <Invoice
        key={round}
        className="max-w-[760px]"
        number="INV-2026-0142"
        issued="Nov 1, 2026"
        due="Nov 15, 2026"
        brand={
          <p className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.03em]">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-brand text-[11px] text-on-brand">
              A
            </span>
            Astabyte
          </p>
        }
        from={{
          name: "Astabyte Studio",
          lines: ["Jl. Senopati 18, Jakarta", "billing@astabyte.com"],
        }}
        to={{
          name: "Juniper Goods Co.",
          lines: ["88 Harbor Street, Singapore", "ap@junipergoods.example"],
        }}
        items={[
          {
            description: "Product design sprint",
            detail: "Two weeks, Oct 6 – Oct 17",
            quantity: 1,
            unitPrice: 6400,
          },
          {
            description: "Design system setup",
            detail: "Tokens, components, docs",
            quantity: 1,
            unitPrice: 3200,
          },
          {
            description: "Frontend build",
            detail: "Hours",
            quantity: 36,
            unitPrice: 95,
          },
          {
            description: "Hosting and monitoring",
            detail: "November",
            quantity: 1,
            unitPrice: 180,
          },
        ]}
        discount={500}
        taxRate={0.11}
        notes="Thanks for working with us. Bank transfer details are on page two of the PDF."
        onDownload={() => setNote("PDF download started (demo).")}
        onPay={() => new Promise((r) => setTimeout(r, 1300))}
      />
      <p
        className="flex h-6 items-center gap-3 text-[12.5px] text-mute"
        aria-live="polite"
      >
        {note}
        <button
          type="button"
          className="text-ink underline decoration-[color-mix(in_srgb,var(--color-ink)_30%,transparent)] underline-offset-2"
          onClick={() => {
            setRound((r) => r + 1);
            setNote("");
          }}
        >
          Reset
        </button>
      </p>
    </div>
  );
}
