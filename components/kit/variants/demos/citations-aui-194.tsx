"use client";

import { ClaimCheck, type CheckedClaim } from "@/components/kit/variants/citations-aui-194";

const CLAIMS: CheckedClaim[] = [
  {
    id: "c1",
    claim: "Self-serve revenue grew 23% in Q3.",
    verdict: "supported",
    quote: "Self-serve revenue reached Rp 6,4 miliar in Q3, up 23% on Q2.",
    source: "finance.astabyte.com",
  },
  {
    id: "c2",
    claim: "Annual plans made up most new bookings.",
    verdict: "supported",
    quote: "Annual plans made up 58% of new bookings, the highest share since launch.",
    source: "finance.astabyte.com",
  },
  {
    id: "c3",
    claim: "Metered plans expand twice as fast as seat plans.",
    verdict: "partial",
    quote: "Teams on metered plans expanded 1.4× faster in their first year.",
    source: "pricinglab.io",
    note: "The source says 1.4×, not twice. Change the number or drop the comparison.",
  },
  {
    id: "c4",
    claim: "Moving the plan picker cut checkout drop-off on mobile.",
    verdict: "supported",
    quote: "Moving the plan picker before sign-up cut checkout drop-off from 31% to 22% for new visitors on mobile.",
    source: "analytics.astabyte.com",
  },
  {
    id: "c5",
    claim: "Churn fell to its lowest level since 2024.",
    verdict: "unsupported",
    note: "The churn report covers Q3 only. It doesn't compare with earlier years.",
  },
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <ClaimCheck className="max-w-[580px]" title="Fact check · Q3 growth summary" claims={CLAIMS} />
    </div>
  );
}
