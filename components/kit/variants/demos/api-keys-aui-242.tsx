"use client";

import { useState } from "react";
import { ApiKeyUsage } from "@/components/kit/variants/api-keys-aui-242";

const VIEWS = ["Traffic", "Loading", "No keys"] as const;

export default function Demo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Traffic");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div role="group" aria-label="Preview" className="flex gap-1 rounded-[9px] bg-paper-2 p-1">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink"
          >
            {v}
          </button>
        ))}
      </div>
      <div className="w-full max-w-[760px]">
        <ApiKeyUsage key={view} loading={view === "Loading"} keys={view === "No keys" ? [] : undefined} />
      </div>
    </div>
  );
}
