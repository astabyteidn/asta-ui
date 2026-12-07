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
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div className="flex w-full max-w-[560px] items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[12.5px] text-mute">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
          Astabyte API · production
        </p>
        <div role="group" aria-label="Metric" className="flex rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {(["requests", "errors"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={metric === m}
              onClick={() => setMetric(m)}
              className={`h-7 rounded-[7px] px-3 text-[12.5px] font-medium capitalize outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 ${metric === m ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-mute hover:text-ink"}`}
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
