"use client";

import { useState } from "react";
import { ModelCompareCards } from "@/components/kit/variants/model-picker-aui-192";

const NAMES: Record<string, string> = { mini: "Astra 3 Mini", std: "Astra 3", pro: "Astra 3 Pro" };

export default function Demo() {
  const [model, setModel] = useState("std");
  const [saved, setSaved] = useState("std");

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[860px] rounded-[16px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.25)] sm:p-6">
        <p className="mb-1 text-[12px] text-mute">Settings · AI · Support inbox</p>
        <ModelCompareCards value={model} onChange={setModel} title="Model for support replies" />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-[12.5px] text-mute" role="status">
            {model === saved ? `Replies use ${NAMES[saved]}.` : `Not saved yet. Replies still use ${NAMES[saved]}.`}
          </p>
          <button
            type="button"
            disabled={model === saved}
            onClick={() => setSaved(model)}
            className="h-9 rounded-[8px] bg-ink px-4 text-[13.5px] font-medium text-paper outline-none transition-[transform,opacity] duration-150 active:scale-[0.97] disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Save model
          </button>
        </div>
      </div>
    </div>
  );
}
