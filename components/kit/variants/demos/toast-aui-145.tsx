"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { UndoSnackbar } from "@/components/kit/variants/toast-aui-145";

interface Draft {
  id: string;
  title: string;
  edited: string;
  by: string;
  words: number;
}

const DRAFTS: Draft[] = [
  { id: "d1", title: "Yearly plans: launch email", edited: "4 min ago", by: "Rani Putri", words: 412 },
  { id: "d2", title: "Design system changelog, v0.10", edited: "Yesterday", by: "Dimas Arya", words: 1280 },
  { id: "d3", title: "Onboarding checklist copy", edited: "2 days ago", by: "Sekar Ayu", words: 236 },
  { id: "d4", title: "Invoice reminder template", edited: "Last week", by: "Bayu Pratama", words: 158 },
];

export default function Demo() {
  const [list, setList] = useState(DRAFTS);
  // What the last action removed, with each item's old position, so Undo can put it back.
  const [last, setLast] = useState<{ n: number; items: { d: Draft; at: number }[]; verb: string } | null>(null);
  const [seq, setSeq] = useState(0);

  const remove = (ids: string[], verb: string) => {
    const items = list.map((d, at) => ({ d, at })).filter((x) => ids.includes(x.d.id));
    if (!items.length) return;
    setList((l) => l.filter((d) => !ids.includes(d.id)));
    setLast({ n: items.length, items, verb });
    setSeq((s) => s + 1);
  };
  const undo = () => {
    if (!last) return;
    setList((l) => {
      const next = [...l];
      for (const x of last.items) next.splice(Math.min(x.at, next.length), 0, x.d);
      return next;
    });
    setLast(null);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="relative w-full max-w-[520px] overflow-hidden rounded-[14px] bg-paper pb-20 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-6">
          <div>
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Drafts</h3>
            <p className="mt-0.5 text-[13px] tabular-nums text-mute">{list.length} in Astabyte Marketing</p>
          </div>
          <div className="flex gap-1.5">
            <Button variant="outline" size="sm" disabled={!list.length} onClick={() => remove(list.map((d) => d.id), "archived")}>
              Archive all
            </Button>
            {!list.length && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setList(DRAFTS);
                  setLast(null);
                }}
              >
                Reset drafts
              </Button>
            )}
          </div>
        </div>
        <ul className="px-2 sm:px-3">
          {list.map((d) => (
            <li key={d.id} className="group flex min-h-[56px] items-center gap-3 rounded-[10px] px-3 py-2.5 transition-[background-color] duration-150 hover:bg-paper-2/70">
              <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 2h5.5L12 4.5V14H4zM9.5 2v2.5H12M6 8h4M6 10.5h4" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{d.title}</p>
                <p className="truncate text-[12px] tabular-nums text-mute">
                  {d.by} · {d.edited} · {d.words.toLocaleString("id-ID")} words
                </p>
              </div>
              <button
                type="button"
                aria-label={`Delete ${d.title}`}
                onClick={() => remove([d.id], "deleted")}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 6.5h16" />
                  <path d="M9.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v1.5" />
                  <path d="m6 6.5.9 12.6a2 2 0 0 0 2 1.9h6.2a2 2 0 0 0 2-1.9L18 6.5" />
                  <path d="M10 10.5v6" />
                  <path d="M14 10.5v6" />
                </svg>
              </button>
            </li>
          ))}
          {!list.length && <li className="mx-1 my-2 rounded-[10px] bg-paper-2 px-4 py-10 text-center text-pretty text-[13px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">No drafts. Archived drafts stay in Archive for 30 days.</li>}
        </ul>
        <UndoSnackbar
          contained
          open={!!last}
          id={seq}
          message={last ? (last.n === 1 ? `“${last.items[0].d.title}” ${last.verb}` : `${last.n} drafts ${last.verb}`) : ""}
          onUndo={undo}
          onClose={() => setLast(null)}
        />
      </div>
    </div>
  );
}
