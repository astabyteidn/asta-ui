"use client";

import { useEffect, useState } from "react";
import { FootnoteAnswer } from "@/components/kit/variants/citations-aui-193";

const SOURCES = [
  { title: "Q3 2026 self-serve revenue review", domain: "finance.astabyte.com", date: "Oct 2026", quote: "Self-serve revenue reached Rp 6,4 miliar in Q3, up 23% on Q2." },
  { title: "Why usage-based pricing lifts expansion revenue", domain: "pricinglab.io", date: "Aug 2026", quote: "Teams on metered plans expanded 1.4× faster in their first year." },
  { title: "Checkout funnel, September cohort", domain: "analytics.astabyte.com", date: "Sep 2026", quote: "Moving the plan picker before sign-up cut checkout drop-off from 31% to 22%." },
  { title: "Support tickets by plan, Q3", domain: "support.astabyte.com", date: "Oct 2026" },
];

const TEXT = `Self-serve revenue grew 23% last quarter, and annual plans drove most of it [1]. That fits the wider pattern: teams on metered plans expand faster, because seats stop being the thing people argue about [2].

The biggest single lever was checkout. Showing the plan picker before sign-up cut mobile drop-off by nine points [3]. Annual buyers also came through that path more often [1, 3].`;

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

export default function Demo() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <article className={`${CARD} w-full max-w-[580px] p-5 sm:p-6`}>
        <header className="mb-5 flex items-start gap-3">
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 2.5h7l3 3v8H3zM10 2.5v3h3M5.5 8.5h5M5.5 11h3.5" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-[12px] text-mute">Astabyte Research · 4 sources</p>
            <h3 className="mt-0.5 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">What drove self-serve growth in Q3?</h3>
          </div>
        </header>
        <FootnoteAnswer text={TEXT} sources={SOURCES} loading={loading} />
      </article>
    </div>
  );
}
