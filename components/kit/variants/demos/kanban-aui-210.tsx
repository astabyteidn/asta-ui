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
      <div className="w-full max-w-[980px]">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[15px] font-medium text-ink">Astabyte agency pipeline · Q4</h3>
          <p className="text-[12.5px] tabular-nums text-mute">Open: {rp(open)}</p>
        </div>
        <PipelineBoard defaultDeals={DEALS} onChange={setDeals} />
      </div>
    </div>
  );
}
