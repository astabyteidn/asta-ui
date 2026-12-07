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

const NAV: [string, string][] = [
  ["Home", "M2.5 7.5 8 3l5.5 4.5V13a.5.5 0 0 1-.5.5H10v-4H6v4H3a.5.5 0 0 1-.5-.5Z"],
  ["Projects", "M2.5 4.5a1 1 0 0 1 1-1h3l1.5 1.5h4.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1Z"],
  ["Design system", "M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM11 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"],
  ["Analytics", "M3 13V8M6.5 13V4M10 13v-3M13.5 13V6"],
  ["Settings", "M8 5.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"],
];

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
      <div role="group" aria-label="Preview" className="inline-flex gap-0.5 rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {SCENES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={scene === s.id}
            onClick={() => pick(s.id)}
            className="h-7 rounded-[6px] px-3 text-[12.5px] font-medium tracking-[-0.01em] text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* An app sidebar with the trial card pinned to its foot. */}
      <aside className="flex h-[440px] w-full max-w-[280px] flex-col rounded-[14px] bg-paper-2 p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-[8px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-[11px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
            A
          </span>
          <span className="min-w-0">
            <span className="block text-[13.5px] font-medium tracking-[-0.01em] text-ink">Astabyte Studio</span>
            <span className="block text-[11.5px] text-mute">3 members</span>
          </span>
        </div>
        <nav aria-label="Workspace" className="mt-3 flex flex-col gap-0.5">
          {NAV.map(([n, d], i) => (
            <a
              key={n}
              href="#"
              onClick={(e) => e.preventDefault()}
              aria-current={i === 1 ? "page" : undefined}
              className="flex h-9 items-center gap-2.5 rounded-[8px] px-2 text-[13px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper/60 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-[current=page]:bg-paper aria-[current=page]:font-medium aria-[current=page]:text-ink aria-[current=page]:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={d} />
              </svg>
              {n}
            </a>
          ))}
        </nav>
        <div className="mt-auto">
          {hidden ? (
            <button type="button" onClick={() => setHidden(false)} className="h-9 w-full rounded-[8px] px-2 text-left text-[12.5px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper/60 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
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
