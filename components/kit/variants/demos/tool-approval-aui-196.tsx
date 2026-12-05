"use client";

import { useState } from "react";
import { ToolScopeRequest } from "@/components/kit/variants/tool-approval-aui-196";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const icon = (d: string) => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function Demo() {
  const [note, setNote] = useState("");
  return (
    <div className="flex min-h-[480px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div className="w-full max-w-[460px]">
        <div className="mb-4 flex items-end justify-end gap-2">
          <p className="max-w-[85%] rounded-[12px] rounded-br-[4px] bg-ink px-3.5 py-2.5 text-pretty text-[13.5px] leading-snug text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]">
            Set up the design review with Rani Putri from Studio Rani next week.
          </p>
          <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
            NS
          </span>
        </div>
        <ToolScopeRequest
          appIcons={{ Calendar: icon("M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3"), Mail: icon("M2.5 4h11v8.5h-11zM2.5 4.5 8 9l5.5-4.5") }}
          onAllow={async (g) => {
            await wait(800);
            setNote(`Saved: ${g.scopes.length} scopes, ${g.duration === "chat" ? "for this chat" : g.duration === "day" ? "for 24 hours" : "until you turn it off"}. Checking Thursday and Friday.`);
          }}
          onDeny={() => setNote("The assistant will only suggest times, without booking.")}
          onRevoke={() => setNote("Access revoked. Nothing runs until you allow it again.")}
        />
      </div>
      <p className="min-h-[20px] max-w-[460px] text-pretty text-center text-[12.5px] text-mute" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
