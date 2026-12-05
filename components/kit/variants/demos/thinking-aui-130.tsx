"use client";

import { useEffect, useState } from "react";
import { ThinkingBubble } from "@/components/kit/variants/thinking-aui-130";

type Phase = "thinking" | "stopped" | "answered";

export default function Demo() {
  const [phase, setPhase] = useState<Phase>("thinking");
  const [run, setRun] = useState(0);

  // The answer lands after a while unless you stop it. One timeout, cleared on change.
  useEffect(() => {
    if (phase !== "thinking") return;
    const t = setTimeout(() => setPhase("answered"), 9000);
    return () => clearTimeout(t);
  }, [phase, run]);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[460px] flex-col gap-4 rounded-[14px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-5">
        <p className="text-center text-[11.5px] text-mute">Support chat · Today 14:02</p>
        <div className="ml-auto max-w-[85%] rounded-[14px] rounded-br-[5px] bg-ink px-3.5 py-2.5 text-[13.5px] leading-relaxed text-paper">
          My team invite links expire too fast. Can I make them last a week?
        </div>
        {phase === "answered" ? (
          <div className="max-w-[90%] rounded-[14px] rounded-bl-[5px] bg-paper-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink">
            Yes. Open Settings, then Members, and set <span className="font-medium">Invite links expire after</span> to 7 days. Links you already sent keep their old expiry.
          </div>
        ) : (
          <ThinkingBubble
            status={phase}
            phrases={["Reading your question", "Checking the Members settings", "Looking at invite expiry", "Writing the answer"]}
            onStop={() => setPhase("stopped")}
          />
        )}
        <div className="flex justify-end border-t border-line pt-3">
          <button
            type="button"
            onClick={() => {
              setPhase("thinking");
              setRun((r) => r + 1);
            }}
            disabled={phase === "thinking"}
            className="h-8 rounded-[7px] bg-paper-2 px-3 text-[12.5px] font-medium text-ink outline-none transition-colors hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45"
          >
            Ask again
          </button>
        </div>
      </div>
    </div>
  );
}
