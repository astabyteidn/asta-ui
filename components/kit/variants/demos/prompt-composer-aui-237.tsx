"use client";

import { useEffect, useRef, useState } from "react";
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
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper px-5 py-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:px-7">
        <p className="text-[12px] text-mute">Changelog draft · Astabyte 4.2</p>
        <h3 className="mt-2 text-[19px] font-normal tracking-[-0.02em] text-ink">Usage-based billing</h3>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">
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
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-medium text-brand outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Edit with AI
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
