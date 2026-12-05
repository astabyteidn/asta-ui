"use client";

import { useState } from "react";
import { ShadeScalePicker, hslToHex, type ShadePick } from "@/components/kit/variants/color-picker-aui-119";

export default function Demo() {
  const [pick, setPick] = useState<ShadePick>({ hue: 228, step: "600", hex: hslToHex(228, 82, 44), scale: {} });
  const [saved, setSaved] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[460px] flex-col gap-3">
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="text-[12.5px] text-mute">Workspace settings · Appearance</p>
          <button
            type="button"
            onClick={() => setSaved(`Saved ${pick.hex} as the Astabyte brand colour.`)}
            className="h-8 rounded-[7px] bg-ink px-3 text-[13px] font-medium text-paper outline-none transition-[background-color,transform] duration-150 hover:bg-ink-2 focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.97]"
          >
            Save colour
          </button>
        </div>
        <ShadeScalePicker
          onChange={(p) => {
            setPick(p);
            setSaved("");
          }}
        />
        <p className="min-h-[18px] px-1 text-[12.5px] text-ink-2" aria-live="polite">
          {saved}
        </p>
      </div>
    </div>
  );
}
