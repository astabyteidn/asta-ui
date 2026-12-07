"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui172-in { from { opacity: 0; transform: translateY(-3px) } to { opacity: 1; transform: none } }
.aui172-in { animation: aui172-in .3s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui172-in { animation: none } .aui172 * { transition: none !important } }
`;

export interface PickerFolder {
  id: string;
  name: string;
  children?: PickerFolder[];
  /** Can't be picked, e.g. a folder you don't have edit access to. */
  locked?: boolean;
}

export interface FolderPickerTreeProps {
  folders?: PickerFolder[];
  /** What's being moved, shown in the heading, e.g. "Q4 report.pdf". */
  itemName?: string;
  /** The folder the item is in now. It's marked and can't be picked. */
  currentId?: string;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (id: string) => void;
  /** Called with the picked folder when the move button is pressed. */
  onConfirm?: (id: string) => void;
  /** Called by Cancel and Escape. */
  onCancel?: () => void;
  /** Folder ids open on mount. */
  defaultOpen?: string[];
  className?: string;
}

const FOLDERS: PickerFolder[] = [
  { id: "team", name: "Team", children: [
    { id: "design", name: "Design", children: [{ id: "brand", name: "Brand" }, { id: "ui", name: "Product UI" }] },
    { id: "finance", name: "Finance", children: [{ id: "invoices", name: "Invoices" }, { id: "reports", name: "Reports" }, { id: "payroll", name: "Payroll", locked: true }] },
    { id: "marketing", name: "Marketing", children: [{ id: "campaigns", name: "Campaigns" }] },
  ] },
  { id: "personal", name: "My files", children: [{ id: "drafts", name: "Drafts" }] },
];

interface Row {
  f: PickerFolder;
  depth: number;
  parent: string | null;
}

function index(list: PickerFolder[], parent: string | null = null, depth = 0, map = new Map<string, { f: PickerFolder; parent: string | null; depth: number }>()) {
  for (const f of list) {
    map.set(f.id, { f, parent, depth });
    if (f.children) index(f.children, f.id, depth + 1, map);
  }
  return map;
}

function Highlight({ text, q }: { text: string; q: string }): ReactNode {
  const at = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[3px] bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] font-medium text-ink">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

/**
 * The "Move to…" picker: a folder tree with search. Typing filters to matching folders and opens their parents,
 * the folder the item is already in is marked Current, locked folders say so, and the button names the folder
 * it will move to. Tree keys work, Escape cancels.
 */
export function FolderPickerTree({
  folders = FOLDERS,
  itemName = "Q4 report.pdf",
  currentId = "reports",
  value,
  defaultValue = null,
  onChange,
  onConfirm,
  onCancel,
  defaultOpen = ["team", "finance"],
  className,
}: FolderPickerTreeProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(() => new Set(defaultOpen));
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const picked = value === undefined ? inner : value;
  const map = index(folders);

  // While searching, show matches and their parents, all opened.
  const query = q.trim().toLowerCase();
  let keep: Set<string> | null = null;
  if (query) {
    keep = new Set();
    for (const [id, n] of map) {
      if (!n.f.name.toLowerCase().includes(query)) continue;
      let cur: string | null = id;
      while (cur) {
        keep.add(cur);
        cur = map.get(cur)?.parent ?? null;
      }
    }
  }
  const isOpen = (id: string) => (keep ? keep.has(id) : open.has(id));

  const rows: Row[] = [];
  const walk = (list: PickerFolder[], depth: number, parent: string | null) => {
    for (const f of list) {
      if (keep && !keep.has(f.id)) continue;
      rows.push({ f, depth, parent });
      if (f.children && isOpen(f.id)) walk(f.children, depth + 1, f.id);
    }
  };
  walk(folders, 0, null);
  const active = focus && rows.some((r) => r.f.id === focus) ? focus : (rows.find((r) => r.f.id === picked)?.f.id ?? rows[0]?.f.id);

  const toggle = (id: string, to?: boolean) =>
    setOpen((o) => {
      const n = new Set(o);
      if (to ?? !n.has(id)) n.add(id);
      else n.delete(id);
      return n;
    });
  const pickable = (f: PickerFolder) => !f.locked && f.id !== currentId;
  const pick = (f: PickerFolder) => {
    if (!pickable(f)) return;
    if (value === undefined) setInner(f.id);
    onChange?.(f.id);
  };
  const move = (id: string) => {
    setFocus(id);
    box.current?.querySelector<HTMLElement>(`[data-id="${id.replace(/["\\]/g, "\\$&")}"]`)?.focus();
  };

  const onKey = (e: KeyboardEvent, r: Row, i: number) => {
    const k = e.key;
    const kids = !!r.f.children?.length;
    if (k === "ArrowDown" && rows[i + 1]) move(rows[i + 1].f.id);
    else if (k === "ArrowUp" && rows[i - 1]) move(rows[i - 1].f.id);
    else if (k === "Home" && rows[0]) move(rows[0].f.id);
    else if (k === "End" && rows.length) move(rows[rows.length - 1].f.id);
    else if (k === "ArrowRight" && kids) {
      if (!isOpen(r.f.id)) toggle(r.f.id, true);
      else if (rows[i + 1]) move(rows[i + 1].f.id);
    } else if (k === "ArrowLeft") {
      if (kids && isOpen(r.f.id) && !keep) toggle(r.f.id, false);
      else if (r.parent) move(r.parent);
    } else if (k === "Enter" || k === " ") pick(r.f);
    else return;
    e.preventDefault();
  };

  const target = picked ? map.get(picked)?.f : undefined;

  return (
    <section
      aria-labelledby={`${uid}-t`}
      onKeyDown={(e) => {
        if (e.key === "Escape" && onCancel) {
          e.preventDefault();
          onCancel();
        }
      }}
      className={cx(
        "aui172 flex w-full max-w-[440px] flex-col rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui172" precedence="asta">
        {CSS}
      </style>
      <div className="px-5 pb-4 pt-5">
        <h3 id={`${uid}-t`} className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">
          Move “{itemName}”
        </h3>
        <p className="mt-0.5 text-[13px] text-mute">Pick a folder you can edit.</p>
        <label htmlFor={`${uid}-q`} className="sr-only">
          Search folders
        </label>
        <div className="relative mt-4">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="10.75" cy="10.75" r="6.75" />
            <path d="m15.75 15.75 4.75 4.75" />
          </svg>
          <input
            id={`${uid}-q`}
            type="search"
            name="folder-search"
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && rows[0]) {
                e.preventDefault();
                move(active ?? rows[0].f.id);
              }
            }}
            placeholder="Invoices"
            className="h-10 w-full rounded-[9px] bg-paper pl-8 pr-3 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] transition-shadow duration-200 placeholder:text-mute focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] sm:text-[13.5px]"
          />
        </div>
      </div>

      <div ref={box} role="tree" aria-label="Folders" className="mx-3 max-h-[260px] min-h-[180px] overflow-y-auto overscroll-contain rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {rows.length === 0 && (
          <p className="px-3 py-8 text-center text-[13px] text-mute">
            No folders match “{q.trim()}”. Check the spelling or clear the search.
          </p>
        )}
        {rows.map((r, i) => {
          const f = r.f;
          const kids = !!f.children?.length;
          const opened = kids && isOpen(f.id);
          const sel = picked === f.id;
          const current = f.id === currentId;
          return (
            <div
              key={f.id}
              data-id={f.id}
              role="treeitem"
              aria-level={r.depth + 1}
              aria-expanded={kids ? opened : undefined}
              aria-selected={sel}
              aria-disabled={!pickable(f) || undefined}
              tabIndex={f.id === active ? 0 : -1}
              onFocus={() => setFocus(f.id)}
              onKeyDown={(e) => onKey(e, r, i)}
              onClick={() => {
                setFocus(f.id);
                pick(f);
              }}
              className={cx(
                "aui172-in group/row relative flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] pr-2 text-[13.5px] outline-none transition-[background-color] duration-150 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50",
                sel ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper/60",
                !pickable(f) && "cursor-not-allowed",
              )}
              style={{ paddingLeft: 4 + r.depth * 18 }}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={(e) => {
                  e.stopPropagation();
                  if (kids && !keep) toggle(f.id);
                }}
                className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-[6px] text-mute hover:text-ink", !kids && "invisible")}
              >
                <svg viewBox="0 0 24 24" className="h-2.5 w-2.5 transition-transform duration-200" style={{ transform: `rotate(${opened ? 90 : 0}deg)`, transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </button>
              <svg viewBox="0 0 16 16" className={cx("h-4 w-4 shrink-0", sel ? "text-brand" : "text-mute")} fill={sel ? "currentColor" : "none"} fillOpacity={0.15} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
                <path d="M2 4.5c0-.6.4-1 1-1h3l1.5 1.5H13c.6 0 1 .4 1 1V12c0 .6-.4 1-1 1H3c-.6 0-1-.4-1-1z" />
              </svg>
              <span className={cx("min-w-0 flex-1 truncate", pickable(f) ? "text-ink" : "text-mute", sel && "font-medium")}>
                <Highlight text={f.name} q={q.trim()} />
              </span>
              {current && <span className="shrink-0 rounded-[6px] bg-paper px-1.5 py-0.5 text-[11px] font-medium text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">Current</span>}
              {f.locked && (
                <span className="flex shrink-0 items-center gap-1 text-[11.5px] text-mute">
                  <svg strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden>
                    <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" />
                    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                    <path d="M12 14.75v2" />
                  </svg>
                  View only
                </span>
              )}
              {sel && (
                <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m3.5 8.5 3 3 6-7" />
                </svg>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-2 px-5 pb-5 pt-4">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button variant="solid" disabled={!target} onClick={() => target && onConfirm?.(target.id)} className="min-w-0 max-w-[240px]">
          <span className="truncate">{target ? `Move to ${target.name}` : "Pick a folder"}</span>
        </Button>
      </div>
    </section>
  );
}

export default FolderPickerTree;
