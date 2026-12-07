"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/kit/button";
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
      <div className="flex w-full max-w-[460px] flex-col gap-4 rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" aria-hidden />
            <p className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">Support chat</p>
          </div>
          <span className="shrink-0 text-[12px] tabular-nums text-mute">Today 14:02</span>
        </div>
        <div className="ml-auto mt-1 max-w-[85%] text-pretty rounded-[14px] rounded-br-[5px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.08),transparent)] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_4px_12px_-6px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]">
          My team invite links expire too fast. Can I make them last a week?
        </div>
        {phase === "answered" ? (
          <div className="max-w-[90%] text-pretty rounded-[14px] rounded-bl-[5px] bg-paper-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            Yes. Open Settings, then Members, and set <span className="font-medium">Invite links expire after</span> to 7 days. Links you already sent keep their old expiry.
          </div>
        ) : (
          <ThinkingBubble
            status={phase}
            phrases={["Reading your question", "Checking the Members settings", "Looking at invite expiry", "Writing the answer"]}
            onStop={() => setPhase("stopped")}
          />
        )}
        <div className="mt-1 flex items-center justify-between gap-3 border-t border-line pt-4">
          <span className="text-[12px] text-mute">Replies in about a minute</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setPhase("thinking");
              setRun((r) => r + 1);
            }}
            disabled={phase === "thinking"}
          >
            Ask again
          </Button>
        </div>
      </div>
    </div>
  );
}
