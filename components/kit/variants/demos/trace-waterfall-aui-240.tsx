"use client";

import { useState } from "react";
import { TraceList } from "@/components/kit/variants/trace-waterfall-aui-240";

export default function Demo() {
  const [opened, setOpened] = useState("7f2a91");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <div className="flex w-full max-w-[640px] items-baseline justify-between gap-3 px-1 text-[12.5px] text-mute">
        <span>Astabyte API · production · last 5 minutes</span>
        <span aria-live="polite" className="max-sm:hidden">
          Viewing <span className="font-mono text-ink-2">{opened}</span>
        </span>
      </div>
      <TraceList defaultOpen="7f2a91" onOpen={setOpened} />
    </div>
  );
}
