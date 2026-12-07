"use client";

import { useState } from "react";
import { CopyField } from "@/components/kit/variants/copy-button-aui-113";

const fresh = () => `ab_live_${Array.from({ length: 28 }, () => "abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 31)]).join("")}`;

export default function Demo() {
  const [key, setKey] = useState("ab_live_7Hq2mWx9KpL4vRt8nZc3YbFd5sJe");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="5.5" cy="10.5" r="3" />
              <path d="m7.7 8.3 5.8-5.8M11.5 4.5l1.5 1.5M10 6l1.2 1.2" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">API access</h3>
              <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
                Live mode
              </span>
            </div>
            <p className="mt-0.5 text-pretty text-[13px] text-mute">Call the Astabyte API from your server.</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4">
          <CopyField label="Workspace ID" value="ws_01HK8Q3ASTABYTE" hint="Safe to share. It identifies your workspace." />
          <CopyField
            label="Secret key"
            value={key}
            secret
            hint="Keep this on your server. Anyone with it can act as your workspace."
            onRegenerate={() => new Promise<void>((r) => setTimeout(() => (setKey(fresh()), r()), 800))}
          />
          <CopyField label="Webhook URL" value="https://api.astabyte.com/hooks/ws_01HK8Q3/orders" />
        </div>
      </div>
    </div>
  );
}
