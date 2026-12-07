"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { IconRowContextMenu } from "@/components/kit/variants/context-menu-aui-167";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const I = {
  open: "M14 4.5h5.5V10M19.5 4.5 11 13M17.5 14v4a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V8A1.5 1.5 0 0 1 6 6.5h4",
  link: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
  star: "m12 4 2.47 5 5.53.8-4 3.9.94 5.5L12 16.6l-4.94 2.6.94-5.5-4-3.9 5.53-.8Z",
  down: "M12 4.5v10M7.5 10.5l4.5 4.5 4.5-4.5M5 19.5h14",
  rename: "M4.5 19.5h4l10-10-4-4-10 10ZM13 7.5l3.5 3.5",
  dup: "M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2",
  archive: "M3.5 5h17v3.5h-17ZM5 8.5v10h14v-10M10 12h4",
  trash: "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2l.9-12.5",
};

interface File {
  id: string;
  name: string;
  kind: string;
  size: string;
  starred: boolean;
}

const START: File[] = [
  { id: "a", name: "Brand guide 2027.pdf", kind: "PDF", size: "4.2 MB", starred: true },
  { id: "b", name: "Q4 campaign.fig", kind: "Design", size: "18 MB", starred: false },
  { id: "c", name: "Launch video cut 3.mp4", kind: "Video", size: "212 MB", starred: false },
  { id: "d", name: "Pricing sheet.xlsx", kind: "Sheet", size: "86 KB", starred: false },
  { id: "e", name: "Logo pack.zip", kind: "Archive", size: "9.6 MB", starred: true },
  { id: "f", name: "Onboarding notes.md", kind: "Text", size: "12 KB", starred: false },
];

export default function Demo() {
  const [files, setFiles] = useState(START);
  const [say, setSay] = useState("Right-click a file. On touch, press and hold.");
  const [removed, setRemoved] = useState<{ file: File; at: number } | null>(null);

  const patch = (id: string, p: Partial<File>) => setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, ...p } : f)));

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Marketing files</p>
            <p className="mt-0.5 text-[13px] text-mute">Astabyte Studio · shared drive</p>
          </div>
          <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{files.length} files</span>
        </div>
        <ul className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2.5 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
          {files.map((f) => (
            <li key={f.id}>
              <IconRowContextMenu
                heading={f.name}
                label={`Actions for ${f.name}`}
                quick={[
                  { id: "open", label: "Open", icon: icon(I.open), onSelect: () => setSay(`Opened ${f.name}`) },
                  { id: "link", label: "Copy link", icon: icon(I.link), onSelect: () => setSay(`Link to ${f.name} copied`) },
                  { id: "star", label: "Star", icon: icon(I.star), pressed: f.starred, onSelect: () => patch(f.id, { starred: !f.starred }) },
                  { id: "down", label: "Download", icon: icon(I.down), onSelect: () => setSay(`Downloading ${f.name} (${f.size})`) },
                ]}
                items={[
                  { label: "Rename", icon: icon(I.rename), shortcut: "F2", onSelect: () => setSay(`Rename ${f.name}`) },
                  { label: "Duplicate", icon: icon(I.dup), shortcut: "⌘D", onSelect: () => setFiles((fs) => [...fs, { ...f, id: `${f.id}${Date.now()}`, name: `Copy of ${f.name}`, starred: false }]) },
                  { label: "Move to archive", icon: icon(I.archive), disabled: f.kind === "Archive" },
                  "separator",
                  {
                    label: "Move to trash",
                    icon: icon(I.trash),
                    shortcut: "⌫",
                    onSelect: () => {
                      setRemoved({ file: f, at: files.indexOf(f) });
                      setFiles((fs) => fs.filter((x) => x.id !== f.id));
                      setSay(`${f.name} moved to trash`);
                    },
                  },
                ]}
                className="block rounded-[10px]"
              >
                <div className="flex h-full select-none flex-col gap-4 rounded-[10px] bg-paper-2 p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_5%,var(--color-paper-2))]">
                  <div className="flex items-start justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-[8px] bg-paper font-mono text-[10px] font-medium tracking-[0.02em] text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">
                      {f.kind.slice(0, 3).toUpperCase()}
                    </span>
                    {f.starred && (
                      <span className="text-brand [&_svg]:h-4 [&_svg]:w-4" title="Starred">
                        {icon(I.star)}
                        <span className="sr-only">Starred</span>
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium tracking-[-0.005em] text-ink">{f.name}</p>
                    <p className="mt-0.5 text-[12px] tabular-nums text-mute">
                      {f.kind} · {f.size}
                    </p>
                  </div>
                </div>
              </IconRowContextMenu>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex min-h-8 flex-wrap items-center justify-between gap-2">
          <p className="text-[12.5px] text-mute" aria-live="polite">
            {say}
          </p>
          {removed && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => {
                setFiles((fs) => [...fs.slice(0, removed.at), removed.file, ...fs.slice(removed.at)]);
                setSay(`${removed.file.name} restored`);
                setRemoved(null);
              }}
            >
              Undo
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
