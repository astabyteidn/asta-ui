"use client";

import { SupportChatWidget } from "@/components/kit/variants/ai-chat-aui-216";

export default function Demo() {
  return (
    <div className="flex min-h-[560px] w-full items-center justify-center p-5 sm:p-8">
      {/* A pretend help page; the widget pins to this frame instead of the window. */}
      <div className="relative h-[560px] w-full max-w-[720px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)]">
        <div className="flex h-12 items-center gap-2 border-b border-line px-4">
          <span aria-hidden className="grid size-6 place-items-center rounded-[6px] bg-brand text-[11px] font-medium text-on-brand">
            A
          </span>
          <span className="text-[13.5px] font-medium text-ink">Astabyte Help Center</span>
        </div>
        <div className="p-5 sm:p-7">
          <p className="text-[22px] tracking-[-0.02em] text-ink">How can we help?</p>
          <p className="mt-1 text-[13.5px] text-mute">Guides for billing, invoices and your account.</p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {["Change your plan", "Download an invoice", "Add a teammate", "Turn on two-factor"].map((t) => (
              <li key={t} className="rounded-[10px] bg-paper-2/70 px-3.5 py-3 text-[13.5px] text-ink-2">
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-[360px] text-[12.5px] text-mute">Open the chat in the corner. Pick “Talk to a person” to see the hand-off.</p>
        </div>
        <SupportChatWidget position="absolute" />
      </div>
    </div>
  );
}
