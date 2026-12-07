"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { InlinePromptBar, type InlinePromptStatus } from "@/components/kit/variants/prompt-composer-aui-237";

const ORIGINAL = "We are very excited to let you know that starting from next month, all of the workspaces will be able to start paying based on how much they actually use the product instead of per seat.";

const REWRITES: [RegExp, string][] = [
  [/short/i, "From next month, every workspace can pay for what it uses instead of per seat."],
  [/friend/i, "Good news: from next month, you only pay for what your workspace actually uses. No more counting seats."],
  [/bahasa|indonesia|translate/i, "Mulai bulan depan, setiap workspace bisa membayar sesuai pemakaian, bukan per kursi."],
  [/grammar|spell/i, "We’re excited to share that, starting next month, every workspace can pay based on actual usage instead of per seat."],
];

export default function Demo() {
  const [text, setText] = useState(ORIGINAL);
  const [status, setStatus] = useState<InlinePromptStatus>("idle");
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (prompt: string) => {
    setStatus("running");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const hit = REWRITES.find(([re]) => re.test(prompt));
      const base = draft || text;
      setDraft(hit ? hit[1] : base.replace(/very |actually /g, "").replace("all of the workspaces", "all workspaces"));
      setStatus("review");
    }, 1400);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12px] text-mute">Changelog · Astabyte 4.2</p>
          <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Draft · Rani Putri</span>
        </div>
        <h3 className="mt-3 text-balance text-[20px] font-normal tracking-[-0.025em] text-ink">Usage-based billing</h3>
        <p className="mt-3 text-pretty text-[14.5px] leading-relaxed text-ink-2">
          {status === "review" ? (
            <>
              <del className="text-mute decoration-[color-mix(in_srgb,var(--color-ink)_45%,transparent)]">{text}</del>{" "}
              <ins className="rounded-[3px] bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] px-0.5 text-ink no-underline">{draft}</ins>
            </>
          ) : (
            <mark className={open ? "rounded-[3px] bg-[color-mix(in_srgb,var(--color-brand)_16%,transparent)] px-0.5 text-ink" : "bg-transparent text-ink-2"}>{text}</mark>
          )}
        </p>
        <div className="mt-4 min-h-[88px]">
          {open ? (
            <InlinePromptBar
              status={status}
              target="this paragraph"
              onSubmit={run}
              onStop={() => {
                clearTimeout(timer.current);
                setStatus(draft ? "review" : "idle");
              }}
              onCancel={() => setOpen(false)}
              onAccept={() => {
                setText(draft);
                setDraft("");
                setStatus("idle");
              }}
              onDiscard={() => {
                setDraft("");
                setStatus("idle");
              }}
            />
          ) : (
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
              Edit with AI
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
