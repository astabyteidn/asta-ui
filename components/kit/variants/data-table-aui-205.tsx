"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui205-bar { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui205 * { animation: none !important; transition: none !important } }`;

type Value = string | number;
export type EditableRow = { id: string } & Record<string, Value>;

export interface EditableColumn {
  key: string;
  header: string;
  /** How the cell edits. Default "text". */
  type?: "text" | "number" | "select";
  /** Choices for a "select" column. */
  options?: string[];
  align?: "left" | "right";
  /** CSS width, e.g. "140px". */
  width?: string;
  /** Display text for a value, e.g. a currency. */
  format?: (v: Value) => string;
  /** Return an error to keep the cell open until it's fixed. */
  validate?: (v: Value) => string | undefined;
  readOnly?: boolean;
}

export interface CellChange {
  id: string;
  key: string;
  from: Value;
  to: Value;
}

export interface EditableDataTableProps {
  columns?: EditableColumn[];
  rows?: EditableRow[];
  /** Saves the edited cells. Reject to keep them unsaved. */
  onSave?: (changes: CellChange[]) => void | Promise<void>;
  /** Accessible name for the grid. */
  label?: string;
  className?: string;
}

const SAMPLE_COLS: EditableColumn[] = [
  { key: "sku", header: "SKU", readOnly: true, width: "96px" },
  { key: "name", header: "Product", validate: (v) => (String(v).trim() ? undefined : "Give the product a name.") },
  { key: "stock", header: "Stock", type: "number", align: "right", width: "90px", validate: (v) => (Number(v) >= 0 && Number.isInteger(Number(v)) ? undefined : "Use a whole number, 0 or more.") },
  { key: "status", header: "Status", type: "select", options: ["Active", "Draft", "Archived"], width: "120px" },
];

const SAMPLE_ROWS: EditableRow[] = [
  { id: "1", sku: "AB-101", name: "Desk mat, charcoal", stock: 128, status: "Active" },
  { id: "2", sku: "AB-102", name: "Cable kit", stock: 0, status: "Draft" },
  { id: "3", sku: "AB-103", name: "Laptop sleeve 14in", stock: 42, status: "Active" },
];

interface Edit {
  r: number;
  c: number;
  draft: string;
  error?: string;
}

/**
 * aui-205 · A spreadsheet-style table for bulk edits. Arrow keys move between cells, Enter or typing starts an
 * edit, Enter and Tab commit, Esc cancels. Edited cells are marked and a save bar collects them.
 */
export function EditableDataTable({ columns = SAMPLE_COLS, rows = SAMPLE_ROWS, onSave, label = "Products", className }: EditableDataTableProps) {
  const [base, setBase] = useState(rows);
  const [data, setData] = useState(rows);
  const [active, setActive] = useState({ r: 0, c: 0 });
  const [edit, setEdit] = useState<Edit | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const cells = useRef(new Map<string, HTMLTableCellElement>());
  const focusNext = useRef(false);
  // Set when a key already closed the edit, so the blur that follows doesn't commit it again.
  const closed = useRef(false);
  const errId = useId();

  // Move real focus to the active cell after keyboard moves or an edit closes.
  useEffect(() => {
    if (!focusNext.current || edit) return;
    focusNext.current = false;
    cells.current.get(`${active.r}:${active.c}`)?.focus();
  }, [active, edit]);

  const orig = (id: string, key: string) => base.find((b) => b.id === id)?.[key];
  const changes: CellChange[] = data.flatMap((row) =>
    columns.filter((c) => row[c.key] !== orig(row.id, c.key)).map((c) => ({ id: row.id, key: c.key, from: orig(row.id, c.key) ?? "", to: row[c.key] })),
  );
  const dirty = (id: string, key: string) => changes.some((x) => x.id === id && x.key === key);
  const show = (col: EditableColumn, v: Value) => (col.format ? col.format(v) : String(v));

  const move = (r: number, c: number) => {
    focusNext.current = true;
    setActive({ r: Math.max(0, Math.min(data.length - 1, r)), c: Math.max(0, Math.min(columns.length - 1, c)) });
  };
  const open = (r: number, c: number, seed?: string) => {
    if (columns[c].readOnly) return;
    setStatus("");
    closed.current = false;
    setEdit({ r, c, draft: seed ?? String(data[r][columns[c].key]) });
  };
  /** Commits the draft. Returns false and keeps the cell open when it doesn't validate. */
  const commit = (e: Edit, raw = e.draft) => {
    const col = columns[e.c];
    const v: Value = col.type === "number" ? (raw.trim() === "" ? NaN : Number(raw)) : raw;
    const err = col.validate?.(v) ?? (col.type === "number" && Number.isNaN(v) ? "Enter a number." : undefined);
    if (err) {
      setEdit({ ...e, draft: raw, error: err });
      return false;
    }
    setData((d) => d.map((row, i) => (i === e.r ? { ...row, [col.key]: v } : row)));
    setEdit(null);
    return true;
  };

  const onGridKey = (e: KeyboardEvent) => {
    if (edit) return;
    const { r, c } = active;
    const k = e.key;
    const map: Record<string, [number, number]> = { ArrowUp: [r - 1, c], ArrowDown: [r + 1, c], ArrowLeft: [r, c - 1], ArrowRight: [r, c + 1], Home: [r, 0], End: [r, columns.length - 1] };
    if (map[k]) {
      e.preventDefault();
      move(...map[k]);
    } else if (k === "Enter" || k === "F2") {
      e.preventDefault();
      open(r, c);
    } else if ((k === "Backspace" || k === "Delete") && columns[c].type !== "select") {
      e.preventDefault();
      open(r, c, "");
    } else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && columns[c].type !== "select") {
      e.preventDefault();
      open(r, c, k);
    }
  };

  const onEditKey = (e: KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!edit) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closed.current = true;
      focusNext.current = true;
      setEdit(null);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      if (!commit(edit, (e.target as HTMLInputElement).value)) return;
      closed.current = true;
      if (e.key === "Enter") move(edit.r + 1, edit.c);
      else {
        const step = e.shiftKey ? -1 : 1;
        let c = edit.c + step;
        while (columns[c]?.readOnly) c += step;
        move(edit.r, columns[c] ? c : edit.c);
      }
    }
  };

  const save = async () => {
    if (!changes.length || saving) return;
    setSaving(true);
    try {
      await onSave?.(changes);
      setBase(data);
      setStatus(`Saved ${changes.length} ${changes.length === 1 ? "change" : "changes"}.`);
    } catch {
      setStatus("Changes didn’t save. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={cx("aui205 flex w-full min-w-0 flex-col gap-3", className)}>
      <style href="asta-aui205" precedence="asta">{CSS}</style>
      <div className="overflow-hidden rounded-[12px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
        <div className="overflow-x-auto">
          <table role="grid" aria-label={label} aria-rowcount={data.length + 1} onKeyDown={onGridKey} className="w-full min-w-[520px] border-collapse text-[13.5px]">
            <thead>
              <tr>
                {columns.map((c) => (
                  <th
                    key={c.key}
                    scope="col"
                    style={{ width: c.width }}
                    className={cx("whitespace-nowrap border-b border-line bg-paper-2 px-3 py-2.5 text-[12px] font-medium text-mute", c.align === "right" ? "text-right" : "text-left")}
                  >
                    {c.header}
                    {c.readOnly && <span className="sr-only"> (read only)</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, r) => (
                <tr key={row.id}>
                  {columns.map((col, c) => {
                    const isActive = active.r === r && active.c === c;
                    const isEdit = edit?.r === r && edit.c === c;
                    const changed = dirty(row.id, col.key);
                    return (
                      <td
                        key={col.key}
                        role="gridcell"
                        ref={(el) => {
                          if (el) cells.current.set(`${r}:${c}`, el);
                          else cells.current.delete(`${r}:${c}`);
                        }}
                        tabIndex={isActive && !isEdit ? 0 : -1}
                        aria-readonly={col.readOnly || undefined}
                        aria-selected={isActive}
                        onClick={() => setActive({ r, c })}
                        onDoubleClick={() => open(r, c)}
                        className={cx(
                          "relative h-11 whitespace-nowrap border-b border-line px-3 outline-none transition-[background-color] duration-100",
                          col.align === "right" ? "text-right tabular-nums" : "text-left",
                          col.readOnly ? "font-mono text-[12.5px] text-mute" : "cursor-cell text-ink-2",
                          changed && !isEdit && "bg-brand/5 text-ink",
                          isActive && !isEdit && "shadow-[inset_0_0_0_2px_var(--color-brand)]",
                        )}
                      >
                        {isEdit ? (
                          <>
                            {col.type === "select" ? (
                              <select
                                autoFocus
                                aria-label={`${col.header}, row ${r + 1}`}
                                defaultValue={edit.draft}
                                onChange={(e) => {
                                  commit(edit, e.target.value);
                                  focusNext.current = true;
                                }}
                                onBlur={() => setEdit(null)}
                                onKeyDown={onEditKey}
                                className="absolute inset-0 h-full w-full bg-paper px-2.5 text-[16px] text-ink outline-none shadow-[inset_0_0_0_2px_var(--color-brand)] sm:text-[13.5px]"
                              >
                                {col.options?.map((o) => (
                                  <option key={o}>{o}</option>
                                ))}
                              </select>
                            ) : (
                              <input
                                autoFocus
                                aria-label={`${col.header}, row ${r + 1}`}
                                aria-invalid={!!edit.error || undefined}
                                aria-describedby={edit.error ? errId : undefined}
                                inputMode={col.type === "number" ? "numeric" : undefined}
                                value={edit.draft}
                                onChange={(e) => setEdit({ ...edit, draft: e.target.value, error: undefined })}
                                onBlur={(e) => !closed.current && commit(edit, e.target.value)}
                                onKeyDown={onEditKey}
                                onFocus={(e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length)}
                                className={cx(
                                  "absolute inset-0 h-full w-full bg-paper px-3 text-[16px] text-ink outline-none sm:text-[13.5px]",
                                  col.align === "right" && "text-right tabular-nums",
                                  edit.error ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_2px_var(--color-brand)]",
                                )}
                              />
                            )}
                            {edit.error && (
                              <span
                                id={errId}
                                role="alert"
                                className={cx(
                                  "absolute left-0 z-10 whitespace-nowrap rounded-[7px] bg-ink px-2 py-1 text-[12px] font-medium text-paper shadow-[0_8px_20px_-10px_rgb(0_0_0/0.5)]",
                                  r === data.length - 1 ? "bottom-full mb-1" : "top-full mt-1",
                                )}
                              >
                                {edit.error}
                              </span>
                            )}
                          </>
                        ) : (
                          <>
                            {show(col, row[col.key])}
                            {changed && (
                              <>
                                <span aria-hidden className="absolute right-0 top-0 h-0 w-0 border-l-[7px] border-t-[7px] border-l-transparent border-t-brand" />
                                <span className="sr-only"> (edited, was {show(col, orig(row.id, col.key) ?? "")})</span>
                              </>
                            )}
                          </>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex min-h-10 flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-[12.5px] text-mute" aria-live="polite">
          {changes.length ? (
            <>
              <span className="font-medium tabular-nums text-ink">{changes.length}</span> unsaved {changes.length === 1 ? "change" : "changes"}
            </>
          ) : (
            status || "Double-click a cell, or select it and start typing."
          )}
        </p>
        {changes.length > 0 && (
          <div className="flex gap-2" style={{ animation: `aui205-bar .35s ${EASE} both` }}>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setData(base);
                setEdit(null);
                setStatus("Changes discarded.");
              }}
              className="h-9 rounded-[8px] px-3 text-[13px] font-medium text-ink-2 outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-50"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="h-9 min-w-[118px] rounded-[8px] bg-ink px-3.5 text-[13px] font-medium text-paper outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default EditableDataTable;
