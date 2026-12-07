"use client";

import { Button } from "@/components/kit/button";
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
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-start justify-between gap-4 p-5 pb-4 sm:p-6 sm:pb-5">
          <div className="min-w-0">
            <p className="text-[12px] text-mute">Astabyte Shop · New listing</p>
            <p className="mt-1 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Wheat field print, A3</p>
          </div>
          <p className="shrink-0 whitespace-nowrap text-right text-[15px] font-medium tracking-[-0.015em] tabular-nums text-ink">
            <span className="mr-0.5 text-[0.8em] text-mute">Rp</span>385.000
          </p>
        </div>
        <div className="px-5 sm:px-6">
          <ImageGridUpload label="Product photos" defaultImages={START} onUpload={upload} max={7} />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 rounded-b-[14px] bg-paper-2 px-5 py-3.5 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:px-6">
          <p className="text-[12px] text-mute">Draft saved 10:42</p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm">
              Preview
            </Button>
            <Button size="sm">Publish listing</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
