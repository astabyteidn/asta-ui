"use client";

import { useState } from "react";
import { ScrubSlider } from "@/components/kit/variants/scrub-input-aui-133";

export default function Demo() {
  const [opacity, setOpacity] = useState(86);
  const [radius, setRadius] = useState(12);
  const [scale, setScale] = useState(1);
  const [tilt, setTilt] = useState(-4);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[640px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:grid-cols-[1fr_260px]">
        {/* The canvas: the card follows every field. */}
        <div className="grid min-h-[220px] place-items-center overflow-hidden bg-paper-2 p-6">
          <div
            className="w-[180px] bg-ink p-4 text-paper shadow-[0_20px_40px_-20px_rgb(0_0_0/0.5)]"
            style={{ opacity: opacity / 100, borderRadius: radius, transform: `scale(${scale}) rotate(${tilt}deg)` }}
          >
            <p className="text-[11px] text-[color-mix(in_srgb,var(--color-paper)_65%,transparent)]">Astabyte Pay</p>
            <p className="mt-6 text-[18px] font-medium tabular-nums tracking-[-0.02em]">Rp 4.250.000</p>
            <p className="mt-1 text-[11px] text-[color-mix(in_srgb,var(--color-paper)_65%,transparent)]">Balance · Studio Lima</p>
          </div>
        </div>
        <div className="border-t border-line p-4 sm:border-l sm:border-t-0">
          <p className="mb-3 text-[12.5px] font-medium text-ink-2">Card layer</p>
          <div className="grid gap-1">
            <ScrubSlider label="Opacity" unit="%" value={opacity} onChange={setOpacity} />
            <ScrubSlider label="Radius" unit="px" max={40} value={radius} onChange={setRadius} />
            <ScrubSlider label="Scale" min={0.5} max={1.5} step={0.05} format={(n) => `${n.toFixed(2)}×`} value={scale} onChange={setScale} />
            <ScrubSlider label="Rotate" unit="°" min={-45} max={45} value={tilt} onChange={setTilt} />
            <ScrubSlider label="Blur" unit="px" max={20} defaultValue={0} disabled />
          </div>
        </div>
      </div>
    </div>
  );
}
