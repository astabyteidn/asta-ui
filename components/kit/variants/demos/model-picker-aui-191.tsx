"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { ModelModeSwitch, type ModelMode } from "@/components/kit/variants/model-picker-aui-191";

const i = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const MODES: ModelMode[] = [
  { id: "fast", label: "Fast", model: "Astra 3 Mini", credits: 1, hint: "Quick edits and short answers", icon: i("M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z") },
  { id: "balanced", label: "Balanced", model: "Astra 3", credits: 4, hint: "Most writing and analysis", icon: i("M8 2v12M3 5h10M4.5 5 2.5 9.5a2 2 0 0 0 4 0zM11.5 5l-2 4.5a2 2 0 0 0 4 0z") },
  { id: "deep", label: "Deep", model: "Astra 3 Pro", credits: 12, hint: "Long documents and hard reasoning", icon: i("M8 1.5a4.5 4.5 0 0 0-2.5 8.2V12h5V9.7A4.5 4.5 0 0 0 8 1.5ZM6 14.5h4") },
];

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

export default function Demo() {
  const [mode, setMode] = useState("balanced");
  const [team, setTeam] = useState(true);
  const [sent, setSent] = useState(false);
  const modes = MODES.map((m) => (m.id === "deep" && !team ? { ...m, disabled: true, disabledReason: "Team plan" } : m));
  const current = modes.find((m) => m.id === mode && !m.disabled) ?? modes[1];
  const left = 86;

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className={`${CARD} p-4 sm:p-5`}
        >
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="aui191-prompt" className="text-[15px] font-medium tracking-[-0.015em] text-ink">
              Ask Astabyte AI
            </label>
            <span className="whitespace-nowrap text-[12px] tabular-nums text-mute">{left - (sent ? current.credits : 0)} credits left</span>
          </div>
          <textarea
            id="aui191-prompt"
            name="prompt"
            rows={3}
            onChange={() => setSent(false)}
            defaultValue="Rewrite the onboarding email for Toko Rani so it fits on a phone screen and keeps the code RAMADAN15."
            className="mt-3 w-full resize-none rounded-[10px] bg-paper-2 px-3.5 py-3 text-[16px] leading-relaxed text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow] duration-150 focus-visible:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_55%,transparent),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)] sm:text-[14px]"
          />
          <div className="mt-4">
            <ModelModeSwitch modes={modes} value={current.id} onChange={setMode} size="sm" label="Model mode" />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-[12px] text-mute" role="status">
              {sent ? "Draft is on its way." : "Billed to Astabyte Studio"}
            </p>
            <Button type="submit" variant="accent" size="sm">
              Generate draft <span className="tabular-nums opacity-80">· {current.credits}</span>
            </Button>
          </div>
        </form>
        <label className="mt-4 flex items-center justify-center gap-2 text-[12.5px] text-mute">
          <input type="checkbox" checked={team} onChange={(e) => setTeam(e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
          On the Team plan (turn off to lock Deep)
        </label>
      </div>
    </div>
  );
}
