"use client";

import Link from "next/link";
import { useState } from "react";
import { layerTabKeys } from "@/components/ui-site/KitGrid";
import { kitId, kitItems, LAYERS, type Layer } from "@/lib/kit";

/** The whole kit as a plain directory per layer. */
export default function KitIndex() {
  const [layer, setLayer] = useState<Layer>("Organisms");
  const items = kitItems.filter((k) => k.layer === layer);
  return (
    <div className="ui-panel rounded-[20px] p-5 sm:p-7">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[17px] font-medium tracking-[-0.015em]">The whole kit, {kitItems.length} components</p>
        <div className="flex max-w-full gap-1 self-start overflow-x-auto rounded-[10px] bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] p-1 [scrollbar-width:none] sm:self-auto" role="tablist" aria-label="Layer">
          {LAYERS.map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={layer === l}
              tabIndex={layer === l ? 0 : -1}
              onClick={() => setLayer(l)}
              onKeyDown={(e) => layerTabKeys(e, layer, setLayer)}
              className={`flex h-8 shrink-0 items-center gap-2 rounded-[6px] px-3 text-[14px] font-medium transition-colors duration-200 ${layer === l ? "bg-ink text-paper" : "text-mute hover:text-ink"}`}
            >
              {l}
              <span className={`font-mono text-[11px] tabular-nums ${layer === l ? "text-paper/60" : "text-mute"}`}>{kitItems.filter((k) => k.layer === l).length}</span>
            </button>
          ))}
        </div>
      </div>
      <ul key={layer} className="ui-rise grid gap-x-6 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((k) => (
          <li key={k.slug}>
            <Link href={`/${k.slug}`} className="group/dir flex items-baseline gap-3 rounded-[7px] py-1.5 text-[15px] text-ink-2 transition-colors hover:text-ink">
              <span className="w-[52px] shrink-0 font-mono text-[11px] tabular-nums text-mute transition-colors group-hover/dir:text-accent">{kitId(k.slug)}</span>
              <span className="truncate">{k.title}</span>
              <span className="btn-arrow ml-auto opacity-0 transition-opacity group-hover/dir:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
