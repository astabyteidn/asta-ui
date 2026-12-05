"use client";

import { useState, type KeyboardEvent } from "react";
import { FileTabs, type FileTab } from "@/components/kit/variants/tabs-aui-138";

type File = FileTab & { code: string; saved: string };

const ts = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 1.5h5.5l3 3v10h-8.5zM9.5 1.5v3h3" />
  </svg>
);

const START: File[] = [
  { id: "billing", title: "billing.ts", code: "export const plans = [\"starter\", \"growth\", \"scale\"];\n\nexport function seatPrice(plan: string) {\n  return plan === \"growth\" ? 312_000 : 156_000;\n}\n" },
  { id: "invoice", title: "invoice.tsx", code: "export function Invoice({ id }: { id: string }) {\n  return <h1>Invoice {id}</h1>;\n}\n" },
  { id: "readme", title: "README.md", code: "# Astabyte billing\n\nRun `bun dev` and open the dashboard.\n" },
].map((f) => ({ ...f, icon: ts, saved: f.code }));

export default function Demo() {
  const [files, setFiles] = useState<File[]>(() => START.map((f) => (f.id === "invoice" ? { ...f, code: f.code + "// TODO: totals\n" } : f)));
  const [active, setActive] = useState("billing");
  const [n, setN] = useState(1);

  const tabs = files.map((f) => ({ ...f, dirty: f.code !== f.saved }));
  const update = (id: string, code: string) => setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, code } : f)));
  const save = (id: string) => setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, saved: f.code } : f)));

  const onEditorKey = (id: string) => (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      save(id);
    }
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex h-[340px] w-full max-w-[640px] flex-col overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <FileTabs
          className="min-h-0 flex-1"
          tabs={tabs}
          activeId={active}
          onSelect={setActive}
          onClose={(id) => setFiles((fs) => fs.filter((f) => f.id !== id))}
          onAdd={() => {
            const id = `untitled-${n}`;
            setFiles((fs) => [...fs, { id, title: `${id}.ts`, icon: ts, code: "", saved: "" }]);
            setActive(id);
            setN(n + 1);
          }}
          renderPanel={(t) => {
            const f = files.find((x) => x.id === t.id)!;
            return (
              <div className="flex h-full flex-col">
                <label htmlFor={`aui138-${t.id}`} className="sr-only">
                  Edit {t.title}
                </label>
                <textarea
                  id={`aui138-${t.id}`}
                  value={f.code}
                  onChange={(e) => update(t.id, e.target.value)}
                  onKeyDown={onEditorKey(t.id)}
                  spellCheck={false}
                  placeholder="Start typing…"
                  className="min-h-0 flex-1 resize-none bg-paper px-4 py-3 font-mono text-[16px] leading-relaxed text-ink-2 outline-none sm:text-[12.5px]"
                />
                <div className="flex items-center justify-between border-t border-line px-3 py-1.5 text-[12px] text-mute">
                  <span>{t.dirty ? "Unsaved changes" : "Saved"}</span>
                  <button
                    type="button"
                    disabled={!t.dirty}
                    onClick={() => save(t.id)}
                    className="h-7 rounded-[6px] px-2.5 font-medium text-ink outline-none hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:text-mute"
                  >
                    Save file <span className="text-mute">⌘S</span>
                  </button>
                </div>
              </div>
            );
          }}
          empty={
            <>
              <p className="text-[14px] font-medium text-ink">No files open</p>
              <p className="text-[13px] text-mute">Press + to start a new file.</p>
            </>
          }
        />
      </div>
    </div>
  );
}
