"use client";

import { Badge } from "@/components/kit/badge";
import { SignUpCard } from "@/components/kit/variants/sign-in-aui-020";

// Try taken@astabyte.com to see the "already exists" error.
const signUp = ({ email }: { name: string; email: string; password: string }) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (email.startsWith("taken@") ? reject(new Error("There's already an account with that email. Sign in instead.")) : resolve()), 1300),
  );

const FEATURES = ["Unlimited invoices and clients", "Bank feeds that match payments", "Approvals and an audit trail", "Support from a real person"];

export default function Demo() {
  return (
    <div
      className="@container w-full px-4 py-10 sm:px-8"
      style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--color-brand) 10%, var(--color-paper)), var(--color-paper-2) 70%)" }}
    >
      <div className="mx-auto grid max-w-[880px] items-center gap-8 @min-[640px]:grid-cols-[1fr_minmax(0,380px)]">
        <div className="min-w-0">
          <Badge tone="accent" dot>
            Growth plan
          </Badge>
          <h2 className="mt-4 text-[clamp(2rem,4.6cqw,2.75rem)] font-medium leading-[1.04] tracking-[-0.035em] text-ink">Get paid on time, every time.</h2>
          <div className="mt-6 flex items-end gap-1.5">
            <span className="text-[44px] font-medium leading-none tracking-[-0.04em] tabular-nums text-ink">$24</span>
            <span className="pb-1 text-[13px] text-mute">per seat a month after the trial</span>
          </div>
          <ul className="mt-6 flex flex-col gap-2.5">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-[14px] text-ink">
                <span className="grid h-5 w-5 place-items-center rounded-[6px] bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]">
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                </span>
                {f}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[13px] text-mute">Cancel any time from Settings. Your data stays yours to export.</p>
        </div>
        <div className="flex min-w-0 justify-center">
          <SignUpCard defaults={{ name: "Maya Lindqvist", email: "maya@astabyte.com", password: "Astabyte2026" }} onSubmit={signUp} />
        </div>
      </div>
    </div>
  );
}
