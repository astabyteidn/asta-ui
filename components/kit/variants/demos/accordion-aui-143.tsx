"use client";

import { useState } from "react";
import { SearchableFaq } from "@/components/kit/variants/accordion-aui-143";

export default function Demo() {
  const [note, setNote] = useState("");
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6">
        <p className="inline-flex items-center gap-2 text-[12px] text-mute">
          <span aria-hidden className="grid h-5 w-5 place-items-center rounded-[6px] bg-ink text-[10px] font-medium text-paper">A</span>
          Astabyte Help Centre
        </p>
        <SearchableFaq
          className="mt-3"
          onContact={(q) => setNote(q ? `A support chat would open with “${q}” filled in.` : "A support chat would open.")}
          onFeedback={(id, yes) => setNote(`Recorded “${yes ? "helpful" : "not helpful"}” for ${id}.`)}
        />
        <p className="mt-3 min-h-[18px] text-[12px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
