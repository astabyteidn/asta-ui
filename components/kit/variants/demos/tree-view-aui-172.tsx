"use client";

import { useState } from "react";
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
        <div className="w-full max-w-[420px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
          <p className="text-[14px] font-medium text-ink">Q4 report.pdf</p>
          <p className="mt-0.5 text-[12.5px] text-mute">In {NAMES[where]} · 2.4 MB</p>
          <p className="mt-3 text-[13px] text-ink-2" role="status">
            {note}
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-4 h-9 rounded-[8px] bg-ink px-4 text-[13.5px] font-medium text-paper outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Move file
          </button>
        </div>
      )}
    </div>
  );
}
