"use client";

import { useEffect, useRef, useState } from "react";
import { EditableDataTable, type CellChange, type EditableColumn, type EditableRow } from "@/components/kit/variants/data-table-aui-205";

const KBD = "grid h-[18px] min-w-[18px] place-items-center rounded-[4px] bg-paper px-1 font-sans text-[10.5px] text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";
const rupiah = (v: string | number) => `Rp ${Number(v).toLocaleString("id-ID")}`;

const COLUMNS: EditableColumn[] = [
  { key: "sku", header: "SKU", readOnly: true, width: "92px" },
  { key: "name", header: "Product", validate: (v) => (String(v).trim() ? undefined : "Give the product a name.") },
  { key: "price", header: "Price", type: "number", align: "right", width: "130px", format: rupiah, validate: (v) => (Number(v) > 0 ? undefined : "Price must be more than 0.") },
  { key: "stock", header: "Stock", type: "number", align: "right", width: "84px", validate: (v) => (Number.isInteger(Number(v)) && Number(v) >= 0 ? undefined : "Use a whole number, 0 or more.") },
  { key: "status", header: "Status", type: "select", options: ["Active", "Draft", "Archived"], width: "116px" },
];

const ROWS: EditableRow[] = [
  { id: "1", sku: "AB-101", name: "Desk mat, charcoal", price: 189000, stock: 128, status: "Active" },
  { id: "2", sku: "AB-102", name: "Braided cable kit", price: 145000, stock: 0, status: "Draft" },
  { id: "3", sku: "AB-103", name: "Laptop sleeve 14in", price: 329000, stock: 42, status: "Active" },
  { id: "4", sku: "AB-104", name: "Monitor riser, oak", price: 459000, stock: 17, status: "Active" },
  { id: "5", sku: "AB-105", name: "Sticker pack v2", price: 35000, stock: 640, status: "Archived" },
];

export default function Demo() {
  const timers = useRef<number[]>([]);
  const [log, setLog] = useState<CellChange[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[720px]">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Inventory</h3>
            <p className="text-[13px] text-mute">Astabyte Store · 5 products</p>
          </div>
          <p className="flex items-center gap-3 text-[12px] text-mute max-sm:hidden">
            <span className="inline-flex items-center gap-1.5"><kbd className={KBD}>↵</kbd>Edit</span>
            <span className="inline-flex items-center gap-1.5"><kbd className={KBD}>Esc</kbd>Cancel</span>
          </p>
        </div>
        <EditableDataTable
          label="Inventory"
          columns={COLUMNS}
          rows={ROWS}
          onSave={(changes) =>
            new Promise<void>((resolve) => {
              timers.current.push(
                window.setTimeout(() => {
                  setLog(changes);
                  resolve();
                }, 800),
              );
            })
          }
        />
        {log.length > 0 && (
          <p className="mt-1 truncate px-1 text-[12px] text-mute">
            Last save: {log.map((c) => `${c.key} on ${ROWS.find((r) => r.id === c.id)?.sku}`).join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}
