"use client";

import { useState } from "react";
import { SetupChecklist } from "@/components/kit/variants/accordion-aui-144";

const ACTIONS: Record<string, string> = {
  site: "The template picker would open.",
  domain: "The domain form would open.",
  team: "The invite dialog would open.",
  billing: "The card form would open.",
};

export default function Demo() {
  const [done, setDone] = useState(["site"]);
  const [hidden, setHidden] = useState(false);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[480px] flex-col gap-3">
        {hidden ? (
          <div className="rounded-[14px] bg-paper-2 px-5 py-8 text-center">
            <p className="text-[14px] font-medium text-ink">Checklist hidden</p>
            <button
              type="button"
              onClick={() => (setHidden(false), setDone(["site"]))}
              className="mt-3 h-9 rounded-[8px] px-3 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] outline-none transition-[background-color] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Start over
            </button>
          </div>
        ) : (
          <SetupChecklist done={done} onDoneChange={setDone} onAction={(id) => setNote(ACTIONS[id])} onDismiss={() => setHidden(true)} title="Set up Astabyte Cloud" />
        )}
        <p className="min-h-[18px] text-center text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
