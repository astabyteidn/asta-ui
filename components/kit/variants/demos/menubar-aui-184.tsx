"use client";

import { useState } from "react";
import { BulkActionMenubar, type BulkLabel } from "@/components/kit/variants/menubar-aui-184";

type Row = { id: string; name: string; size: string; folder: string; labels: string[] };

const START: Row[] = [
  { id: "a", name: "Brand guide v3.pdf", size: "4.2 MB", folder: "inbox", labels: ["review"] },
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
      <div className="relative flex min-h-[400px] w-full max-w-[560px] flex-col rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <input type="checkbox" aria-label="Select all files" checked={all} onChange={() => setSel(all ? [] : inbox.map((f) => f.id))} className="h-4 w-4 accent-[var(--color-brand)]" />
          <p className="text-[14px] font-medium text-ink">Inbox</p>
          <span className="text-[12.5px] text-mute">{inbox.length} files</span>
        </div>
        <ul className="flex-1 pb-20">
          {inbox.map((f) => (
            <li key={f.id}>
              <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-[background-color] duration-150 hover:bg-paper-2 has-[:checked]:bg-paper-2">
                <input type="checkbox" checked={sel.includes(f.id)} onChange={() => toggle(f.id)} className="h-4 w-4 accent-[var(--color-brand)]" />
                <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink">{f.name}</span>
                {f.labels.map((l) => (
                  <span key={l} className="hidden rounded-[5px] px-1.5 py-px text-[11px] text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)] sm:inline">
                    {LABEL_NAMES[l]}
                  </span>
                ))}
                <span className="w-16 shrink-0 text-right text-[12px] tabular-nums text-mute">{f.size}</span>
              </label>
            </li>
          ))}
          {inbox.length === 0 && (
            <li className="px-4 py-12 text-center text-[13px] text-mute">
              Inbox is empty.{" "}
              <button type="button" onClick={() => (setFiles(START), setNote(""))} className="rounded-[4px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
                Bring the files back
              </button>
            </li>
          )}
        </ul>
        <p className="absolute inset-x-0 bottom-[68px] text-center text-[12px] text-mute" aria-live="polite">
          {note}
        </p>
        {picked.length > 0 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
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
