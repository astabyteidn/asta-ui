"use client";

import { useState } from "react";
import { ApiKeyUsage } from "@/components/kit/variants/api-keys-aui-242";

const VIEWS = ["Traffic", "Loading", "No keys"] as const;

export default function Demo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Traffic");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div role="group" aria-label="Preview" className="flex gap-1 rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className="h-7 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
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
