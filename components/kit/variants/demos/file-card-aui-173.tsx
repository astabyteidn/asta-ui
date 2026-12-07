"use client";

import { AttachmentFile } from "@/components/kit/variants/file-card-aui-173";

// A fake download. `failAt` stops the first try part way, so "Try again" then works.
const fake = (ms: number, failAt?: number) => {
  let tries = 0;
  return (set: (p: number) => void, signal: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      const stop = ++tries === 1 ? failAt : undefined;
      let p = 0;
      let t: ReturnType<typeof setTimeout>;
      const tick = () => {
        p = Math.min(1, p + 0.1);
        set(p);
        if (stop !== undefined && p >= stop) return reject(new Error("network"));
        if (p >= 1) return resolve();
        t = setTimeout(tick, ms / 10);
      };
      t = setTimeout(tick, ms / 10);
      signal.addEventListener("abort", () => (clearTimeout(t), reject(new Error("aborted"))), { once: true });
    });
};

const pdf = fake(1400);
const sheet = fake(2200);
const zip = fake(2400, 0.6);
const doc = fake(900);

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="px-5 pb-4 pt-5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">DA</span>
            <p className="min-w-0 truncate text-[13px] text-mute">
              <span className="font-medium text-ink">Dimas Arya</span> to Finance · <span className="tabular-nums">09:42</span>
            </p>
          </div>
          <p className="mt-4 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">November close: invoices and the payout report</p>
          <p className="mt-1.5 text-pretty text-[13.5px] leading-relaxed text-ink-2">All four files are below. The payout sheet has one tab per merchant. The brand assets are for the new invoice header.</p>
        </div>
        <div className="mx-3 mb-3 grid grid-cols-[minmax(0,1fr)] gap-2 rounded-[10px] bg-paper-2 p-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:mx-4 sm:mb-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <AttachmentFile name="Invoice-1042-Studio-Lima.pdf" size={248_000} detail="2 pages" onDownload={pdf} />
          <AttachmentFile name="Payouts-November-2026.xlsx" size={1_840_000} detail="6 tabs" onDownload={sheet} />
          <AttachmentFile name="Invoice-header-assets.zip" size={46_200_000} onDownload={zip} />
          <AttachmentFile name="Close-checklist.docx" size={38_400} detail="Shared by Nadia" onDownload={doc} />
        </div>
      </div>
    </div>
  );
}
