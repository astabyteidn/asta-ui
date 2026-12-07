"use client";

import { useState } from "react";
import { ProfileHoverCard, type HoverPerson } from "@/components/kit/variants/popover-aui-156";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const DIMAS: HoverPerson = {
  name: "Dimas Arya",
  role: "Backend engineer",
  team: "Payments",
  localTime: "15:20 in Makassar",
  status: "away",
  stats: [
    { label: "Open pull requests", value: "3" },
    { label: "On call", value: "Next week" },
  ],
};

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const AVATAR = "grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-medium";
const CHIP =
  "inline-flex h-7 items-center gap-1.5 rounded-[7px] bg-paper-2 px-2 text-[12px] tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_6%,var(--color-paper-2))] active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] aria-pressed:text-brand";

export default function Demo() {
  const [note, setNote] = useState("Hover a mention, or Tab to it.");
  const [liked, setLiked] = useState(false);
  const chat = (p: HoverPerson) => setNote(`Opened a chat with ${p.name}.`);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <section className={`w-full max-w-[540px] ${CARD}`} aria-label="#checkout-revamp">
        <header className="flex items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-[14px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              #
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">checkout-revamp</p>
              <p className="truncate text-[13px] text-mute">Payments squad · 9 members</p>
            </div>
          </div>
          <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Thread</span>
        </header>

        <div className="grid gap-5 px-5 pb-5 sm:px-6">
          <article className="flex gap-3">
            <span aria-hidden className={`${AVATAR} bg-ink text-paper`}>
              RP
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px]">
                <span className="font-medium text-ink">Rani Putri</span> <span className="tabular-nums text-mute">10:42</span>
              </p>
              <p className="mt-1 text-pretty text-[13.5px] leading-relaxed text-ink-2">
                New checkout flow is ready for review. <ProfileHoverCard align="start" onMessage={chat} onViewProfile={(p) => setNote(`Opening ${p.name}'s profile…`)} /> did the payment step and the empty states.{" "}
                <ProfileHoverCard align="center" load={() => wait(900).then(() => DIMAS)} onMessage={chat}>
                  @Dimas
                </ProfileHoverCard>{" "}
                wired the card form to the API. Please test with a real card on staging before Friday.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button type="button" aria-pressed={liked} onClick={() => setLiked((v) => !v)} className={CHIP} aria-label={`Approve, ${liked ? 5 : 4} people`}>
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 7v6.5H3a.5.5 0 0 1-.5-.5V7.5A.5.5 0 0 1 3 7h2Zm0 0 2.6-4.3a1.2 1.2 0 0 1 2.2.8L9.3 6.5h3a1.2 1.2 0 0 1 1.2 1.4l-.8 4.6a1.2 1.2 0 0 1-1.2 1H5" /></svg>
                  {liked ? 5 : 4}
                </button>
                <span className={CHIP} aria-label="Watching, 2 people">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8Z" /><circle cx="8" cy="8" r="1.75" /></svg>
                  2
                </span>
              </div>
            </div>
          </article>

          <article className="flex gap-3">
            <span aria-hidden className={`${AVATAR} bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]`}>
              SA
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px]">
                <span className="font-medium text-ink">Sekar Ayu</span> <span className="tabular-nums text-mute">10:51</span>
              </p>
              <p className="mt-1 text-pretty text-[13.5px] leading-relaxed text-ink-2">
                Ran it with a BCA card, <span className="whitespace-nowrap tabular-nums">Rp 1.240.000</span> went through in 3 steps. Looks good to ship.
              </p>
            </div>
          </article>
        </div>

        <div className="rounded-b-[14px] bg-paper-2 px-5 py-3.5 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:px-6">
          <p className="text-[12px] text-mute" aria-live="polite">
            {note}
          </p>
        </div>
      </section>
    </div>
  );
}
