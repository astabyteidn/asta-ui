"use client";

import { useState } from "react";
import { CookieBar, type CookieBarConsent } from "@/components/kit/variants/cookie-consent-aui-189";

export default function Demo() {
  const [consent, setConsent] = useState<CookieBarConsent | null>(null);
  const on = consent ? Object.entries(consent).filter(([, v]) => v).map(([k]) => k) : [];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      {/* A small fake page, so the bar has an edge to sit on. */}
      <div className="relative h-[400px] w-full max-w-[720px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="text-[14px] font-semibold tracking-[-0.02em] text-ink">Astabyte</span>
          <span className="text-[12.5px] text-mute">Pricing · Docs · Sign in</span>
        </header>
        <div className="px-5 py-8 sm:px-8">
          <p className="text-[12.5px] text-mute">Astabyte Canvas</p>
          <h3 className="mt-1 max-w-[420px] text-[24px] font-medium leading-tight tracking-[-0.025em] text-ink">Design and edit video in one browser tab.</h3>
          <p className="mt-3 max-w-[440px] text-[14px] leading-relaxed text-ink-2">Layers, keyframes and exports that render on our servers. Free while in beta.</p>
          <p aria-live="polite" className="mt-6 text-[12.5px] text-mute">
            {consent ? `Saved: ${on.join(", ")}. Use Privacy in the corner to change it.` : "No choice yet."}
          </p>
        </div>
        <CookieBar contained onConsent={setConsent} />
      </div>
    </div>
  );
}
