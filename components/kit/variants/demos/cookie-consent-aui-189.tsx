"use client";

import { useState } from "react";
import { CookieBar, type CookieBarConsent } from "@/components/kit/variants/cookie-consent-aui-189";

export default function Demo() {
  const [consent, setConsent] = useState<CookieBarConsent | null>(null);
  const on = consent ? Object.entries(consent).filter(([, v]) => v).map(([k]) => k) : [];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      {/* A small fake page, so the bar has an edge to sit on. */}
      <div className="relative h-[400px] w-full max-w-[720px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <header className="flex h-14 items-center justify-between gap-3 px-5">
          <span className="inline-flex items-center gap-2 text-[14px] font-medium tracking-[-0.02em] text-ink">
            <span aria-hidden className="h-5 w-5 rounded-[6px] bg-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]" />
            Astabyte
          </span>
          <span className="hidden gap-4 text-[13px] text-mute sm:flex">
            <span>Pricing</span>
            <span>Docs</span>
            <span className="text-ink">Sign in</span>
          </span>
        </header>
        <div className="px-5 py-8 sm:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
            Astabyte Canvas beta
          </span>
          <h3 className="mt-3 max-w-[440px] text-balance text-[28px] font-medium leading-[1.1] tracking-[-0.035em] text-ink">Design and edit video in one browser tab.</h3>
          <p className="mt-3 max-w-[440px] text-pretty text-[13.5px] leading-relaxed text-ink-2">Layers, keyframes and exports that render on our servers. Free while in beta.</p>
          <p aria-live="polite" className="mt-6 text-[12px] text-mute">
            {consent ? `Saved: ${on.join(", ")}. Use Privacy in the corner to change it.` : "No choice yet."}
          </p>
        </div>
        <CookieBar contained onConsent={setConsent} />
      </div>
    </div>
  );
}
