"use client";

import { useEffect, useRef, useState } from "react";
import { RankedList } from "@/components/kit/variants/sortable-list-aui-187";

interface Idea {
  id: string;
  title: string;
  team: string;
  effort: "S" | "M" | "L";
}

const START: Idea[] = [
  { id: "sso", title: "Single sign-on for teams", team: "Platform", effort: "L" },
  { id: "csv", title: "Export reports as CSV", team: "Insights", effort: "S" },
  { id: "qris", title: "Pay invoices with QRIS", team: "Billing", effort: "M" },
  { id: "offline", title: "Offline mode on mobile", team: "Apps", effort: "L" },
  { id: "hooks", title: "Webhooks for new orders", team: "Platform", effort: "M" },
  { id: "dark", title: "Dark mode for the editor", team: "Design", effort: "S" },
];

const WORD = { S: "Small", M: "Medium", L: "Large" };

export default function Demo() {
  const [items, setItems] = useState(START);
  const [saved, setSaved] = useState(START);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);

  const dirty = items.some((it, i) => it.id !== saved[i].id);

  return (
    <div className="flex min-h-[560px] w-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper-2 p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Rank Q1 for Astabyte</p>
            <p className="mt-0.5 text-[12.5px] text-mute">The top three go to the planning call on Monday.</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!dirty || state === "saving"}
              onClick={() => setItems(saved)}
              className="h-8 rounded-md px-2.5 text-[12.5px] text-ink-2 outline-none transition-[background-color,opacity] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
            >
              Undo changes
            </button>
            <button
              type="button"
              disabled={!dirty || state === "saving"}
              aria-busy={state === "saving"}
              onClick={() => {
                setState("saving");
                t.current = setTimeout(() => {
                  setSaved(items);
                  setState("saved");
                }, 900);
              }}
              className="inline-flex h-8 items-center rounded-md bg-ink px-3 text-[13px] font-medium text-paper outline-none transition-[background-color,transform,opacity] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
            >
              {state === "saving" ? "Saving…" : "Save ranking"}
            </button>
          </div>
        </div>
        <RankedList
          label="Q1 ranking"
          items={items}
          onReorder={(next) => {
            setItems(next);
            setState("idle");
          }}
          getLabel={(it) => it.title}
          cutoff={3}
          cutoffLabel="Top three go to planning"
          disabled={state === "saving"}
          renderItem={(it) => (
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-medium text-ink">{it.title}</p>
              <p className="mt-0.5 truncate text-[12px] text-mute">
                {it.team} · {WORD[it.effort]} effort
              </p>
            </div>
          )}
        />
        <p className="mt-3 min-h-5 px-1 text-[12.5px] text-mute" aria-live="polite">
          {state === "saved" && !dirty ? "Ranking saved. Nadia and Dimas can see it now." : dirty ? "Unsaved changes" : "Use the arrows, or Alt + ↑ ↓ inside a row."}
        </p>
      </div>
    </div>
  );
}
