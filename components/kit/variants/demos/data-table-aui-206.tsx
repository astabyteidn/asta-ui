"use client";

import { GroupedDataTable, type GroupedColumn, type GroupedRow } from "@/components/kit/variants/data-table-aui-206";

const money = (v: number | string) => `Rp ${Number(v).toLocaleString("id-ID")}`;

const COLUMNS: GroupedColumn[] = [
  { key: "invoice", header: "Invoice", width: "120px" },
  { key: "client", header: "Client" },
  { key: "status", header: "Status", width: "110px" },
  { key: "month", header: "Month", width: "100px" },
  { key: "amount", header: "Amount", align: "right", format: money, total: "sum", width: "150px" },
];

const ROWS: GroupedRow[] = [
  { id: "1", invoice: "INV-1042", client: "Astabyte Studio", status: "Paid", month: "Nov", amount: 1240000 },
  { id: "2", invoice: "INV-1041", client: "Rani Putri Design", status: "Overdue", month: "Nov", amount: 3500000 },
  { id: "3", invoice: "INV-1040", client: "Astabyte Studio", status: "Open", month: "Nov", amount: 860000 },
  { id: "4", invoice: "INV-1038", client: "Dimas Arya & Co", status: "Paid", month: "Oct", amount: 2150000 },
  { id: "5", invoice: "INV-1036", client: "Rani Putri Design", status: "Paid", month: "Oct", amount: 4800000 },
  { id: "6", invoice: "INV-1035", client: "Dimas Arya & Co", status: "Open", month: "Oct", amount: 975000 },
  { id: "7", invoice: "INV-1031", client: "Astabyte Studio", status: "Paid", month: "Sep", amount: 1240000 },
  { id: "8", invoice: "INV-1029", client: "Nadia Lestari", status: "Overdue", month: "Sep", amount: 620000 },
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[760px]">
        <div className="mb-3 px-1">
          <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Receivables, Q4</h3>
          <p className="text-[13px] text-mute">Astabyte Studio · 8 invoices · Rp 15.385.000 billed</p>
        </div>
        <GroupedDataTable
          label="Receivables"
          columns={COLUMNS}
          rows={ROWS}
          groupOptions={{ client: "Client", status: "Status", month: "Month" }}
          defaultOpen={["Astabyte Studio", "Rani Putri Design"]}
        />
      </div>
    </div>
  );
}
