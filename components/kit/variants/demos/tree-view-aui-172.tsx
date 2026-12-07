"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { FolderPickerTree } from "@/components/kit/variants/tree-view-aui-172";

const NAMES: Record<string, string> = {
  team: "Team",
  design: "Design",
  brand: "Brand",
  ui: "Product UI",
  finance: "Finance",
  invoices: "Invoices",
  reports: "Reports",
  marketing: "Marketing",
  campaigns: "Campaigns",
  personal: "My files",
  drafts: "Drafts",
};

export default function Demo() {
  const [where, setWhere] = useState("reports");
  const [open, setOpen] = useState(true);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-5 sm:p-8">
      {open ? (
        <FolderPickerTree
          key={where}
          currentId={where}
          itemName="Q4 report.pdf"
          onCancel={() => {
            setOpen(false);
            setNote("Move cancelled.");
          }}
          onConfirm={(id) => {
            setWhere(id);
            setOpen(false);
            setNote(`Moved “Q4 report.pdf” to ${NAMES[id] ?? id}.`);
          }}
        />
      ) : (
        <div className="w-full max-w-[440px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] bg-paper-2 font-mono text-[10px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">PDF</span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">Q4 report.pdf</p>
              <p className="mt-0.5 text-[13px] text-mute">In {NAMES[where]} · 2,4 MB</p>
            </div>
          </div>
          <p className="mt-4 rounded-[10px] bg-paper-2 px-3.5 py-2.5 text-[13px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" role="status">
            {note}
          </p>
          <Button variant="solid" onClick={() => setOpen(true)} className="mt-4">
            Move file
          </Button>
        </div>
      )}
    </div>
  );
}
