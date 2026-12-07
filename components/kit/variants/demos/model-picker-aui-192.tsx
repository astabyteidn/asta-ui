"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { ModelCompareCards } from "@/components/kit/variants/model-picker-aui-192";

const NAMES: Record<string, string> = { mini: "Astra 3 Mini", std: "Astra 3", pro: "Astra 3 Pro" };

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

export default function Demo() {
  const [model, setModel] = useState("std");
  const [saved, setSaved] = useState("std");
  const dirty = model !== saved;

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`${CARD} w-full max-w-[760px] p-5 sm:p-6`}>
        <nav aria-label="Breadcrumb" className="mb-1.5 flex items-center gap-1.5 text-[12px] text-mute">
          <span>Settings</span>
          <span aria-hidden>/</span>
          <span>AI</span>
          <span aria-hidden>/</span>
          <span className="text-ink-2">Support inbox</span>
        </nav>
        <ModelCompareCards value={model} onChange={setModel} title="Model for support replies" />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[12.5px] text-mute" role="status">
            <span
              aria-hidden
              className={
                dirty
                  ? "h-1.5 w-1.5 rounded-full bg-ink"
                  : "h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]"
              }
            />
            {dirty ? `Not saved. Replies still use ${NAMES[saved]}.` : `Live · replies use ${NAMES[saved]}.`}
          </p>
          <div className="flex gap-2">
            {dirty && (
              <Button variant="ghost" size="sm" onClick={() => setModel(saved)}>
                Discard
              </Button>
            )}
            <Button variant="solid" size="sm" disabled={!dirty} onClick={() => setSaved(model)}>
              Save model
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
