"use client";

import { useState } from "react";
import { TeamSeats } from "@/components/kit/variants/team-members-aui-221";

const TEAM = [
  { name: "Nadia Halim", role: "Owner" },
  { name: "Rani Putri", role: "Admin" },
  { name: "Dimas Arya" },
  { name: "Bayu Pratama" },
  { name: "Sekar Ayu" },
  { name: "Galih Saputra" },
];

const VIEWS = [
  { id: "room", label: "Seats free", seats: 10, pending: 1 },
  { id: "full", label: "All seats used", seats: 8, pending: 2 },
] as const;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>(VIEWS[0]);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div role="group" aria-label="Preview" className="flex gap-0.5 rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view.id === v.id}
            onClick={() => {
              setView(v);
              setNote("");
            }}
            className="h-7 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-200 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
          >
            {v.label}
          </button>
        ))}
      </div>
      <TeamSeats
        key={view.id}
        members={TEAM}
        seats={view.seats}
        pending={view.pending}
        onSeatsChange={async (n) => {
          await wait(900);
          setNote(`Billing updated: ${n} seats from today.`);
        }}
        onResetLink={async () => {
          await wait(700);
          return `https://astabyte.com/join/${["p3Lx-81qd", "Wm2c-07rf", "tB9k-44na"][Math.floor(Math.random() * 3)]}`;
        }}
      />
      <p className="min-h-[18px] text-[12.5px] tabular-nums text-ink-2" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
