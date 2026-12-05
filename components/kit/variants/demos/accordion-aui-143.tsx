"use client";

import { useState } from "react";
import { SearchableFaq } from "@/components/kit/variants/accordion-aui-143";

export default function Demo() {
  const [note, setNote] = useState("");
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-7">
        <p className="text-[12.5px] text-mute">Astabyte Help Centre</p>
        <SearchableFaq
          className="mt-1"
          onContact={(q) => setNote(q ? `A support chat would open with “${q}” filled in.` : "A support chat would open.")}
          onFeedback={(id, yes) => setNote(`Recorded “${yes ? "helpful" : "not helpful"}” for ${id}.`)}
        />
        <p className="mt-3 min-h-[18px] text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
