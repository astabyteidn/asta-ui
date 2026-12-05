"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { ShadeScalePicker, hslToHex, type ShadePick } from "@/components/kit/variants/color-picker-aui-119";

export default function Demo() {
  const [pick, setPick] = useState<ShadePick>({ hue: 228, step: "600", hex: hslToHex(228, 82, 44), scale: {} });
  const [saved, setSaved] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[460px] flex-col gap-3">
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="min-w-0 text-[12px] text-mute">
            Workspace settings <span aria-hidden>/</span> <span className="font-medium text-ink-2">Appearance</span>
          </p>
          <Button size="sm" onClick={() => setSaved(`Saved ${pick.hex} as the Astabyte brand colour.`)}>
            Save colour
          </Button>
        </div>
        <ShadeScalePicker
          onChange={(p) => {
            setPick(p);
            setSaved("");
          }}
        />
        <p className="min-h-[18px] px-1 text-[12px] text-ink-2" aria-live="polite">
          {saved}
        </p>
      </div>
    </div>
  );
}
