import type { Metadata } from "next";
import { ISO_SCENES } from "@/components/isometric/scenes";
import IsoGrid from "@/components/ui-site/IsoGrid";

export const metadata: Metadata = {
  title: "Isometric",
  description: "Animated isometric line-art scenes as single SVG files. Free to use, animation included. Click one to copy it.",
};

/** Isometric scenes to copy. Each SVG carries its own animation, so it moves wherever you paste it. */
export default function Isometric() {
  return (
    <div className="px-shell pt-10 sm:pt-16">
      <p className="label text-accent">Isometric · {ISO_SCENES.length} animated scenes · Free to use</p>
      <h1 className="display mt-4 max-w-3xl text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.95]">Isometric, in motion.</h1>
      <p className="mt-6 max-w-xl text-[clamp(1.05rem,1.4vw,1.25rem)] leading-normal text-ink-2">
        Line-art scenes on an isometric grid, most of them about money. Each one is a single SVG with its animation inside. Click one to copy it. Use them for free in personal and commercial work. No credit needed.
      </p>

      <IsoGrid />

      <div className="mt-16 max-w-2xl text-[14px] leading-relaxed text-mute">
        <p>
          Lines use the text colour, so set <code className="font-mono text-ink-2">color</code> on the parent. Set <code className="font-mono text-ink-2">--iso-paper</code> to your
          background and <code className="font-mono text-ink-2">--iso-accent</code> to your brand colour. Without them, you get white faces and a blue accent.
        </p>
        <p className="mt-3">The motion uses transform and opacity only. It stops when the visitor turns on Reduce motion.</p>
      </div>
    </div>
  );
}
