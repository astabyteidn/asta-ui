"use client";

import { useState } from "react";
import { RatingBreakdown } from "@/components/kit/variants/rating-aui-104";

const REVIEWS = [
  { stars: 5, name: "Dimas Arya", date: "2 Dec", text: "Moved four client sites over in an afternoon. Deploy previews alone are worth it." },
  { stars: 5, name: "Sekar Ayu", date: "28 Nov", text: "The CMS is quick and my editors stopped asking me how to publish." },
  { stars: 4, name: "Bayu Pratama", date: "26 Nov", text: "Solid. I'd like more regions in Asia, builds from Jakarta are a bit slow." },
  { stars: 3, name: "Lestari Wulan", date: "19 Nov", text: "Good tools, but the billing page took me a while to understand." },
  { stars: 2, name: "Hendra Kusuma", date: "11 Nov", text: "Support was kind, though my custom domain took a day to verify." },
  { stars: 1, name: "Yusuf Maulana", date: "4 Nov", text: "Import from my old host failed twice. Worked on the third try." },
];

const STAR = "m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8Z";

export default function Demo() {
  const [filter, setFilter] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const shown = REVIEWS.filter((r) => filter === null || r.stars === filter).slice(0, 3);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[600px] flex-col gap-3">
        <RatingBreakdown filter={filter} onFilterChange={setFilter} onWriteReview={() => setNote("The review form opens here.")} title="Astabyte Studio reviews" />
        <ul className="flex flex-col gap-2" aria-live="polite">
          {shown.length ? (
            shown.map((r) => (
              <li key={r.name} className="rounded-[12px] bg-paper px-4 py-3.5 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)]">
                <div className="flex items-center justify-between gap-3">
                  <p className="flex min-w-0 items-center gap-2 text-[13px]">
                    <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-paper-2 text-[10px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                      {r.name.split(" ").map((w) => w[0]).join("")}
                    </span>
                    <span className="truncate font-medium text-ink">{r.name}</span>
                  </p>
                  <p className="flex shrink-0 items-center gap-1.5 text-[12px] tabular-nums text-mute">
                    <span className="inline-flex gap-px" aria-label={`${r.stars} of 5 stars`} role="img">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <svg key={i} viewBox="0 0 24 24" className={`h-3 w-3 ${i <= r.stars ? "text-brand" : "text-[color-mix(in_srgb,var(--color-ink)_13%,transparent)]"}`} aria-hidden>
                          <path d={STAR} fill="currentColor" />
                        </svg>
                      ))}
                    </span>
                    {r.date}
                  </p>
                </div>
                <p className="mt-2 text-pretty text-[13.5px] leading-relaxed text-ink-2">{r.text}</p>
              </li>
            ))
          ) : (
            <li className="rounded-[12px] bg-paper-2 px-4 py-6 text-center text-[13px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">No written reviews at this level yet.</li>
          )}
        </ul>
        {note && <p className="text-[12px] text-mute">{note}</p>}
      </div>
    </div>
  );
}
