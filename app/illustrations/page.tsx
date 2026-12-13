import type { Metadata } from "next";
import { ILLUSTRATIONS } from "@/components/illustrations/illustrations";
import IllGrid from "@/components/ui-site/IllGrid";

export const metadata: Metadata = {
  title: "Illustrations",
  description: "Spot illustrations in ink and watercolor, as single SVG files. Free to use. Click one to copy it.",
};

/** Spot illustrations to copy. The same art is on the blog cards. */
export default function Illustrations() {
  return (
    <div className="px-shell pt-10 sm:pt-16">
      <p className="label text-accent">Illustrations · {ILLUSTRATIONS.length} spot drawings · Free to use</p>
      <h1 className="display mt-4 max-w-3xl text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.95]">Drawn by hand, in SVG.</h1>
      <p className="mt-6 max-w-xl text-[clamp(1.05rem,1.4vw,1.25rem)] leading-normal text-ink-2">
        Ink lines over watercolor washes, one for each idea on our blog. Each one is a single SVG. Click one to copy it. Use them for free in personal and commercial work. No credit needed.
      </p>

      <IllGrid />

      <div className="mt-16 max-w-2xl text-[14px] leading-relaxed text-mute">
        <p>
          Lines use the text colour, so set <code className="font-mono text-ink-2">color</code> on the parent. Set <code className="font-mono text-ink-2">--ill-wash</code> to your
          brand colour and <code className="font-mono text-ink-2">--ill-paper</code> to your background. Without them, you get a blue wash and white paper.
        </p>
        <p className="mt-3">The watercolor and the hand-drawn wobble are SVG filters. Nothing moves, so there is nothing to pause.</p>
      </div>
    </div>
  );
}
