"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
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
      <div className="grid w-full max-w-[860px] grid-cols-[minmax(0,1fr)] gap-6 rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-4 sm:p-5 md:gap-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <ThumbGallery images={PHOTOS} label="Print photos" index={i} onIndexChange={setI} />
        <div className="flex flex-col md:py-1">
          <p className="text-[12px] text-mute">Astabyte Prints · Gallery series</p>
          <h3 className="mt-1.5 text-balance text-[20px] leading-tight tracking-[-0.02em] text-ink">Impressionist set, six prints</h3>
          <p className="mt-2 text-pretty text-[13.5px] leading-relaxed text-ink-2">Giclée on 300 g cotton paper. Pick one print or take the whole set. Ships rolled in a tube within two days.</p>
          <fieldset className="mt-5">
            <legend className="text-[12px] text-mute">Size</legend>
            <div className="mt-2 inline-flex gap-0.5 rounded-[10px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              {SIZES.map((s) => (
                <label key={s} className="relative">
                  <input type="radio" name="print-size" value={s} checked={size === s} onChange={() => setSize(s)} className="peer sr-only" />
                  <span className="grid h-8 min-w-14 cursor-pointer place-items-center rounded-[8px] px-3 text-[13px] font-medium text-mute transition-[background-color,box-shadow,color] duration-150 hover:text-ink peer-checked:bg-paper peer-checked:text-ink peer-checked:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50">
                    {s}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-6 whitespace-nowrap text-[28px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">
            <span className="mr-1 text-[0.55em] text-mute">Rp</span>
            {PRICE[size].toLocaleString("id-ID")}
          </p>
          <p className="mt-1.5 text-[12px] text-mute">Viewing print {i + 1} of 6 · free shipping in Java</p>
          <Button variant="solid" onClick={() => setAdded(true)} className="mt-5 md:mt-auto">
            {added ? "Added to cart ✓" : "Add print to cart"}
          </Button>
        </div>
      </div>
    </div>
  );
}
