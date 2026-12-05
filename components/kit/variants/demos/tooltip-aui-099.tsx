"use client";

import { GlossaryTerm } from "@/components/kit/variants/tooltip-aui-099";

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <article className="w-full max-w-[520px] rounded-[14px] bg-paper p-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <p className="text-[12px] font-medium text-mute">Help centre · Billing</p>
        <h3 className="mt-1 text-[18px] font-medium tracking-[-0.015em] text-ink">How plan changes are charged</h3>
        <p className="mt-3 text-[14px] leading-[1.75] text-ink-2">
          When you add a{" "}
          <GlossaryTerm definition="One person who can sign in to your Astabyte workspace. Guests with view-only access are free.">seat</GlossaryTerm>{" "}
          in the middle of a month, we charge a{" "}
          <GlossaryTerm
            term="Prorated charge"
            definition="You pay only for the days left in the current period, not the whole month."
            href="#"
            hrefLabel="See an example"
          >
            prorated amount
          </GlossaryTerm>{" "}
          right away. Everything else renews on your{" "}
          <GlossaryTerm definition="The day of the month your plan renews. It's the day you first subscribed, e.g. the 14th.">billing anchor</GlossaryTerm>, so
          you get one invoice per month.
        </p>
        <p className="mt-3 text-[14px] leading-[1.75] text-ink-2">
          Unused{" "}
          <GlossaryTerm definition="Money left on your account from refunds or downgrades. It pays the next invoice before your card is charged.">credit</GlossaryTerm>{" "}
          is applied first. You can download every invoice from Settings.
        </p>
        <p className="mt-5 border-t border-line pt-4 text-[12px] text-mute">Hover, focus or tap a dotted word to see what it means.</p>
      </article>
    </div>
  );
}
