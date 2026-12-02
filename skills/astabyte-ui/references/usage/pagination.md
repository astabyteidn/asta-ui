# Pagination (`pagination`)

Install: `pnpm dlx asta-ui@latest add pagination`. Import from `@/components/astabyte/pagination`. Page: https://ui.astabyte.com/pagination

## API

```tsx
export interface PaginationProps {
  /** Total number of pages. */
  count: number;
  /** Current page, 1-based. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Pages shown on each side of the current one. */
  siblings?: number;
  /** Pages always shown at the start and end. */
  boundaries?: number;
  size?: "sm" | "md";
  /** Accessible name, e.g. "Orders pages". */
  label?: string;
  className?: string;
}

export function pageRange(page: number, count: number, siblings = 1, boundaries = 1)

export function Pagination({ count, page, defaultPage = 1, onPageChange, siblings = 1, boundaries = 1, size = "md", label = "Pagination", className }: PaginationProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Pagination } from "@/components/astabyte/pagination";

const TOTAL = 248;
const PER_PAGE = 10;

export default function PaginationDemo() {
  const [page, setPage] = useState(5);
  const from = (page - 1) * PER_PAGE + 1;
  const to = Math.min(TOTAL, page * PER_PAGE);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-lg flex-col items-center gap-10">
        <div className="flex w-full flex-col items-center gap-4 rounded-xl bg-paper-2 px-4 py-5">
          <p className="text-[13px] tabular-nums text-mute">
            Showing <span className="text-ink">{from}–{to}</span> of {TOTAL} orders
          </p>
          <Pagination label="Orders pages" count={Math.ceil(TOTAL / PER_PAGE)} page={page} onPageChange={setPage} />
        </div>
        <Pagination label="Results pages" count={6} size="sm" />
        <p className="text-center text-[12.5px] text-mute">Click a page or use the arrow keys once a page has focus.</p>
      </div>
    </div>
  );
}
```
