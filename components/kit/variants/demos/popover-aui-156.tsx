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

export default function Demo() {
  const [note, setNote] = useState("Hover a mention, or Tab to it.");
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <article className="w-full max-w-[520px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)] sm:p-6">
        <header className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-full bg-paper-2 text-[12px] font-medium text-ink">RP</span>
          <div>
            <p className="text-[13.5px] font-medium text-ink">Rani Putri</p>
            <p className="text-[12px] text-mute">in #checkout-revamp · 10:42</p>
          </div>
        </header>
        <p className="mt-4 text-[14px] leading-[1.75] text-ink-2">
          New checkout flow is ready for review. <ProfileHoverCard align="start" onMessage={(p) => setNote(`Opened a chat with ${p.name}.`)} onViewProfile={(p) => setNote(`Opening ${p.name}'s profile…`)} /> did the payment step
          and the empty states. <ProfileHoverCard align="center" load={() => wait(900).then(() => DIMAS)} onMessage={(p) => setNote(`Opened a chat with ${p.name}.`)}>
            @Dimas
          </ProfileHoverCard>{" "}
          wired the new card form to the API, so please test with a real card on staging before Friday.
        </p>
        <p className="mt-6 border-t border-line pt-3 text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </article>
    </div>
  );
}
