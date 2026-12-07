"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { BulkActionMenubar, type BulkLabel } from "@/components/kit/variants/menubar-aui-184";

type Row = { id: string; name: string; size: string; folder: string; labels: string[] };

const START: Row[] = [
  { id: "a", name: "Brand guide v3.pdf", size: "4,2 MB", folder: "inbox", labels: ["review"] },
  { id: "b", name: "Kopi Senja homepage.fig", size: "18 MB", folder: "inbox", labels: [] },
  { id: "c", name: "Invoice 1042.pdf", size: "180 KB", folder: "inbox", labels: ["final"] },
  { id: "d", name: "Launch email draft.docx", size: "92 KB", folder: "inbox", labels: ["review"] },
  { id: "e", name: "Product shots.zip", size: "240 MB", folder: "inbox", labels: [] },
];
const FOLDERS = [
  { id: "inbox", label: "Inbox" },
  { id: "clients", label: "Clients" },
  { id: "archive", label: "Archive" },
];
const LABEL_NAMES: Record<string, string> = { review: "Needs review", final: "Final" };

export default function Demo() {
  const [files, setFiles] = useState(START);
  const [sel, setSel] = useState<string[]>(["a", "b", "d"]);
  const [note, setNote] = useState("");
  const inbox = files.filter((f) => f.folder === "inbox");
  const picked = inbox.filter((f) => sel.includes(f.id));

  const labels: BulkLabel[] = Object.entries(LABEL_NAMES).map(([id, label]) => {
    const n = picked.filter((f) => f.labels.includes(id)).length;
    return { id, label, state: n === 0 ? "none" : n === picked.length ? "all" : "some" };
  });

  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const all = inbox.length > 0 && picked.length === inbox.length;

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-5 sm:p-8">
      <div className="relative flex min-h-[420px] w-full max-w-[560px] flex-col rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-center gap-3 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
          <input type="checkbox" aria-label="Select all files" checked={all} onChange={() => setSel(all ? [] : inbox.map((f) => f.id))} className="h-4 w-4 rounded-[4px] accent-[var(--color-brand)]" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Inbox</p>
            <p className="text-[13px] text-mute">
              <span className="tabular-nums">{inbox.length}</span> files · Astabyte Studio
            </p>
          </div>
        </div>
        <ul className="flex-1 px-2 pb-24 sm:px-3">
          {inbox.map((f) => (
            <li key={f.id}>
              <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-[10px] px-3 transition-[background-color] duration-150 hover:bg-paper-2/70 has-[:checked]:bg-[color-mix(in_srgb,var(--color-brand)_6%,transparent)]">
                <input type="checkbox" checked={sel.includes(f.id)} onChange={() => toggle(f.id)} className="h-4 w-4 shrink-0 accent-[var(--color-brand)]" />
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 font-mono text-[9.5px] font-medium uppercase text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                  {f.name.split(".").pop()}
                </span>
                <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-ink">{f.name}</span>
                {f.labels.map((l) => (
                  <span key={l} className={l === "final" ? "hidden rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand sm:inline" : "hidden rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:inline"}>
                    {LABEL_NAMES[l]}
                  </span>
                ))}
                <span className="w-16 shrink-0 whitespace-nowrap text-right text-[12px] tabular-nums text-mute">{f.size}</span>
              </label>
            </li>
          ))}
          {inbox.length === 0 && (
            <li className="flex flex-col items-center px-4 py-12 text-center">
              <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M2.5 9.5 4 3.5h8l1.5 6M2.5 9.5v3h11v-3M2.5 9.5h3.5l.5 1.5h3l.5-1.5h3.5" />
                </svg>
              </span>
              <p className="mt-3 text-[13.5px] font-medium text-ink">Inbox is empty</p>
              <p className="mt-1 text-[13px] text-mute">Everything has been filed.</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => (setFiles(START), setNote(""))}>
                Restore files
              </Button>
            </li>
          )}
        </ul>
        <p className="absolute inset-x-0 bottom-[72px] px-4 text-center text-[12px] text-mute" aria-live="polite">
          {note}
        </p>
        {picked.length > 0 && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center px-3">
            <BulkActionMenubar
              count={picked.length}
              folders={FOLDERS}
              labels={labels}
              onClear={() => setSel([])}
              onMove={(to) => {
                setFiles((fs) => fs.map((f) => (sel.includes(f.id) ? { ...f, folder: to } : f)));
                setNote(`Moved ${picked.length} to ${FOLDERS.find((x) => x.id === to)?.label}.`);
                setSel([]);
              }}
              onLabel={(id, on) => {
                setFiles((fs) => fs.map((f) => (sel.includes(f.id) ? { ...f, labels: on ? [...new Set([...f.labels, id])] : f.labels.filter((x) => x !== id) } : f)));
                setNote(`${on ? "Added" : "Removed"} “${LABEL_NAMES[id]}”.`);
              }}
              onAction={(id) => {
                if (id === "delete") {
                  setFiles((fs) => fs.filter((f) => !sel.includes(f.id)));
                  setNote(`Deleted ${picked.length} files.`);
                  setSel([]);
                } else setNote(id === "export" ? `Exported ${picked.length} rows as CSV.` : `Duplicated ${picked.length} files.`);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
