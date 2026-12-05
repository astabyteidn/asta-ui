"use client";

import { useState } from "react";
import { BarReadout, type ReadoutPoint } from "@/components/kit/variants/tooltip-aui-100";

const WEEK: ReadoutPoint[] = [
  { label: "M", detail: "Monday 25 Nov", value: 18240 },
  { label: "T", detail: "Tuesday 26 Nov", value: 21410 },
  { label: "W", detail: "Wednesday 27 Nov", value: 19880 },
  { label: "T", detail: "Thursday 28 Nov", value: 24630 },
  { label: "F", detail: "Friday 29 Nov", value: 22970 },
  { label: "S", detail: "Saturday 30 Nov", value: 11020 },
  { label: "S", detail: "Sunday 1 Dec", value: 9470 },
  { label: "M", detail: "Monday 2 Dec", value: 23110 },
  { label: "T", detail: "Tuesday 3 Dec", value: 26840 },
  { label: "W", detail: "Wednesday 4 Dec", value: 25390 },
];

const ERRORS: ReadoutPoint[] = WEEK.map((d, i) => ({ ...d, value: [42, 38, 51, 97, 64, 12, 9, 33, 28, 31][i] }));

export default function Demo() {
  const [metric, setMetric] = useState<"requests" | "errors">("requests");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <div className="flex w-full max-w-[560px] items-center justify-between gap-3">
        <p className="text-[12.5px] text-mute">Astabyte API · production</p>
        <div role="group" aria-label="Metric" className="flex rounded-[8px] bg-paper-2 p-0.5">
          {(["requests", "errors"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={metric === m}
              onClick={() => setMetric(m)}
              className={`rounded-[6px] px-2.5 py-1 text-[12.5px] font-medium capitalize outline-none transition-[background-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 ${metric === m ? "bg-paper text-ink shadow-[0_1px_2px_rgb(0_0_0/0.12)]" : "text-mute hover:text-ink"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <BarReadout data={metric === "requests" ? WEEK : ERRORS} title={metric === "requests" ? "API requests" : "Failed requests"} unit={metric} />
    </div>
  );
}
