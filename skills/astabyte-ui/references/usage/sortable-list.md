# Sortable list (`sortable-list`)

Install: `pnpm dlx asta-ui@latest add sortable-list`. Import from `@/components/astabyte/sortable-list`. Page: https://ui.astabyte.com/sortable-list

## API

```tsx
export interface SortableListProps<T extends { id: string }> {
  items: T[];
  onReorder: (items: T[]) => void;
  /** `index` is where the row would land if you let go now, so a rank number can roll while you drag. */
  renderItem: (item: T, state: { index: number; dragging: boolean }) => ReactNode;
  /** Accessible name of the list. */
  label: string;
  /** Text used in announcements. Defaults to the id. */
  getLabel?: (item: T) => string;
  className?: string;
}

export function SortableList({ items, onReorder, renderItem, label, getLabel = (it) => it.id, className }: SortableListProps<T>)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { SortableList } from "@/components/astabyte/sortable-list";

interface Item {
  id: string;
  title: string;
  team: string;
  votes: number;
}

const START: Item[] = [
  { id: "sso", title: "Single sign-on for teams", team: "Platform", votes: 214 },
  { id: "export", title: "Export reports as CSV", team: "Insights", votes: 168 },
  { id: "dark", title: "Dark mode for the editor", team: "Design", votes: 152 },
  { id: "mobile", title: "Offline mode on mobile", team: "Apps", votes: 97 },
  { id: "api", title: "Webhooks for new orders", team: "Platform", votes: 83 },
];

/** A column of numbers that rolls to the right one. */
function Rank({ n, total, on }: { n: number; total: number; on: boolean }) {
  return (
    <span className={`h-6 w-6 shrink-0 overflow-hidden text-center text-[13px] font-medium leading-6 tabular-nums transition-colors duration-200 ${on ? "text-brand" : "text-mute"}`}>
      <span className="sr-only">{n}</span>
      <span aria-hidden className="block transition-transform duration-400 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none" style={{ transform: `translateY(${(1 - n) * 24}px)` }}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className="block h-6">{i + 1}</span>
        ))}
      </span>
    </span>
  );
}

export default function SortableListDemo() {
  const [items, setItems] = useState(START);
  const changed = items.some((it, i) => it.id !== START[i].id);

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center p-5 sm:p-10">
      <div className="w-full max-w-[460px]">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Q1 priorities</p>
            <p className="mt-0.5 text-[12.5px] text-mute">Drag a handle, or focus it and press Space.</p>
          </div>
          <Button size="sm" variant="outline" disabled={!changed} onClick={() => setItems(START)}>
            Reset order
          </Button>
        </div>
        <SortableList
          label="Q1 priorities"
          items={items}
          onReorder={setItems}
          getLabel={(it) => it.title}
          renderItem={(it, { index, dragging }) => (
            <div className="flex items-center gap-2.5">
              <Rank n={index + 1} total={items.length} on={dragging} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{it.title}</p>
                <p className="text-[12.5px] text-mute">{it.team}</p>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-[13px] tabular-nums text-ink-2" aria-label={`${it.votes} votes`}>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V6M6.5 11 12 5.5 17.5 11" /></svg>
                {it.votes}
              </span>
            </div>
          )}
        />
      </div>
    </div>
  );
}
```
