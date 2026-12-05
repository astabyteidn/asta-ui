"use client";

import { useState } from "react";
import { UndoSnackbar } from "@/components/kit/variants/toast-aui-145";

interface Draft {
  id: string;
  title: string;
  edited: string;
}

const DRAFTS: Draft[] = [
  { id: "d1", title: "Yearly plans: launch email", edited: "Edited 4 min ago" },
  { id: "d2", title: "Design system changelog, v0.10", edited: "Edited yesterday" },
  { id: "d3", title: "Onboarding checklist copy", edited: "Edited 2 days ago" },
  { id: "d4", title: "Invoice reminder template", edited: "Edited last week" },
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
      <div className="relative w-full max-w-[520px] overflow-hidden rounded-[14px] bg-paper pb-20 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div>
            <h3 className="text-[14.5px] font-medium tracking-[-0.01em] text-ink">Drafts</h3>
            <p className="text-[12.5px] tabular-nums text-mute">{list.length} in Astabyte Marketing</p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={!list.length}
              onClick={() => remove(list.map((d) => d.id), "archived")}
              className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-colors hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45"
            >
              Archive all
            </button>
            {!list.length && (
              <button
                type="button"
                onClick={() => {
                  setList(DRAFTS);
                  setLast(null);
                }}
                className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none transition-colors hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                Reset drafts
              </button>
            )}
          </div>
        </div>
        <ul>
          {list.map((d) => (
            <li key={d.id} className="group flex items-center gap-3 border-b border-line px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium text-ink">{d.title}</p>
                <p className="text-[12px] text-mute">{d.edited}</p>
              </div>
              <button
                type="button"
                aria-label={`Delete ${d.title}`}
                onClick={() => remove([d.id], "deleted")}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] text-mute outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" />
                </svg>
              </button>
            </li>
          ))}
          {!list.length && <li className="px-4 py-10 text-center text-[13px] text-mute">No drafts. Archived drafts stay in Archive for 30 days.</li>}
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
