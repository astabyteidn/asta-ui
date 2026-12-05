"use client";

import { useState } from "react";
import { HoldCompare } from "@/components/kit/variants/image-compare-aui-179";

export default function Demo() {
  const [look, setLook] = useState("warm");
  const [saved, setSaved] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[14px] font-medium text-ink">wheat-field-cover.webp</p>
            <p className="text-[12px] text-mute">Astabyte Studio · Blog cover</p>
          </div>
          <button
            type="button"
            onClick={() => setSaved(`Saved a copy with the ${look} look.`)}
            className="h-8 shrink-0 rounded-[7px] bg-ink px-3 text-[13px] font-medium text-paper outline-none transition-[background-color,transform] duration-150 hover:bg-ink-2 focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.97]"
          >
            Save copy
          </button>
        </div>
        <HoldCompare
          preset={look}
          onPresetChange={(id) => {
            setLook(id);
            setSaved("");
          }}
          className="max-w-none"
        />
        <p className="mt-3 min-h-[18px] text-[12.5px] text-ink-2" aria-live="polite">
          {saved}
        </p>
      </div>
    </div>
  );
}
