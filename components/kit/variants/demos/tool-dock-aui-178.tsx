"use client";

import { useState } from "react";
import { SelectionToolbar, type TextBlock, type TextMark } from "@/components/kit/variants/tool-dock-aui-178";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export default function Demo() {
  const [marks, setMarks] = useState<TextMark[]>(["bold"]);
  const [block, setBlock] = useState<TextBlock>("p");
  const [link, setLink] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const has = (m: TextMark) => marks.includes(m);

  const phrase = (
    <mark
      className={cx(
        "rounded-[3px] bg-[color-mix(in_srgb,var(--color-brand)_18%,transparent)] px-0.5 text-ink",
        has("bold") && "font-semibold",
        has("italic") && "italic",
        has("underline") && "underline underline-offset-2",
        has("strike") && "line-through",
        has("code") && "font-mono text-[0.9em]",
        link && "underline decoration-brand decoration-2 underline-offset-2",
      )}
    >
      usage-based billing for every workspace
    </mark>
  );

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] px-5 pb-6 pt-5 sm:px-8 sm:pt-6">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-[12px] text-mute">Docs / Release notes / December</p>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <span aria-hidden className="size-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
            Editing · Nadia
          </span>
        </div>
        <h3 className="mt-4 text-balance text-[22px] font-normal tracking-[-0.025em] text-ink">What shipped in Astabyte 4.2</h3>
        <p className="mt-1 text-[13px] text-mute">Nadia Rahma · 4 Dec 2026</p>
        <div className="relative mt-16">
          {/* Where an editor would anchor it: centred over the selection. */}
          <div className="absolute -top-14 left-0 right-0 flex justify-center">
            <SelectionToolbar
              marks={marks}
              onToggleMark={(m) => setMarks((x) => (x.includes(m) ? x.filter((y) => y !== m) : [...x, m]))}
              block={block}
              onBlockChange={setBlock}
              link={link}
              onLinkChange={(u) => {
                setLink(u);
                setNote(u ? `Linked to ${u}` : "Link removed.");
              }}
              onAsk={() => setNote("Sent the selection to the assistant. It suggests: “metered billing for all workspaces”.")}
            />
          </div>
          {block === "p" ? (
            <p className="text-pretty text-[15px] leading-relaxed text-ink-2">This month we moved to {phrase}. Seats still work the way they did, and invoices now show each meter on its own line.</p>
          ) : (
            <p className={cx("font-medium leading-snug tracking-[-0.02em] text-ink", block === "h1" ? "text-[24px]" : "text-[19px]")}>This month we moved to {phrase}.</p>
          )}
        </div>
        <p className="mt-4 min-h-[18px] text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
