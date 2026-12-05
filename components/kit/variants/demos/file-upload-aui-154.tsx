"use client";

import { ImageGridUpload } from "@/components/kit/variants/file-upload-aui-154";

const START = [
  { id: "a", src: "/lab/art/wheat.webp", name: "Wheat field, front.webp" },
  { id: "b", src: "/lab/art/poppies.webp", name: "Poppies detail.webp" },
  { id: "c", src: "/lab/art/hoarfrost.webp", name: "Hoarfrost framed.webp" },
];

const upload = (_: File, set: (p: number) => void) =>
  new Promise<void>((resolve) => {
    let p = 0;
    const tick = () => {
      p = Math.min(1, p + 0.2);
      set(p);
      if (p >= 1) resolve();
      else setTimeout(tick, 220);
    };
    setTimeout(tick, 220);
  });

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <p className="text-[12px] text-mute">Astabyte Shop · New listing</p>
        <p className="mb-4 mt-0.5 text-[16px] font-medium tracking-[-0.015em] text-ink">Wheat field print, A3</p>
        <ImageGridUpload label="Product photos" defaultImages={START} onUpload={upload} max={7} />
      </div>
    </div>
  );
}
