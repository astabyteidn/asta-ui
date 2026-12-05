"use client";

import { useState } from "react";
import { TrialCountdown } from "@/components/kit/variants/countdown-aui-125";

const DAY = 86_400_000;
const HOUR = 3_600_000;

const SCENES = [
  { id: "early", label: "9 days left", left: 9 * DAY + 4 * HOUR },
  { id: "last", label: "Last day", left: 2 * HOUR + 41 * 60_000 + 12_000 },
  { id: "ended", label: "Ended", left: -HOUR },
] as const;

const NAV = ["Home", "Projects", "Design system", "Analytics", "Settings"];

export default function Demo() {
  const [scene, setScene] = useState<(typeof SCENES)[number]["id"]>("early");
  const [hidden, setHidden] = useState(false);
  const [note, setNote] = useState("");
  // Each scene picks its end time when it is chosen, so the clock starts from a fixed amount.
  const [ends, setEnds] = useState<Record<string, number>>(() => ({ early: Date.now() + SCENES[0].left }));

  const pick = (id: (typeof SCENES)[number]["id"]) => {
    const s = SCENES.find((x) => x.id === id)!;
    setEnds((e) => ({ ...e, [id]: Date.now() + s.left }));
    setScene(id);
    setHidden(false);
    setNote("");
  };
  const end = ends[scene];

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div role="group" aria-label="Preview" className="inline-flex rounded-[8px] bg-paper-2 p-0.5">
        {SCENES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={scene === s.id}
            onClick={() => pick(s.id)}
            className="h-8 rounded-[6px] px-3 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]"
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* An app sidebar with the trial card pinned to its foot. */}
      <aside className="flex h-[440px] w-full max-w-[280px] flex-col rounded-[14px] bg-paper-2 p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <span aria-hidden className="grid h-6 w-6 place-items-center rounded-[6px] bg-ink text-[11px] font-semibold text-paper">
            A
          </span>
          <span className="text-[13.5px] font-medium text-ink">Astabyte Studio</span>
        </div>
        <nav aria-label="Workspace" className="mt-3 flex flex-col gap-0.5">
          {NAV.map((n, i) => (
            <a
              key={n}
              href="#"
              onClick={(e) => e.preventDefault()}
              aria-current={i === 1 ? "page" : undefined}
              className="rounded-[7px] px-2 py-1.5 text-[13px] text-ink-2 outline-none transition-colors hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50 aria-[current=page]:bg-paper aria-[current=page]:font-medium aria-[current=page]:text-ink"
            >
              {n}
            </a>
          ))}
        </nav>
        <div className="mt-auto">
          {hidden ? (
            <button type="button" onClick={() => setHidden(false)} className="w-full rounded-[8px] px-2 py-2 text-left text-[12.5px] text-mute outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
              Show trial reminder
            </button>
          ) : (
            <TrialCountdown
              key={`${scene}-${end}`}
              plan="Pro"
              endsAt={end}
              onUpgrade={() => setNote("Opening plans for Astabyte Studio.")}
              onDismiss={() => setHidden(true)}
            />
          )}
          <p className="mt-2 min-h-[18px] px-1 text-[12px] text-mute" aria-live="polite">
            {note}
          </p>
        </div>
      </aside>
    </div>
  );
}
