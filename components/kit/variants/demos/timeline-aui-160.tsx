"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { MilestoneTimeline } from "@/components/kit/variants/timeline-aui-160";

export default function Demo() {
  const [sel, setSel] = useState("m3");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[680px] flex-col gap-3">
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="text-[13px] text-mute">
            Astabyte · <span className="text-ink-2">Q1 product roadmap</span>
          </p>
          <Button variant="ghost" size="xs" onClick={() => setSel("m3")} disabled={sel === "m3"}>
            Jump to current
          </Button>
        </div>
        <MilestoneTimeline selected={sel} onSelect={setSel} />
      </div>
    </div>
  );
}
