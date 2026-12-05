"use client";

import { useState } from "react";
import { ContextPromptComposer, type ContextItem } from "@/components/kit/variants/prompt-composer-aui-238";

type Sent = { text: string; context: ContextItem[] };

export default function Demo() {
  const [sent, setSent] = useState<Sent[]>([]);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[560px] flex-col gap-3">
        <style href="asta-aui238-demo" precedence="asta">{`@keyframes aui238d-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }`}</style>
        {sent.length === 0 ? (
          <div className="px-1">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Ask Astabyte AI</p>
            <p className="mt-0.5 text-[13px] text-mute">Attach the Pricing RFC and the board notes to see the 32k limit.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2" aria-label="Sent messages">
            {sent.slice(-2).map((m, i) => (
              <li key={i} className="max-w-[85%] self-end rounded-[14px] rounded-br-[5px] bg-ink px-4 py-2.5 text-[13.5px] leading-relaxed text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_6px_16px_-8px_color-mix(in_srgb,var(--color-ink)_40%,transparent)] animate-[aui238d-in_.3s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:animate-none">
                {m.text}
                <span className="mt-1 block text-[11.5px] text-paper/75">
                  With {m.context.length ? m.context.map((c) => c.label).join(", ") : "no context"}
                </span>
              </li>
            ))}
          </ul>
        )}
        <ContextPromptComposer onSend={(text, context) => setSent((s) => [...s, { text, context }])} />
      </div>
    </div>
  );
}
