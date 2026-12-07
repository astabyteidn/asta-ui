"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { ScrubSlider } from "@/components/kit/variants/scrub-input-aui-133";

export default function Demo() {
  const [opacity, setOpacity] = useState(86);
  const [radius, setRadius] = useState(12);
  const [scale, setScale] = useState(1);
  const [tilt, setTilt] = useState(-4);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[640px] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:grid-cols-[minmax(0,1fr)_268px]">
        {/* The canvas: the card follows every field. */}
        <div className="relative grid min-h-[240px] place-items-center overflow-hidden bg-paper-2 bg-[image:radial-gradient(color-mix(in_srgb,var(--color-ink)_10%,transparent)_1px,transparent_1px)] bg-[length:16px_16px] p-6">
          <span className="absolute left-3 top-3 rounded-[6px] bg-paper px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">100%</span>
          <div
            className="w-[188px] bg-ink bg-[image:linear-gradient(150deg,rgb(255_255_255/0.14),transparent_55%)] p-4 text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_2px_4px_rgb(0_0_0/0.12),0_20px_40px_-18px_rgb(0_0_0/0.5)]"
            style={{ opacity: opacity / 100, borderRadius: radius, transform: `scale(${scale}) rotate(${tilt}deg)` }}
          >
            <p className="text-[11px] text-[color-mix(in_srgb,var(--color-paper)_65%,transparent)]">Astabyte Pay</p>
            <p className="mt-6 whitespace-nowrap text-[18px] font-medium tabular-nums tracking-[-0.025em]">Rp 4.250.000</p>
            <p className="mt-1 text-[11px] text-[color-mix(in_srgb,var(--color-paper)_65%,transparent)]">Balance · Studio Lima</p>
          </div>
        </div>
        <div className="flex flex-col border-t border-line p-5 sm:border-l sm:border-t-0">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Card layer</p>
              <p className="text-[12px] text-mute">Drag a field or click to type</p>
            </div>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => {
                setOpacity(100);
                setRadius(12);
                setScale(1);
                setTilt(0);
              }}
            >
              Reset
            </Button>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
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
