"use client";

import { useState } from "react";
import { SortableTileGrid } from "@/components/kit/variants/sortable-list-aui-188";

interface Photo {
  id: string;
  angle: string;
  /** Background mix of ink, in percent. */
  tone: number;
  /** Shape path drawn in the 64×64 box. */
  d: string;
}

// Line drawings of a tote bag from different angles stand in for product photos.
const LIBRARY: Photo[] = [
  { id: "front", angle: "Front", tone: 4, d: "M18 24h28l-3 28H21ZM25 24a7 7 0 0 1 14 0" },
  { id: "back", angle: "Back", tone: 9, d: "M18 24h28l-3 28H21ZM25 24a7 7 0 0 1 14 0M24 32h16" },
  { id: "side", angle: "Side", tone: 14, d: "M27 24h10l-1 28h-8ZM29 24a3 3 0 0 1 6 0" },
  { id: "detail", angle: "Stitching", tone: 6, d: "M12 20h40v24H12ZM16 26h32M16 32h32M16 38h32" },
  { id: "worn", angle: "On shoulder", tone: 18, d: "M26 12a6 6 0 1 1 12 0 6 6 0 0 1-12 0M22 22h20l4 30H18ZM40 24l6 10-4 12" },
  { id: "inside", angle: "Inside pocket", tone: 11, d: "M16 18h32v30H16ZM22 18v12h20V18" },
  { id: "flat", angle: "Folded", tone: 7, d: "M14 30h36v14H14ZM20 30v-6h24v6" },
  { id: "label", angle: "Label", tone: 15, d: "M20 22h24v20H20ZM26 30h12M26 35h8" },
];

export default function Demo() {
  const [photos, setPhotos] = useState(LIBRARY.slice(0, 5));
  const [say, setSay] = useState("");
  const next = LIBRARY.find((p) => !photos.some((x) => x.id === p.id));

  return (
    <div className="flex min-h-[540px] w-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-5">
        <div className="mb-1 flex items-start justify-between gap-3">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Photos</p>
            <p className="mt-0.5 text-[12.5px] text-mute">Canvas tote bag · Astabyte store</p>
          </div>
          <p className="shrink-0 text-[12.5px] tabular-nums text-mute">{photos.length} of 8</p>
        </div>
        <p className="mb-4 text-[12.5px] text-ink-2">The first photo is the cover in search and on the product card. Drag to change it.</p>
        <SortableTileGrid
          label="Product photos"
          items={photos}
          onReorder={(p) => {
            setPhotos(p);
            setSay(`Cover: ${p[0]?.angle ?? "none"}`);
          }}
          getLabel={(p) => p.angle}
          onRemove={(p) => {
            setPhotos((ps) => ps.filter((x) => x.id !== p.id));
            setSay(`${p.angle} removed`);
          }}
          renderTile={(p, { dragging }) => (
            <div className="relative h-full w-full" style={{ background: `color-mix(in srgb, var(--color-ink) ${p.tone}%, var(--color-paper))` }}>
              <svg viewBox="0 0 64 64" className="absolute inset-0 m-auto h-[62%] w-[62%] text-ink" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={p.d} />
              </svg>
              <span className={`absolute left-1.5 top-1.5 rounded-[5px] bg-paper/85 px-1.5 py-0.5 text-[10.5px] text-ink-2 transition-opacity duration-150 ${dragging ? "opacity-0" : "opacity-100"}`}>{p.angle}</span>
            </div>
          )}
          trailing={
            next ? (
              <button
                type="button"
                onClick={() => {
                  setPhotos((ps) => [...ps, next]);
                  setSay(`${next.angle} added`);
                }}
                className="flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-[10px] text-[12px] font-medium text-ink-2 shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] outline-none transition-[background-color,color] duration-150 bg-[image:repeating-linear-gradient(135deg,transparent_0_6px,color-mix(in_srgb,var(--color-ink)_4%,transparent)_6px_7px)] hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Add photo
              </button>
            ) : undefined
          }
        />
        {photos.length === 0 && <p className="mt-3 text-[13px] text-ink">Add at least one photo. Products without a cover are hidden from search.</p>}
        <p className="mt-3 min-h-5 text-[12.5px] text-mute" aria-live="polite">
          {say || "Hover a tile for the grip and the remove button."}
        </p>
      </div>
    </div>
  );
}
