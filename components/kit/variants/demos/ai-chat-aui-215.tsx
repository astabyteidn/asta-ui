"use client";

import { useState } from "react";
import { InlineAssistant } from "@/components/kit/variants/ai-chat-aui-215";
import { Button } from "@/components/kit/button";

const START = "hi all, so basically the new invoice page is live now and you can try it, there might be some bugs tho so pls let us know if somethings wrong thx";

export default function Demo() {
  const [para, setPara] = useState(START);
  const [extra, setExtra] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState(true);

  return (
    <div className="flex min-h-[480px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px]">
        <div className="rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] text-mute">Draft · #announcements</p>
            <span className="inline-flex items-center gap-1.5 text-[12px] text-mute">
              <span aria-hidden className="grid size-5 place-items-center rounded-full bg-paper-2 text-[9.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">NR</span>
              Nadia Rahma
            </span>
          </div>
          <p className="mt-2 text-balance text-[17px] font-medium tracking-[-0.015em] text-ink">Invoices, version 2</p>
          <p className={open ? "mt-3 whitespace-pre-wrap rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1 py-0.5 text-[14px] leading-relaxed text-ink shadow-[inset_2px_0_0_var(--color-brand)]" : "mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-ink-2 transition-[color] duration-300"}>{para}</p>
          {extra && <p className="mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-ink-2">{extra}</p>}
          <p className="mt-3 text-[14px] leading-relaxed text-ink-2">Changelog and screenshots are in the Astabyte docs under Billing.</p>
        </div>
        <div className="mt-2">
          {open ? (
            <InlineAssistant
              key={round}
              selection={para}
              onAccept={(text, mode) => {
                if (mode === "replace") setPara(text);
                else setExtra(text);
                setOpen(false);
                setRound((r) => r + 1);
              }}
              onDiscard={() => undefined}
            />
          ) : (
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
              Edit the first paragraph with AI
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
