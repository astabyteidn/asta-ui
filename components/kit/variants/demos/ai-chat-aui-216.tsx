"use client";

import { SupportChatWidget } from "@/components/kit/variants/ai-chat-aui-216";

export default function Demo() {
  return (
    <div className="flex min-h-[560px] w-full items-center justify-center p-5 sm:p-8">
      {/* A pretend help page; the widget pins to this frame instead of the window. */}
      <div className="relative h-[560px] w-full max-w-[720px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex h-12 items-center gap-2 border-b border-line px-4">
          <span aria-hidden className="grid size-6 place-items-center rounded-[6px] bg-brand text-[11px] font-medium text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]">
            A
          </span>
          <span className="text-[13.5px] font-medium text-ink">Astabyte Help Center</span>
          <span className="ml-auto hidden h-8 w-[180px] items-center gap-2 rounded-[8px] bg-paper-2 px-2.5 text-[12.5px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:flex">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="10.75" cy="10.75" r="6.75" />
              <path d="m15.75 15.75 4.75 4.75" />
            </svg>
            Search guides
          </span>
        </div>
        <div className="p-5 sm:p-7">
          <p className="text-balance text-[24px] tracking-[-0.025em] text-ink">How can we help?</p>
          <p className="mt-1 text-[13.5px] text-mute">Guides for billing, invoices and your account.</p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {[
              ["Change your plan", "Studio from Rp 249.000 a month"],
              ["Download an invoice", "PDF and e-Faktur"],
              ["Add a teammate", "Invite by email"],
              ["Turn on two-factor", "Authenticator or SMS"],
            ].map(([t, s]) => (
              <li key={t} className="rounded-[10px] bg-paper-2 px-3.5 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <p className="text-[13.5px] font-medium text-ink">{t}</p>
                <p className="mt-0.5 whitespace-nowrap text-[12px] tabular-nums text-mute">{s}</p>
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
