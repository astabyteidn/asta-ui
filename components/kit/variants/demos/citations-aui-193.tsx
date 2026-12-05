"use client";

import { useEffect, useState } from "react";
import { FootnoteAnswer } from "@/components/kit/variants/citations-aui-193";

const SOURCES = [
  { title: "Q3 2026 self-serve revenue review", domain: "finance.astabyte.com", date: "Oct 2026", quote: "Self-serve revenue reached $412K in Q3, up 23% on Q2." },
  { title: "Why usage-based pricing lifts expansion revenue", domain: "pricinglab.io", date: "Aug 2026", quote: "Teams on metered plans expanded 1.4× faster in their first year." },
  { title: "Checkout funnel, September cohort", domain: "analytics.astabyte.com", date: "Sep 2026", quote: "Moving the plan picker before sign-up cut checkout drop-off from 31% to 22%." },
  { title: "Support tickets by plan, Q3", domain: "support.astabyte.com", date: "Oct 2026" },
];

const TEXT = `Self-serve revenue grew 23% last quarter, and annual plans drove most of it [1]. That fits the wider pattern: teams on metered plans expand faster, because seats stop being the thing people argue about [2].

The biggest single lever was checkout. Showing the plan picker before sign-up cut mobile drop-off by nine points [3]. Annual buyers also came through that path more often [1, 3].`;

export default function Demo() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-6">
        <p className="mb-1 text-[12px] text-mute">Astabyte Research</p>
        <p className="mb-4 text-[16px] font-medium tracking-[-0.015em] text-ink">What drove self-serve growth in Q3?</p>
        <FootnoteAnswer text={TEXT} sources={SOURCES} loading={loading} />
      </div>
    </div>
  );
}
