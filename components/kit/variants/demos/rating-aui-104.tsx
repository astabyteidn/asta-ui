"use client";

import { useState } from "react";
import { RatingBreakdown } from "@/components/kit/variants/rating-aui-104";

const REVIEWS = [
  { stars: 5, name: "Dimas Arya", text: "Moved four client sites over in an afternoon. Deploy previews alone are worth it." },
  { stars: 5, name: "Sekar Ayu", text: "The CMS is quick and my editors stopped asking me how to publish." },
  { stars: 4, name: "Bayu Pratama", text: "Solid. I'd like more regions in Asia, builds from Jakarta are a bit slow." },
  { stars: 3, name: "Lestari W.", text: "Good tools, but the billing page took me a while to understand." },
  { stars: 2, name: "Hendra K.", text: "Support was kind, though my custom domain took a day to verify." },
  { stars: 1, name: "Yusuf M.", text: "Import from my old host failed twice. Worked on the third try." },
];

export default function Demo() {
  const [filter, setFilter] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const shown = REVIEWS.filter((r) => filter === null || r.stars === filter).slice(0, 3);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[620px] flex-col gap-3">
        <RatingBreakdown filter={filter} onFilterChange={setFilter} onWriteReview={() => setNote("The review form would open here.")} title="Astabyte Studio reviews" />
        <ul className="flex flex-col gap-2" aria-live="polite">
          {shown.length ? (
            shown.map((r) => (
              <li key={r.name} className="rounded-[12px] bg-paper-2 px-4 py-3">
                <p className="text-[12.5px] text-mute">
                  <span className="font-medium text-ink">{r.name}</span> · {r.stars} of 5 stars
                </p>
                <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{r.text}</p>
              </li>
            ))
          ) : (
            <li className="rounded-[12px] bg-paper-2 px-4 py-6 text-center text-[13px] text-mute">No written reviews at this level yet.</li>
          )}
        </ul>
        <p className="min-h-[18px] text-[12.5px] text-mute">{note}</p>
      </div>
    </div>
  );
}
