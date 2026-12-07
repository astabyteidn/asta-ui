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
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Product photos</p>
            <p className="mt-1 text-[13px] text-mute">Canvas tote bag · Rp 189.000</p>
          </div>
          <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{photos.length} of 8</span>
        </div>
        <p className="mb-5 mt-3 text-pretty text-[13px] leading-relaxed text-ink-2">The first photo is the cover in search and on the product card. Drag to change it.</p>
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
              <svg viewBox="0 0 64 64" className="absolute inset-0 m-auto h-[62%] w-[62%] text-ink" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={p.d} />
              </svg>
              <span className={`absolute left-2 top-2 max-w-[calc(100%-3rem)] truncate rounded-[6px] bg-paper/90 px-1.5 py-0.5 text-[11px] text-ink-2 transition-opacity duration-150 ${dragging ? "opacity-0" : "opacity-100"}`}>{p.angle}</span>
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
                className="group flex h-full w-full flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-[color-mix(in_srgb,var(--color-ink)_18%,transparent)] text-[12px] font-medium text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2/70 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <span aria-hidden className="grid h-8 w-8 place-items-center rounded-[8px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-transform duration-200 group-active:scale-[0.94]">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 4v16" />
                    <path d="M4 12h16" />
                  </svg>
                </span>
                Add photo
              </button>
            ) : undefined
          }
        />
        {photos.length === 0 && <p className="mt-3 text-[13px] text-ink">Add at least one photo. Products without a cover are hidden from search.</p>}
        <p className="mt-4 min-h-5 text-[12px] text-mute" aria-live="polite">
          {say || "Hover a tile for the grip and the remove button."}
        </p>
      </div>
    </div>
  );
}
