"use client";

import { useState } from "react";
import { WipeCompare } from "@/components/kit/variants/image-compare-aui-180";

export default function Demo() {
  const [pos, setPos] = useState(45);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[640px] items-center gap-6 rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:grid-cols-[minmax(0,300px)_1fr]">
        <WipeCompare value={pos} onValueChange={setPos} label="Compare before and after cleaning" />
        <div>
          <p className="text-[12px] font-medium text-mute">Conservation report · No. 0412</p>
          <h3 className="mt-1 text-[18px] font-medium tracking-[-0.015em] text-ink">Hilltop with parasol</h3>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
            Six layers of yellowed varnish removed over eleven weeks. Drag the bar to see the sky return to its first blue.
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[10px] bg-line text-[12.5px]">
            <div className="bg-paper-2 p-3">
              <dt className="text-mute">Varnish removed</dt>
              <dd className="mt-0.5 text-[15px] font-medium tabular-nums text-ink">6 layers</dd>
            </div>
            <div className="bg-paper-2 p-3">
              <dt className="text-mute">Time on bench</dt>
              <dd className="mt-0.5 text-[15px] font-medium tabular-nums text-ink">11 weeks</dd>
            </div>
          </dl>
          <p className="mt-3 text-[12px] text-mute">Lead conservator: Sari Wulandari</p>
        </div>
      </div>
    </div>
  );
}
