"use client";

import { useState } from "react";
import { PipelineBoard, type Deal } from "@/components/kit/variants/kanban-aui-210";

const DEALS: Deal[] = [
  { id: "d1", company: "Kopi Senja", value: 18000000, stage: "lead", owner: "RP", days: 2 },
  { id: "d2", company: "Batik Laras", value: 42000000, stage: "qualified", owner: "DA", days: 6 },
  { id: "d3", company: "Sate Pak Kumis", value: 12500000, stage: "qualified", owner: "NL", days: 3 },
  { id: "d4", company: "Toko Rempah Nusa", value: 27500000, stage: "proposal", owner: "RP", days: 9 },
  { id: "d5", company: "Sekolah Cerdas", value: 64000000, stage: "proposal", owner: "DA", days: 4 },
  { id: "d6", company: "Rumah Tenun", value: 21000000, stage: "proposal", owner: "NL", days: 12 },
  { id: "d7", company: "Klinik Sehat Kita", value: 96000000, stage: "won", owner: "NL", days: 1 },
];
const rp = (n: number) => `Rp ${new Intl.NumberFormat("id-ID").format(n)}`;

export default function Demo() {
  const [deals, setDeals] = useState(DEALS);
  const open = deals.filter((d) => d.stage !== "won").reduce((a, d) => a + d.value, 0);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[800px] rounded-[14px] bg-paper p-4 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-1">
          <div>
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Agency pipeline · Q4</h3>
            <p className="text-[13px] text-mute">Astabyte Studio · {deals.length} deals</p>
          </div>
          <div className="text-right">
            <p className="text-[12px] text-mute">Open value</p>
            <p className="whitespace-nowrap text-[20px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">
              <span className="mr-0.5 text-[0.6em] text-mute">Rp</span>
              {rp(open).replace("Rp ", "")}
            </p>
          </div>
        </div>
        <PipelineBoard defaultDeals={DEALS} onChange={setDeals} />
      </div>
    </div>
  );
}
