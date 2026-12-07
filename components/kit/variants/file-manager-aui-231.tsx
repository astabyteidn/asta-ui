"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui231-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
.aui231-in { animation: aui231-in .35s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui231-in { animation: none } .aui231 * { transition: none !important } }
`;

export type TableFileKind = "folder" | "image" | "doc" | "sheet" | "video" | "archive";

export interface TableFile {
  id: string;
  name: string;
  kind: TableFileKind;
  owner: string;
  /** ISO date-time of the last edit. */
  modified: string;
  /** Bytes. */
  size: number;
}

type SortKey = "name" | "owner" | "modified" | "size";

export interface FileTableProps {
  files?: TableFile[];
  title?: string;
  /** Called after a rename is saved. */
  onRename?: (id: string, name: string) => void;
  /** Called when a delete can no longer be undone. */
  onDelete?: (ids: string[]) => void;
  onOpen?: (file: TableFile) => void;
  /** Seconds the Undo stays up. */
  undoSeconds?: number;
  /** IANA time zone for dates. Fixed so server and browser agree. */
  timeZone?: string;
  className?: string;
}

const PATHS: Record<TableFileKind, string> = {
  folder: "M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z",
  image: "M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM7.25 9.5a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0M4 17l5-5 4 4 2.5-2.5 4.5 4.5",
  doc: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M9 13h6M9 16.5h4",
  sheet: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M8.5 12h7v6h-7ZM8.5 15h7M12 12v6",
  video: "M5 6h8.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM15.5 10.5l5.5-3.5v10l-5.5-3.5",
  archive: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M9.5 5.5h2M11.5 8h2M9.5 10.5h2M10.5 13h2a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2.5a1 1 0 0 1 1-1Z",
};

const FILES: TableFile[] = [
  { id: "f1", name: "Brand guidelines 2027.pdf", kind: "doc", owner: "Rani Putri", modified: "2026-12-04T08:20:00Z", size: 18_400_000 },
  { id: "f2", name: "Q4 revenue.xlsx", kind: "sheet", owner: "Dimas Arya", modified: "2026-12-03T14:05:00Z", size: 412_000 },
  { id: "f3", name: "Launch teaser.mp4", kind: "video", owner: "Nadia Halim", modified: "2026-12-01T10:40:00Z", size: 96_200_000 },
  { id: "f4", name: "Hero photo.webp", kind: "image", owner: "Rani Putri", modified: "2026-11-28T03:12:00Z", size: 2_300_000 },
  { id: "f5", name: "Client contracts", kind: "folder", owner: "Laras Wibowo", modified: "2026-11-21T09:00:00Z", size: 0 },
  { id: "f6", name: "Website source.zip", kind: "archive", owner: "Dimas Arya", modified: "2026-11-15T16:30:00Z", size: 54_000_000 },
];

const bytes = (n: number) => {
  if (!n) return "—";
  const u = ["B", "KB", "MB", "GB"];
  let i = 0;
  while (n >= 1000 && i < u.length - 1) {
    n /= 1000;
    i++;
  }
  return `${n >= 100 || i === 0 ? Math.round(n) : n.toFixed(1)} ${u[i]}`;
};

function Icon({ d, className = "h-4 w-4" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

/**
 * Files as a sortable table: name, owner, last edit and size. Rename in place (Enter saves, Escape cancels),
 * select rows for a bulk delete, and every delete gets an Undo before it's final. On a phone the owner and size
 * fold under the name.
 */
export function FileTable({ files: initial = FILES, title = "Recent files", onRename, onDelete, onOpen, undoSeconds = 6, timeZone = "Asia/Jakarta", className }: FileTableProps) {
  const uid = useId();
  const [files, setFiles] = useState(initial);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "modified", dir: -1 });
  const [sel, setSel] = useState<string[]>([]);
  const [edit, setEdit] = useState<{ id: string; draft: string; error: string | null } | null>(null);
  const [undo, setUndo] = useState<{ items: TableFile[]; label: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<TableFile[] | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone });
  const rows = [...files].sort((a, b) => {
    // Folders stay on top whichever way you sort.
    if ((a.kind === "folder") !== (b.kind === "folder")) return a.kind === "folder" ? -1 : 1;
    const k = sort.key;
    const v = k === "size" ? a.size - b.size : k === "modified" ? Date.parse(a.modified) - Date.parse(b.modified) : a[k].localeCompare(b[k]);
    return v * sort.dir;
  });
  const allOn = rows.length > 0 && sel.length === rows.length;

  const finalize = () => {
    if (pending.current) onDelete?.(pending.current.map((f) => f.id));
    pending.current = null;
  };

  const remove = (ids: string[]) => {
    if (timer.current) clearTimeout(timer.current);
    finalize();
    const gone = files.filter((f) => ids.includes(f.id));
    pending.current = gone;
    setFiles((fs) => fs.filter((f) => !ids.includes(f.id)));
    setSel((s) => s.filter((x) => !ids.includes(x)));
    setUndo({ items: gone, label: gone.length === 1 ? `“${gone[0].name}”` : `${gone.length} files` });
    timer.current = setTimeout(() => {
      finalize();
      setUndo(null);
    }, undoSeconds * 1000);
  };

  const restore = () => {
    if (timer.current) clearTimeout(timer.current);
    if (undo) setFiles((fs) => [...fs, ...undo.items]);
    pending.current = null;
    setUndo(null);
  };

  const save = () => {
    if (!edit) return;
    const name = edit.draft.trim();
    if (!name) return setEdit({ ...edit, error: "Type a name for the file." });
    if (/[\\/:*?"<>|]/.test(name)) return setEdit({ ...edit, error: "Names can't use \\ / : * ? \" < > |" });
    if (files.some((f) => f.id !== edit.id && f.name.toLowerCase() === name.toLowerCase())) return setEdit({ ...edit, error: "A file with that name is already here." });
    setFiles((fs) => fs.map((f) => (f.id === edit.id ? { ...f, name } : f)));
    onRename?.(edit.id, name);
    setEdit(null);
  };

  const head = (key: SortKey, label: string, extra?: string) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className={cx("px-2 py-0 font-normal", extra)}>
      <button
        type="button"
        onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : key === "name" || key === "owner" ? 1 : -1 }))}
        className={cx("-mx-1.5 inline-flex h-8 items-center gap-1 rounded-[6px] px-1.5 outline-none transition-[color,background-color] hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50", sort.key === key ? "text-ink" : "text-mute")}
      >
        {label}
        <svg viewBox="0 0 12 12" className={cx("h-3 w-3 transition-[transform,opacity] duration-200", sort.key === key ? "opacity-100" : "opacity-0")} style={{ transform: `rotate(${sort.dir === 1 ? 180 : 0}deg)`, transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 2.5v7M3 6.5l3 3 3-3" />
        </svg>
      </button>
    </th>
  );

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx("aui231 relative w-full rounded-[14px] bg-paper", "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}
    >
      <style href="asta-aui231" precedence="asta">
        {CSS}
      </style>
      <div className="flex min-h-[64px] items-center justify-between gap-3 px-5 py-3 sm:px-6">
        <h3 id={`${uid}-t`} className={cx("text-[15px] font-medium tracking-[-0.015em] text-ink", sel.length > 0 && "sr-only")}>
          {title}
        </h3>
        {sel.length > 0 ? (
          <div className="aui231-in flex w-full items-center justify-between gap-2">
            <p className="text-[13.5px] font-medium tabular-nums text-ink">{sel.length} selected</p>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => setSel([])}>
                Clear
              </Button>
              <Button variant="solid" size="sm" onClick={() => remove(sel)}>
                Delete {sel.length === 1 ? "file" : `${sel.length} files`}
              </Button>
            </div>
          </div>
        ) : (
          <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{files.length} items</span>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="mx-5 mb-5 rounded-[10px] bg-paper-2 px-4 py-12 text-center shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:mx-6 sm:mb-6">
          <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">No files here</p>
          <p className="mt-1 text-[12.5px] text-mute">Upload a file or drop one on this page.</p>
        </div>
      ) : (
        <table className="w-full table-fixed text-left text-[13px]">
          <thead className="text-[12px]">
            <tr className="h-10 border-y border-line bg-paper-2/50">
              <th scope="col" className="w-11 pl-5 sm:pl-6">
                <input
                  type="checkbox"
                  aria-label="Select all files"
                  checked={allOn}
                  ref={(el) => {
                    if (el) el.indeterminate = sel.length > 0 && !allOn;
                  }}
                  onChange={() => setSel(allOn ? [] : rows.map((r) => r.id))}
                  className="h-4 w-4 cursor-pointer accent-[var(--color-brand)]"
                />
              </th>
              {head("name", "Name")}
              {head("owner", "Owner", "hidden w-[140px] md:table-cell")}
              {head("modified", "Edited", "hidden w-[120px] sm:table-cell")}
              {head("size", "Size", "hidden w-[84px] sm:table-cell")}
              <th scope="col" className="w-[80px] pr-4 sm:pr-5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((f) => {
              const on = sel.includes(f.id);
              const editing = edit?.id === f.id;
              return (
                <tr key={f.id} className={cx("group/row transition-[background-color] duration-150", on ? "bg-[color-mix(in_srgb,var(--color-brand)_6%,transparent)]" : "hover:bg-paper-2/70")}>
                  <td className="pl-5 sm:pl-6">
                    <input type="checkbox" aria-label={`Select ${f.name}`} checked={on} onChange={() => setSel((s) => (on ? s.filter((x) => x !== f.id) : [...s, f.id]))} className="h-4 w-4 cursor-pointer accent-[var(--color-brand)]" />
                  </td>
                  <td className="px-2 py-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-[8px]", f.kind === "folder" ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]" : "bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
                        <Icon d={PATHS[f.kind]} />
                      </span>
                      {editing ? (
                        <div className="min-w-0 flex-1">
                          <label htmlFor={`${uid}-r`} className="sr-only">
                            New name for {f.name}
                          </label>
                          <input
                            id={`${uid}-r`}
                            name="filename"
                            autoComplete="off"
                            autoFocus
                            value={edit.draft}
                            aria-invalid={!!edit.error}
                            aria-describedby={edit.error ? `${uid}-re` : undefined}
                            onChange={(e) => setEdit({ ...edit, draft: e.target.value, error: null })}
                            onFocus={(e) => {
                              const dot = e.currentTarget.value.lastIndexOf(".");
                              e.currentTarget.setSelectionRange(0, dot > 0 ? dot : e.currentTarget.value.length);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") save();
                              else if (e.key === "Escape") setEdit(null);
                            }}
                            onBlur={save}
                            className="h-8 w-full rounded-[7px] bg-paper px-2 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1.5px_var(--color-brand)] aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_var(--color-ink)] sm:text-[13px]"
                          />
                          {edit.error && (
                            <p id={`${uid}-re`} role="alert" className="mt-1 text-[11.5px] font-medium text-ink">
                              {edit.error}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="min-w-0">
                          <button type="button" onClick={() => onOpen?.(f)} className="block max-w-full truncate rounded-[4px] text-left text-[13.5px] font-medium tracking-[-0.005em] text-ink outline-none decoration-line underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
                            {f.name}
                          </button>
                          <p className="truncate text-[11.5px] text-mute md:hidden">
                            {f.owner}
                            <span className="sm:hidden"> · {date.format(new Date(f.modified))} · {bytes(f.size)}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="hidden truncate px-2 text-ink-2 md:table-cell">{f.owner}</td>
                  <td className="hidden px-2 tabular-nums text-ink-2 sm:table-cell">
                    <time dateTime={f.modified}>{date.format(new Date(f.modified))}</time>
                  </td>
                  <td className="hidden px-2 tabular-nums text-ink-2 sm:table-cell">{bytes(f.size)}</td>
                  <td className="pr-4 sm:pr-5">
                    <div className="flex justify-end gap-0.5 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover/row:opacity-100 max-sm:opacity-100 [@media(hover:none)]:opacity-100">
                      <button
                        type="button"
                        aria-label={`Rename ${f.name}`}
                        onClick={() => setEdit({ id: f.id, draft: f.name, error: null })}
                        className="grid h-8 w-8 place-items-center rounded-[7px] text-mute outline-none transition-[background-color,color,box-shadow,transform] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50"
                      >
                        <Icon d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${f.name}`}
                        onClick={() => remove([f.id])}
                        className="grid h-8 w-8 place-items-center rounded-[7px] text-mute outline-none transition-[background-color,color,box-shadow,transform] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50"
                      >
                        <Icon d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-3">
        {undo && (
          <div key={undo.label} className="aui231-in pointer-events-auto flex max-w-full items-center gap-3 rounded-[12px] bg-paper py-1.5 pl-3.5 pr-1.5 text-[13px] text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]">
            <span className="truncate">Deleted {undo.label}</span>
            <Button variant="outline" size="xs" onClick={restore}>
              Undo delete
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

export default FileTable;
