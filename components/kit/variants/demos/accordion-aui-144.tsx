"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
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
          <div className="rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] px-6 py-8 text-center">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Checklist hidden</p>
            <p className="mt-1 text-[13px] text-mute">Find it again under Help, Getting started.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => (setHidden(false), setDone(["site"]))}>
              Start over
            </Button>
          </div>
        ) : (
          <SetupChecklist done={done} onDoneChange={setDone} onAction={(id) => setNote(ACTIONS[id])} onDismiss={() => setHidden(true)} title="Set up Astabyte Cloud" />
        )}
        <p className="min-h-[18px] text-center text-[12px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
