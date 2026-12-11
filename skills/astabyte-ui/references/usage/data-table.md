# Data table (`data-table`)

Install: `pnpm dlx asta-ui@latest add data-table`. Import from `@/components/astabyte/data-table`. Page: https://ui.astabyte.com/data-table

## API

```tsx
export interface DataTableColumn<T> {
  /** A field of the row, or any id when you render the cell yourself. */
  key: string;
  header: ReactNode;
  /** Custom cell. Defaults to the field's value as text. */
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  /** What to sort by when the field isn't a plain string or number. */
  sortValue?: (row: T) => string | number;
  align?: "left" | "center" | "right";
  /** CSS width, e.g. "120px" or "30%". */
  width?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  /** A stable id per row (used for selection). */
  getRowId: (row: T) => string;
  /** Show checkboxes and a select-all. */
  selectable?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Show a search box. Matches any column's text, or your own `filter`. */
  searchable?: boolean;
  searchPlaceholder?: string;
  filter?: (row: T, query: string) => boolean;
  /** Rows per page. 0 shows everything. */
  pageSize?: number;
  /** Right side of the toolbar, or of the selection bar once rows are selected. Gets the selected rows. */
  actions?: (selected: T[]) => ReactNode;
  /** Shown when there is no data at all. */
  empty?: ReactNode;
  /** Scroll height of the body. The header sticks while you scroll. */
  maxHeight?: number | string;
  /** Accessible name for the table. */
  label?: string;
  className?: string;
}

export function DataTable({
  columns,
  data,
  getRowId,
  selectable,
  selected,
  defaultSelected = [],
  onSelectedChange,
  searchable,
  searchPlaceholder = "Search…",
  filter,
  pageSize = 8,
  actions,
  empty,
  maxHeight,
  label,
  className,
}: DataTableProps<T>)
```

## Example

```tsx
"use client";

import { Badge, type BadgeTone } from "@/components/astabyte/badge";
import { Button } from "@/components/astabyte/button";
import { DataTable, type DataTableColumn } from "@/components/astabyte/data-table";

type Status = "Paid" | "Pending" | "Overdue" | "Draft";

interface Invoice {
  id: string;
  client: string;
  email: string;
  issued: string;
  amount: number;
  status: Status;
}

const CLIENTS = [
  ["Design studio", "billing@studio.example.com"],
  ["Research lab", "ap@lab.example.com"],
  ["Pixel agency", "hello@agency.example.com"],
  ["Freight company", "finance@freight.example.com"],
  ["Health clinic", "accounts@clinic.example.com"],
  ["Dev shop", "pay@devshop.example.com"],
  ["Notes app", "team@notes.example.com"],
  ["Coffee roaster", "owner@coffee.example.com"],
  ["Logistics co.", "ops@logistics.example.com"],
];
const STATUSES: Status[] = ["Paid", "Paid", "Pending", "Paid", "Overdue", "Pending", "Draft", "Paid"];

// Deterministic fake data, so server and client render the same rows.
const INVOICES: Invoice[] = Array.from({ length: 23 }, (_, i) => {
  const [client, email] = CLIENTS[(i * 4) % CLIENTS.length];
  const day = 28 - i;
  return {
    id: `INV-${String(2041 - i).padStart(4, "0")}`,
    client,
    email,
    issued: `2026-${day > 0 ? "11" : "10"}-${String(day > 0 ? day : day + 31).padStart(2, "0")}`,
    amount: ((i * 7919) % 4800) + 240 + (i % 3) * 0.5,
    status: STATUSES[(i * 3) % STATUSES.length],
  };
});

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

const TONE: Record<Status, BadgeTone> = { Paid: "accent", Pending: "neutral", Overdue: "danger", Draft: "neutral" };

const columns: DataTableColumn<Invoice>[] = [
  { key: "id", header: "Invoice", sortable: true, cell: (r) => <span className="font-medium tabular-nums text-ink">{r.id}</span> },
  {
    key: "client",
    header: "Client",
    sortable: true,
    cell: (r) => (
      <div className="flex flex-col">
        <span className="font-medium text-ink">{r.client}</span>
        <span className="text-[12.5px] text-mute">{r.email}</span>
      </div>
    ),
  },
  { key: "issued", header: "Issued", sortable: true, cell: (r) => <span className="tabular-nums">{dateFmt.format(new Date(r.issued))}</span> },
  {
    key: "status",
    header: "Status",
    sortable: true,
    cell: (r) => (
      <Badge size="sm" tone={TONE[r.status]} variant={r.status === "Draft" ? "outline" : "soft"} dot={r.status === "Overdue"}>
        {r.status}
      </Badge>
    ),
  },
  { key: "amount", header: "Amount", sortable: true, align: "right", cell: (r) => <span className="text-ink">{money.format(r.amount)}</span> },
];

export default function DataTableDemo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-4 sm:p-10">
      <div className="flex w-full max-w-3xl flex-col gap-4">
        <div className="px-1">
          <p className="text-[17px] font-medium tracking-[-0.02em] text-ink">Invoices</p>
          <p className="mt-0.5 text-[12.5px] tabular-nums text-mute">{money.format(INVOICES.reduce((s, r) => s + r.amount, 0))} billed in the last 30 days</p>
        </div>
        <DataTable
          label="Invoices"
          columns={columns}
          data={INVOICES}
          getRowId={(r) => r.id}
          selectable
          searchable
          searchPlaceholder="Search invoices…"
          pageSize={6}
          actions={(rows) =>
            rows.length > 0 ? (
              <>
                <Button size="sm" variant="outline">
                  Export
                </Button>
                <Button size="sm" variant="accent">
                  Mark as paid
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                variant="accent"
                iconLeft={
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                }
              >
                New invoice
              </Button>
            )
          }
        />
      </div>
    </div>
  );
}
```
