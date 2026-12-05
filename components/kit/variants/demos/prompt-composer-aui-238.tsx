"use client";

import { useState } from "react";
import { ContextPromptComposer, type ContextItem } from "@/components/kit/variants/prompt-composer-aui-238";

type Sent = { text: string; context: ContextItem[] };

export default function Demo() {
  const [sent, setSent] = useState<Sent[]>([]);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[560px] flex-col gap-3">
        {sent.length === 0 ? (
          <div className="px-1">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Ask Astabyte AI</p>
            <p className="mt-0.5 text-[13px] text-mute">Attach the Pricing RFC and the board notes together to see the limit kick in.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2" aria-label="Sent messages">
            {sent.slice(-2).map((m, i) => (
              <li key={i} className="self-end rounded-[12px] rounded-br-[4px] bg-ink px-3.5 py-2.5 text-[13.5px] text-paper">
                {m.text}
                <span className="mt-1 block text-[11.5px] text-paper/70">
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
