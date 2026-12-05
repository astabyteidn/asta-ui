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
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="border-b border-line px-5 py-4">
          <p className="text-[12.5px] text-mute">Dimas Arya · to Finance · 09:42</p>
          <p className="mt-0.5 text-[15px] font-medium tracking-[-0.01em] text-ink">November close: invoices and the payout report</p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">All four files are below. The payout sheet has one tab per merchant. The brand assets are for the new invoice header.</p>
        </div>
        <div className="grid gap-2 p-4 sm:grid-cols-2">
          <AttachmentFile name="Invoice-1042-Studio-Lima.pdf" size={248_000} detail="2 pages" onDownload={pdf} />
          <AttachmentFile name="Payouts-November-2026.xlsx" size={1_840_000} detail="6 tabs" onDownload={sheet} />
          <AttachmentFile name="Invoice-header-assets.zip" size={46_200_000} onDownload={zip} />
          <AttachmentFile name="Close-checklist.docx" size={38_400} detail="Shared by Nadia" onDownload={doc} />
        </div>
      </div>
    </div>
  );
}
