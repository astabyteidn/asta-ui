"use client";

import { useState } from "react";
import { InlineAssistant } from "@/components/kit/variants/ai-chat-aui-215";

const START = "hi all, so basically the new invoice page is live now and you can try it, there might be some bugs tho so pls let us know if somethings wrong thx";

export default function Demo() {
  const [para, setPara] = useState(START);
  const [extra, setExtra] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState(true);

  return (
    <div className="flex min-h-[480px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px]">
        <div className="rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)] sm:p-6">
          <p className="text-[12px] text-mute">Draft · #announcements</p>
          <p className="mt-1 text-[17px] font-medium tracking-[-0.015em] text-ink">Invoices, version 2</p>
          <p className={open ? "mt-3 whitespace-pre-wrap rounded-[6px] bg-brand/10 px-1 py-0.5 text-[14px] leading-relaxed text-ink" : "mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-ink-2"}>{para}</p>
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
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="h-9 rounded-[8px] px-3 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] outline-none hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Edit the first paragraph with AI
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
