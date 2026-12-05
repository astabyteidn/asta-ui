"use client";

import { useState } from "react";
import { JsonTree } from "@/components/kit/variants/tree-view-aui-171";

const EVENTS = [
  {
    id: "evt_8f2a19c4",
    type: "subscription.updated",
    status: "200 OK",
    data: {
      id: "evt_8f2a19c4",
      type: "subscription.updated",
      created: "2026-12-04T09:12:44Z",
      livemode: true,
      workspace: { id: "ws_astabyte", name: "Astabyte", seats: 24 },
      plan: { from: "starter", to: "team", interval: "month", amount: 2136000, currency: "IDR", limits: { seats: 50, storageGb: 200, apiCalls: null } },
      changedBy: { name: "Rani Putri", email: "rani@astabyte.com" },
      tags: ["upgrade", "self-serve"],
    },
  },
  {
    id: "evt_31bd07e2",
    type: "invoice.paid",
    status: "200 OK",
    data: {
      id: "evt_31bd07e2",
      type: "invoice.paid",
      created: "2026-12-01T00:04:10Z",
      livemode: true,
      invoice: { number: "INV-1042", total: 1240000, currency: "IDR", lines: [{ item: "Team plan", qty: 12, amount: 1068000 }, { item: "Extra storage 50 GB", qty: 1, amount: 172000 }], paidWith: "balance" },
      customer: { name: "Kopi Senja", email: "billing@kopisenja.id" },
    },
  },
];

export default function Demo() {
  const [i, setI] = useState(0);
  const [last, setLast] = useState<string | null>(null);
  const e = EVENTS[i];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[720px] gap-3 sm:grid-cols-[200px_1fr]">
        <div>
          <p className="mb-2 px-1 text-[12px] text-mute">Recent deliveries</p>
          <div role="radiogroup" aria-label="Webhook events" className="flex gap-1.5 sm:flex-col">
            {EVENTS.map((ev, k) => (
              <button
                key={ev.id}
                type="button"
                role="radio"
                aria-checked={k === i}
                onClick={() => setI(k)}
                className={`flex-1 rounded-[10px] px-3 py-2 text-left outline-none transition-[background-color,box-shadow] focus-visible:ring-2 focus-visible:ring-brand/50 ${k === i ? "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]" : "hover:bg-paper-2"}`}
              >
                <span className="block truncate text-[13px] font-medium text-ink">{ev.type}</span>
                <span className="block text-[11.5px] text-mute">{ev.status}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 hidden px-1 text-[12px] leading-relaxed text-mute sm:block" aria-live="polite">
            {last ? `Paste ${last} into a filter rule.` : "Focus a row and press C to copy its path."}
          </p>
        </div>
        <JsonTree key={e.id} data={e.data} label={`Payload · ${e.id}`} onCopyPath={setLast} />
      </div>
    </div>
  );
}
