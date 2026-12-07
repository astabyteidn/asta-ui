"use client";

import { GlossaryTerm } from "@/components/kit/variants/tooltip-aui-099";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <article className={`w-full max-w-[520px] p-5 sm:p-6 ${CARD}`}>
        <p className="text-[12px] text-mute">Help centre · Billing · 3 min read</p>
        <h3 className="mt-1.5 text-balance text-[20px] font-medium tracking-[-0.025em] text-ink">How plan changes are charged</h3>
        <p className="mt-3 text-pretty text-[14px] leading-[1.75] text-ink-2">
          When you add a{" "}
          <GlossaryTerm definition="One person who can sign in to your Astabyte workspace. Guests with view-only access are free.">seat</GlossaryTerm> in the middle of a month,
          we charge a{" "}
          <GlossaryTerm term="Prorated charge" definition="You pay only for the days left in the current period, not the whole month." href="#" hrefLabel="See an example">
            prorated amount
          </GlossaryTerm>{" "}
          right away. Everything else renews on your{" "}
          <GlossaryTerm definition="The day of the month your plan renews. It's the day you first subscribed, e.g. the 14th.">billing anchor</GlossaryTerm>, so you get one invoice a
          month. Unused <GlossaryTerm definition="Money left on your account from refunds or downgrades. It pays the next invoice before your card is charged.">credit</GlossaryTerm> is
          applied first.
        </p>

        <div className="mt-5 rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <p className="text-[12px] text-mute">Example · 1 seat added on 14 Dec</p>
          <dl className="mt-2.5 grid gap-1.5 text-[13px]">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-2">Growth seat, monthly</dt>
              <dd className="whitespace-nowrap tabular-nums text-ink-2">Rp 120.000</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-2">Days left in December</dt>
              <dd className="whitespace-nowrap tabular-nums text-ink-2">17 of 31</dd>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-3 border-t border-line pt-2.5">
              <dt className="font-medium text-ink">Charged today</dt>
              <dd className="whitespace-nowrap text-[15px] font-medium tracking-[-0.01em] text-ink tabular-nums">Rp 65.806</dd>
            </div>
          </dl>
        </div>

        <p className="mt-4 text-[12px] text-mute">Hover, focus or tap a dotted word to see what it means.</p>
      </article>
    </div>
  );
}
