"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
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
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[540px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-[1_1_220px]">
            <p className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Rank Q1 for Astabyte</p>
            <p className="mt-1 text-pretty text-[13px] text-mute">The top three go to the planning call on Monday.</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button variant="ghost" size="sm" disabled={!dirty || state === "saving"} onClick={() => setItems(saved)}>
              Undo
            </Button>
            <Button
              variant="solid"
              size="sm"
              disabled={!dirty}
              loading={state === "saving"}
              onClick={() => {
                setState("saving");
                t.current = setTimeout(() => {
                  setSaved(items);
                  setState("saved");
                }, 900);
              }}
            >
              Save ranking
            </Button>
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
              <p className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{it.title}</p>
              <p className="mt-0.5 truncate text-[12px] text-mute">
                {it.team} · {WORD[it.effort]} effort
              </p>
            </div>
          )}
        />
        <p className="mt-4 min-h-5 text-[12px] text-mute" aria-live="polite">
          {state === "saved" && !dirty ? "Ranking saved. Nadia and Dimas can see it now." : dirty ? "Unsaved changes" : "Use the arrows, or Alt + ↑ ↓ inside a row."}
        </p>
      </div>
    </div>
  );
}
