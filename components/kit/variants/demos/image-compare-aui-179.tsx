"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/kit/button";
import { HoldCompare } from "@/components/kit/variants/image-compare-aui-179";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

const NAMES: Record<string, string> = { warm: "Warm", matte: "Matte", vivid: "Vivid", mono: "Mono" };

export default function Demo() {
  const [look, setLook] = useState("warm");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (!saving) return;
    const t = window.setTimeout(() => {
      setSaving(false);
      setSaved(`Saved wheat-field-cover-${look}.webp to Blog covers.`);
    }, 700);
    return () => window.clearTimeout(t);
  }, [saving, look]);

  const save = () => {
    setSaving(true);
    setSaved("");
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[540px] p-5 sm:p-6 ${CARD}`}>
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="2" y="2.5" width="12" height="11" rx="2" />
                <circle cx="6" cy="6.5" r="1.2" />
                <path d="m2.5 12 3.5-3.5 2.5 2.5 2-2 3 3" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">wheat-field-cover.webp</p>
              <p className="truncate text-[13px] text-mute">
                Blog cover · <span className="tabular-nums">1200 × 954</span> · <span className="tabular-nums">412 KB</span>
              </p>
            </div>
          </div>
          <Button size="sm" loading={saving} onClick={save}>
            Save copy
          </Button>
        </div>
        <HoldCompare
          preset={look}
          onPresetChange={(id) => {
            setLook(id);
            setSaved("");
          }}
          className="max-w-none"
        />
        <div className="mt-5 flex min-h-[20px] items-center justify-between gap-3 text-[12px] text-mute">
          <p aria-live="polite" className="min-w-0 truncate">
            {saved || `Editing with the ${NAMES[look] ?? look} look · by Rani Putri`}
          </p>
          <p className="shrink-0 tabular-nums max-sm:hidden">Edited 4 Des, 14.20</p>
        </div>
      </div>
    </div>
  );
}
