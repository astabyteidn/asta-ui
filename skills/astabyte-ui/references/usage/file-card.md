# File card (`file-card`)

Install: `pnpm dlx asta-ui@latest add file-card`. Import from `@/components/astabyte/file-card`. Page: https://ui.astabyte.com/file-card

## API

```tsx
export interface FileCardProps {
  title: string;
  /** A short line under the title, e.g. "Edited 2 h ago". */
  meta?: ReactNode;
  /** An image URL, or any node (a rendered preview, an illustration). */
  thumbnail?: string | ReactNode;
  /** Small icon in front of the title that says what kind of file it is. */
  icon?: ReactNode;
  /** Makes the card a link. Use `onOpen` instead for client-side routing. */
  href?: string;
  onOpen?: () => void;
  starred?: boolean;
  defaultStarred?: boolean;
  /** Shows the star button. Omit it to hide starring. */
  onStarChange?: (starred: boolean) => void;
  /** A menu or buttons shown on the right of the footer (grid) or the row (list), e.g. a dropdown trigger. */
  actions?: ReactNode;
  /** Grid card or a compact list row. */
  view?: "grid" | "list";
  selected?: boolean;
  className?: string;
}

export function FileCard({ title, meta, thumbnail, icon, href, onOpen, starred, defaultStarred = false, onStarChange, actions, view = "grid", selected, className }: FileCardProps)
```

## Example

```tsx
"use client";

import { useState, type ReactNode } from "react";
import { FileCard } from "@/components/astabyte/file-card";
import { SegmentedControl } from "@/components/astabyte/segmented-control";

const FileIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4.5 9h15" />
    <path d="M4.5 15h15" />
    <path d="M10 4 8.5 20" />
    <path d="M15.5 4 14 20" />
  </svg>
);
const VideoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="6" width="12.5" height="12" rx="2.5" />
    <path d="M15.5 10.5L19.52 8.31A1 1 0 0 1 21 9.18L21 14.82A1 1 0 0 1 19.52 15.69L15.5 13.5" />
  </svg>
);

/** Little artboards drawn with tokens, standing in for real canvas thumbnails. */
const board = (children: ReactNode) => <div className="absolute inset-0 flex items-center justify-center gap-2 bg-paper-2 p-5">{children}</div>;

const sheet = "rounded-[4px] bg-paper shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent),0_6px_14px_-8px_rgb(0_0_0/0.35)]";
const tint = "rounded-[4px] bg-[color-mix(in_srgb,var(--color-brand)_26%,var(--color-paper))]";
const bar = "h-1 rounded-full bg-ink/15";

const FILES: { id: string; title: string; meta: string; video?: boolean; thumb: ReactNode; star?: boolean }[] = [
  {
    id: "a",
    title: "Summer launch kit",
    meta: "Edited 18 min ago",
    star: true,
    thumb: board(
      <>
        <span className="h-[72%] w-[32%] rounded-[4px] bg-brand" />
        <span className={`h-[72%] w-[20%] ${tint}`} />
        <span className={`flex h-[44%] w-[32%] flex-col justify-end gap-1 p-2 ${sheet}`}><span className={`w-full ${bar}`} /><span className={`w-1/2 ${bar}`} /></span>
      </>,
    ),
  },
  { id: "b", title: "Product teaser", meta: "Edited 2 h ago", video: true, thumb: "/lab/headphones.jpg" },
  { id: "c", title: "Story templates", meta: "Edited yesterday", thumb: board([0, 1, 2, 3].map((i) => <span key={i} className={`h-[78%] w-[17%] ${i === 1 ? "rounded-[4px] bg-brand" : i === 3 ? tint : sheet}`} />)) },
  { id: "d", title: "Newsletter header", meta: "Edited 3 d ago", thumb: board(<span className={`flex h-[50%] w-[86%] items-center gap-2.5 px-3 ${sheet}`}><span className="h-6 w-6 shrink-0 rounded-full bg-brand" /><span className="flex flex-1 flex-col gap-1.5"><span className={`w-4/5 ${bar}`} /><span className={`w-1/2 ${bar}`} /></span></span>) },
  { id: "e", title: "Event recap reel", meta: "Edited 1 w ago", video: true, thumb: board(<span className={`flex h-[76%] w-[84%] flex-col justify-between p-2 ${sheet}`}><span className="grid flex-1 place-items-center"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand"><svg viewBox="0 0 24 24" className="h-3 w-3 text-on-brand" fill="currentColor" aria-hidden><path d="M8 5.5v13l11-6.5z" /></svg></span></span><span className="h-1 overflow-hidden rounded-full bg-ink/12"><span className="block h-full w-2/5 rounded-full bg-brand" /></span></span>) },
  { id: "f", title: "Pitch cover", meta: "Edited 2 w ago", thumb: board(<span className="flex h-[70%] w-[70%] flex-col justify-end gap-1 rounded-[4px] bg-brand p-2.5"><span className="h-1.5 w-2/3 rounded-full bg-on-brand" /><span className="h-1 w-1/3 rounded-full bg-on-brand/60" /></span>) },
];

export default function FileCardDemo() {
  const [view, setView] = useState("grid");
  const [stars, setStars] = useState(() => new Set(FILES.filter((f) => f.star).map((f) => f.id)));
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="flex min-h-[520px] w-full justify-center p-6 sm:p-10">
      <div className="w-full max-w-4xl">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-[16px] font-medium tracking-[-0.015em] text-ink">Recent files</h3>
            <p className="mt-0.5 truncate text-[12.5px] tabular-nums text-mute" aria-live="polite">{opened ? `Opening ${opened}` : `${FILES.length} files, ${stars.size} starred`}</p>
          </div>
          <SegmentedControl size="sm" value={view} onChange={setView} segments={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]} />
        </div>
        <div className={view === "grid" ? "mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,188px),1fr))] gap-4" : "mt-3 space-y-0.5"}>
          {FILES.map((f) => (
            <FileCard
              key={f.id}
              view={view as "grid" | "list"}
              title={f.title}
              meta={f.meta}
              icon={f.video ? <VideoIcon /> : <FileIcon />}
              thumbnail={f.thumb}
              starred={stars.has(f.id)}
              onStarChange={(on) => setStars((s) => { const n = new Set(s); if (on) n.add(f.id); else n.delete(f.id); return n; })}
              onOpen={() => setOpened(f.title)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
```
