"use client";

import { useRef, useState } from "react";
import { ConfirmPopover } from "@/components/kit/variants/popover-aui-155";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const FILES = [
  { id: "f1", name: "brand-guide-v3.pdf", size: "4,2 MB", by: "Nadia" },
  { id: "f2", name: "q4-invoices.csv", size: "88 KB", by: "Dimas Arya" },
  { id: "f3", name: "homepage-hero.webp", size: "612 KB", by: "Rani Putri" },
];

export default function Demo() {
  const [files, setFiles] = useState(FILES);
  const [note, setNote] = useState("Deleting a file fails once, to show the error.");
  const failed = useRef(false);

  return (
    <div className="flex min-h-[440px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)]">
        <div className="border-b border-line px-5 py-4">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Project files</p>
          <p className="mt-0.5 text-[13px] text-mute">Astabyte rebrand · {files.length} files</p>
        </div>
        <ul className="divide-y divide-line">
          {files.map((f) => (
            <li key={f.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium text-ink">{f.name}</p>
                <p className="text-[12px] text-mute">
                  {f.size} · added by {f.by}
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
          {!files.length && <li className="px-5 py-8 text-center text-[13px] text-mute">No files left in this project.</li>}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper-2/60 px-5 py-4">
          <div>
            <p className="text-[13.5px] font-medium text-ink">Delete project</p>
            <p className="text-[12.5px] text-mute">Removes every file, comment and share link.</p>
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
        <p className="min-h-[40px] px-5 py-2.5 text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
