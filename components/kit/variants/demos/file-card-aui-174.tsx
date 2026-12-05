"use client";

import { useState } from "react";
import { FolderCard } from "@/components/kit/variants/file-card-aui-174";

const Sheet = ({ title, rows }: { title: string; rows: string[] }) => (
  <span className="block p-2">
    <span className="block truncate text-[8px] font-medium text-ink">{title}</span>
    {rows.map((r) => (
      <span key={r} className="mt-1 flex justify-between gap-1 text-[6.5px] tabular-nums text-ink-2">
        <span className="truncate">{r.split("|")[0]}</span>
        <span>{r.split("|")[1]}</span>
      </span>
    ))}
  </span>
);

export default function Demo() {
  const [opened, setOpened] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[760px]">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-1">
          <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">
            Astabyte Drive <span className="font-normal text-mute">/ Team</span>
          </p>
          <p className="text-[12.5px] text-mute" aria-live="polite">
            {opened ? `Opening ${opened}…` : "Drop files on a folder to move them"}
          </p>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
          <FolderCard
            name="Brand · 2026"
            count={48}
            size="1.2 GB"
            updated="Edited today"
            previews={["/lab/art/parasol.webp", "/lab/art/bathers.webp", "/lab/art/grande-jatte.webp"]}
            people={["Nadia Rahma", "Dimas Arya", "Rani Putri", "Sekar Ayu", "Bayu Pratama"]}
            access="shared"
            onOpen={() => setOpened("Brand · 2026")}
            onDropFiles={() => {}}
          />
          <FolderCard
            name="Finance · November"
            count={12}
            size="18 MB"
            updated="Edited yesterday"
            previews={[
              <Sheet key="a" title="Invoice 1042" rows={["Studio plan|Rp 990k", "Seats ×4|Rp 250k", "Total|Rp 1.24m"]} />,
              <Sheet key="b" title="Payouts" rows={["Studio Lima|Rp 8.4m", "Kopi Senja|Rp 3.1m", "Rumah Rupa|Rp 2.7m"]} />,
            ]}
            people={["Dimas Arya"]}
            access="private"
            onOpen={() => setOpened("Finance · November")}
            onDropFiles={() => {}}
          />
          <FolderCard name="Press kit" count={0} updated="Created 3 days ago" access="link" onOpen={() => setOpened("Press kit")} onDropFiles={() => {}} />
        </div>
      </div>
    </div>
  );
}
