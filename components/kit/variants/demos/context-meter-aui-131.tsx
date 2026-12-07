"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { ContextStrip } from "@/components/kit/variants/context-meter-aui-131";

export default function Demo() {
  const [used, setUsed] = useState(148_600);
  const [text, setText] = useState("");
  const [compacting, setCompacting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const send = () => {
    setUsed((u) => Math.min(200_000, u + 2_400 + text.length * 4 + 6_000));
    setText("");
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px]">
        <div className="mb-4 space-y-3">
          <p className="ml-auto w-fit max-w-[80%] text-pretty rounded-[14px] rounded-br-[5px] bg-paper-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Summarise the Q4 churn interviews and group them by reason.</p>
          <p className="max-w-[88%] text-pretty px-1 text-[13.5px] leading-relaxed text-ink-2">
            Done. 38 interviews, five reasons. Price came up most, then missing exports. Want a table you can paste into the board deck?
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (used < 200_000) send();
          }}
          className="rounded-[14px] bg-paper p-3.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] transition-[box-shadow] duration-150 has-[textarea:focus-visible]:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1.5px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_12%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]"
        >
          <label htmlFor="aui131-msg" className="sr-only">
            Message
          </label>
          <textarea
            id="aui131-msg"
            name="message"
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Yes, as a table with counts"
            className="w-full resize-none bg-transparent px-1 text-[16px] leading-relaxed text-ink outline-none placeholder:text-mute sm:text-[14px]"
          />
          <div className="mt-3 flex items-end gap-3">
            <ContextStrip
              className="flex-1"
              used={used}
              model="Astra 3"
              compacting={compacting}
              onCompact={() => {
                setCompacting(true);
                timer.current = setTimeout(() => {
                  setCompacting(false);
                  setUsed(41_200);
                }, 1100);
              }}
            />
            <Button type="submit" variant="accent" size="sm" disabled={used >= 200_000}>
              Send
            </Button>
          </div>
        </form>
        <p className="mt-3 text-balance text-center text-[12px] text-mute">Each send adds a reply. Compact once the strip warns.</p>
      </div>
    </div>
  );
}
