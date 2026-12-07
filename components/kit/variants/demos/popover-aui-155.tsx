"use client";

import { useRef, useState } from "react";
import { ConfirmPopover } from "@/components/kit/variants/popover-aui-155";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const FILES = [
  { id: "f1", name: "brand-guide-v3.pdf", ext: "PDF", size: "4,2 MB", by: "Nadia", when: "2 Des" },
  { id: "f2", name: "q4-invoices.csv", ext: "CSV", size: "88 KB", by: "Dimas Arya", when: "28 Nov" },
  { id: "f3", name: "homepage-hero.webp", ext: "WEBP", size: "612 KB", by: "Rani Putri", when: "21 Nov" },
];

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const TILE =
  "grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-[9.5px] font-semibold tracking-[0.04em] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

export default function Demo() {
  const [files, setFiles] = useState(FILES);
  const [note, setNote] = useState("Deleting a file fails once, to show the error.");
  const failed = useRef(false);

  return (
    <div className="flex min-h-[440px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[560px] ${CARD}`}>
        <div className="flex items-end justify-between gap-3 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Project files</p>
            <p className="mt-0.5 text-[13px] text-mute">
              Astabyte rebrand · <span className="tabular-nums">{files.length}</span> {files.length === 1 ? "file" : "files"}
            </p>
          </div>
          <div className="flex shrink-0 -space-x-1.5" aria-label="4 people on this project">
            {["NP", "DA", "RP"].map((n) => (
              <span key={n} aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink shadow-[0_0_0_2px_var(--color-paper)]">
                {n}
              </span>
            ))}
            <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[11px] font-medium text-paper shadow-[0_0_0_2px_var(--color-paper)]">
              +11
            </span>
          </div>
        </div>
        <ul className="px-2 sm:px-3">
          {files.map((f) => (
            <li key={f.id} className="flex min-h-[56px] items-center gap-3 rounded-[10px] px-3 py-2 transition-[background-color] duration-150 hover:bg-paper-2/70">
              <span aria-hidden className={TILE}>
                {f.ext}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{f.name}</p>
                <p className="truncate text-[12px] text-mute">
                  <span className="tabular-nums">{f.size}</span> · {f.by} · <span className="tabular-nums">{f.when}</span>
                </p>
              </div>
              <ConfirmPopover
                trigger="Delete"
                title={`Delete ${f.name}?`}
                description="It moves to Trash for 30 days, then it's gone."
                confirmLabel="Delete file"
                onConfirm={async () => {
                  await wait(800);
                  if (!failed.current) {
                    failed.current = true;
                    throw new Error("The file is open in another tab. Close it and try again.");
                  }
                  setFiles((fs) => fs.filter((x) => x.id !== f.id));
                  setNote(`Moved ${f.name} to Trash.`);
                }}
              />
            </li>
          ))}
          {!files.length && <li className="px-3 py-8 text-center text-[13px] text-mute">No files left in this project.</li>}
        </ul>
        <div className="mx-5 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:mx-6">
          <div className="min-w-0">
            <p className="text-[13.5px] font-medium tracking-[-0.005em] text-ink">Delete project</p>
            <p className="text-pretty text-[12.5px] text-mute">Removes every file, comment and share link.</p>
          </div>
          <ConfirmPopover
            side="top"
            trigger="Delete project"
            title="Delete Astabyte rebrand?"
            description="This can't be undone. 14 people lose access right away."
            confirmText="astabyte-rebrand"
            confirmLabel="Delete project"
            onConfirm={async () => {
              await wait(1000);
              setNote("Project deleted. (In this demo it stays put.)");
            }}
          />
        </div>
        <p className="min-h-[44px] px-5 py-3 text-[12px] text-mute sm:px-6" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
