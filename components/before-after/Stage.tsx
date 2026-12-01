"use client";

import { useState } from "react";
import Icon from "@/components/icons/Icon";
import { SegmentedControl } from "@/components/kit/segmented-control";
import { bench, type Arm } from "@/lib/bench";

const label = (a: Arm) => bench.meta.arms?.[a] ?? a;

/**
 * Run 1 of each brief, no skill next to a skill, as the first screen each one rendered.
 * Run 1 is fixed in collect.mjs before anyone looks, so nothing here is hand-picked.
 */
export default function Stage() {
  const [brief, setBrief] = useState(bench.briefs[0].id);
  const [right, setRight] = useState<Arm>("skill2");
  const [device, setDevice] = useState("desktop");
  const phone = device === "phone";
  const v = phone ? "mobile" : "desktop";
  const w = phone ? 390 : 1440;
  const h = phone ? 844 : 900;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="tablist" aria-label="Page" className="-mx-[var(--gutter)] flex max-w-[calc(100%+2*var(--gutter))] gap-1 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] sm:mx-0 sm:px-0">
          {bench.briefs.map((b) => (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={brief === b.id}
              onClick={() => setBrief(b.id)}
              className={`h-10 shrink-0 rounded-[8px] px-4 text-[15px] transition-colors ${brief === b.id ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2"}`}
            >
              {b.title}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <SegmentedControl size="sm" label="Compare with" value={right} onChange={(x) => setRight(x as Arm)} segments={[{ value: "skill2", label: label("skill2") }, { value: "skill", label: label("skill") }]} />
          <SegmentedControl size="sm" label="Device" value={device} onChange={setDevice} segments={[{ value: "desktop", label: "Desktop" }, { value: "phone", label: "Phone" }]} />
        </div>
      </div>

      <div className={`mt-5 grid gap-3 ${phone ? "grid-cols-2 sm:mx-auto sm:max-w-[760px] sm:gap-6" : "lg:grid-cols-2"}`}>
        {(["base", right] as Arm[]).map((a) => (
          <figure key={a} className={`rounded-[16px] bg-paper-2 ${phone ? "p-2 sm:p-4" : "p-2"}`}>
            <figcaption className="flex items-center justify-between gap-3 px-2 pb-2 pt-1 text-[14px]">
              <span className={`inline-flex items-center gap-2 font-medium ${a === "base" ? "text-ink" : "text-brand"}`}>
                <span aria-hidden className={`h-2 w-2 rounded-full ${a === "base" ? "bg-ink/40" : "bg-brand"}`} />
                {label(a)}
              </span>
              <a href={`/bench/${brief}-${a}/index.html`} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 text-mute hover:text-ink">
                <span className="hidden sm:inline">Open build</span>
                <span className="sm:hidden">Open</span>
                <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
              </a>
            </figcaption>
            <div className={`overflow-hidden bg-white ${phone ? "rounded-[18px]" : "rounded-[10px]"}`} style={{ aspectRatio: `${w} / ${h}` }}>
              <img
                key={`${brief}-${a}-${v}`}
                src={`/bench/shots/${brief}-${a}-${v}.webp`}
                alt={`${bench.briefs.find((b) => b.id === brief)?.title}, ${label(a).toLowerCase()}, first screen`}
                width={w}
                height={h}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </figure>
        ))}
      </div>

      <p className="mt-3 text-[14px] text-mute">Run 1 of 3 for each, the first screen as rendered. Open a build to scroll the whole page.</p>
    </div>
  );
}
