"use client";

import { useState } from "react";
import { ThumbGallery, type GalleryImage } from "@/components/kit/variants/carousel-aui-161";

// Public-domain paintings, self-hosted as webp.
const PHOTOS: GalleryImage[] = [
  { src: "/lab/art/poppies.webp", alt: "A field of red poppies with two figures walking", width: 1200, height: 887, caption: "Poppy field, the full print" },
  { src: "/lab/art/wheat.webp", alt: "A wheat field under a wide sky", width: 1200, height: 954, caption: "Wheat field, warm paper stock" },
  { src: "/lab/art/parasol.webp", alt: "A woman with a parasol on a windy hill", width: 900, height: 1115, caption: "Parasol, portrait format" },
  { src: "/lab/art/bathers.webp", alt: "Bathers resting on a river bank", width: 1200, height: 796, caption: "Riverbank, framed in oak" },
  { src: "/lab/art/grande-jatte.webp", alt: "People relaxing in a park by the water", width: 1200, height: 798, caption: "Island picnic, close detail" },
  { src: "/lab/art/hoarfrost.webp", alt: "Frost on a country road at dawn", width: 1055, height: 742, caption: "Frost morning, matte finish" },
];

const SIZES = ["A4", "A3", "A2"] as const;
const PRICE = { A4: 185000, A3: 265000, A2: 390000 };

export default function Demo() {
  const [i, setI] = useState(0);
  const [size, setSize] = useState<(typeof SIZES)[number]>("A3");
  const [added, setAdded] = useState(false);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[860px] grid-cols-[minmax(0,1fr)] gap-6 rounded-[14px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)] sm:p-5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <ThumbGallery images={PHOTOS} label="Print photos" index={i} onIndexChange={setI} />
        <div className="flex flex-col">
          <p className="text-[12px] text-mute">Astabyte Prints · Gallery series</p>
          <h3 className="mt-1 text-[20px] leading-tight tracking-[-0.02em] text-ink">Impressionist set, six prints</h3>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">Giclée on 300 g cotton paper. Pick one print or take the whole set. Ships rolled in a tube within two days.</p>
          <fieldset className="mt-5">
            <legend className="text-[12.5px] font-medium text-ink">Size</legend>
            <div className="mt-2 flex gap-2">
              {SIZES.map((s) => (
                <label key={s} className="relative">
                  <input type="radio" name="print-size" value={s} checked={size === s} onChange={() => setSize(s)} className="peer sr-only" />
                  <span className="grid h-9 min-w-14 cursor-pointer place-items-center rounded-[8px] px-3 text-[13px] text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)] transition-[box-shadow,color] duration-150 peer-checked:text-ink peer-checked:shadow-[inset_0_0_0_1.5px_var(--color-ink)] peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50">
                    {s}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-5 text-[18px] tabular-nums tracking-[-0.01em] text-ink">Rp {PRICE[size].toLocaleString("id-ID")}</p>
          <p className="text-[12px] text-mute">Viewing print {i + 1} of 6</p>
          <button
            type="button"
            onClick={() => setAdded(true)}
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-ink px-4 text-[14px] font-medium text-paper outline-none transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 active:scale-[0.97] md:mt-auto"
          >
            {added ? "Added to cart ✓" : "Add print to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
