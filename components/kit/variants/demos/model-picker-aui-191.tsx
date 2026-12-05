"use client";

import { useState } from "react";
import { ModelModeSwitch, type ModelMode } from "@/components/kit/variants/model-picker-aui-191";

const i = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const MODES: ModelMode[] = [
  { id: "fast", label: "Fast", model: "Astra 3 Mini", credits: 1, hint: "Quick edits and short answers", icon: i("M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z") },
  { id: "balanced", label: "Balanced", model: "Astra 3", credits: 4, hint: "Most writing and analysis", icon: i("M2.5 8h11M8 2.5v11") },
  { id: "deep", label: "Deep", model: "Astra 3 Pro", credits: 12, hint: "Long documents and hard reasoning", icon: i("M8 1.5a4.5 4.5 0 0 0-2.5 8.2V12h5V9.7A4.5 4.5 0 0 0 8 1.5ZM6 14.5h4"), disabled: false },
];

export default function Demo() {
  const [mode, setMode] = useState("balanced");
  const [team, setTeam] = useState(true);
  const modes = MODES.map((m) => (m.id === "deep" && !team ? { ...m, disabled: true, disabledReason: "Team plan" } : m));
  const current = modes.find((m) => m.id === mode && !m.disabled) ?? modes[1];
  const credits = 86;

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px]">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="rounded-[14px] bg-paper p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-4"
        >
          <label htmlFor="aui191-prompt" className="mb-1.5 block px-1 text-[12.5px] font-medium text-ink">
            Ask Astabyte AI
          </label>
          <textarea
            id="aui191-prompt"
            name="prompt"
            rows={3}
            defaultValue="Rewrite the onboarding email so it fits on a phone screen and keeps the discount code."
            className="w-full resize-none rounded-[8px] bg-transparent px-1 text-[16px] leading-relaxed text-ink outline-none sm:text-[14px]"
          />
          <div className="mt-3 border-t border-line pt-3">
            <ModelModeSwitch modes={modes} value={current.id} onChange={setMode} size="sm" label="Model mode" />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[12px] tabular-nums text-mute">{credits} credits left</span>
              <button
                type="submit"
                className="h-9 rounded-[8px] bg-brand px-4 text-[13.5px] font-medium text-on-brand outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                Generate · {current.credits}
              </button>
            </div>
          </div>
        </form>
        <label className="mt-3 flex items-center justify-center gap-2 text-[12.5px] text-mute">
          <input type="checkbox" checked={team} onChange={(e) => setTeam(e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
          On the Team plan (turn off to lock Deep)
        </label>
      </div>
    </div>
  );
}
