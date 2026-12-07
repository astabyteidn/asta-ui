"use client";

import { useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";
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
      <div className="flex h-[360px] w-full max-w-[640px] flex-col overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex h-9 shrink-0 items-center gap-3 bg-paper-2 px-3.5 text-[12px] text-mute">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)]" />
          </span>
          <span className="truncate">astabyte / billing-service</span>
          <span className="ml-auto hidden font-mono sm:inline">main</span>
        </div>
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
                  className="min-h-0 flex-1 resize-none bg-paper px-5 py-4 font-mono text-[16px] leading-relaxed text-ink-2 outline-none sm:text-[12.5px]"
                />
                <div className="flex items-center justify-between border-t border-line px-3.5 py-1.5 text-[12px] text-mute">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className={t.dirty ? "h-1.5 w-1.5 rounded-full bg-ink-2" : "h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]"} />
                    {t.dirty ? "Unsaved changes" : "Saved"}
                  </span>
                  <Button variant="ghost" size="xs" disabled={!t.dirty} onClick={() => save(t.id)} kbd="⌘S">
                    Save file
                  </Button>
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
