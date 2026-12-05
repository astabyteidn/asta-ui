"use client";

import { useState } from "react";
import { MilestoneTimeline } from "@/components/kit/variants/timeline-aui-160";

export default function Demo() {
  const [sel, setSel] = useState("m3");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[680px] flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3 px-1">
          <p className="text-[12.5px] text-mute">Astabyte · Product roadmap</p>
          <button
            type="button"
            onClick={() => setSel("m3")}
            disabled={sel === "m3"}
            className="rounded-[6px] text-[12.5px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50 disabled:text-mute disabled:no-underline"
          >
            Jump to current
          </button>
        </div>
        <MilestoneTimeline selected={sel} onSelect={setSel} />
      </div>
    </div>
  );
}
