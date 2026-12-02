"use client";

import { useState } from "react";
import { StatusButton } from "@/components/kit/variants/button-aui-067";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function Demo() {
  // The invoice fails on the first try, so both outcomes can be seen.
  const [tries, setTries] = useState(0);
  const [sent, setSent] = useState<string | null>(null);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[540px] gap-4 sm:grid-cols-2">
        <div className="flex flex-col rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)]">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-mute">Blog · Draft</p>
          <p className="mt-1.5 text-[16px] font-medium leading-snug tracking-[-0.015em] text-ink">Why we price in rupiah</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-mute">1,240 words · 6 min read · last edited 2 minutes ago</p>
          <div className="mt-auto pt-6">
            <StatusButton action={() => wait(1300)} working="Publishing…" done="Published" icon={icon("M8 13V3M4 7l4-4 4 4")}>
              Publish post
            </StatusButton>
          </div>
        </div>

        <div className="flex flex-col rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)]">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-mute">Invoice 1042</p>
          <p className="mt-1.5 text-[16px] font-medium leading-snug tracking-[-0.015em] text-ink">Rp 1.240.000</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-mute">To Kopi Senja · due 1 December</p>
          <p className="mt-3 min-h-[38px] text-[12.5px] leading-snug text-mute" aria-live="polite">
            {sent}
          </p>
          <div className="mt-auto pt-3">
            <StatusButton
              action={async () => {
                await wait(1200);
                setTries((t) => t + 1);
                if (tries === 0) {
                  setSent("The mail server didn't answer. Nothing was sent, so try again.");
                  throw new Error("timeout");
                }
                setSent("Sent to the Kopi Senja billing contact.");
              }}
              working="Sending…"
              done="Sent"
              failed="Not sent. Retry"
              icon={icon("M14 2 7 9M14 2l-4.5 12-2.5-5-5-2.5z")}
            >
              Send invoice
            </StatusButton>
          </div>
        </div>
      </div>
    </div>
  );
}
