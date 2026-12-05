"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui232-in { from { opacity: 0; transform: translateX(10px) } to { opacity: 1; transform: none } }
.aui232-in { animation: aui232-in .35s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui232-in { animation: none } }
`;

export type BrowserKind = "folder" | "image" | "doc" | "sheet" | "video" | "archive";

export interface BrowserNode {
  id: string;
  name: string;
  kind: BrowserKind;
  /** Already formatted, e.g. "2.4 MB". */
  size?: string;
  /** Already formatted, e.g. "Edited 3 Dec". */
  modified?: string;
  children?: BrowserNode[];
}

export interface ColumnBrowserProps {
  items?: BrowserNode[];
  /** Name of the top level. */
  rootLabel?: string;
  /** Ids from the top down to open on mount. */
  defaultPath?: string[];
  onOpen?: (node: BrowserNode) => void;
  /** Called with the file when Copy link is pressed. Return a promise to show "Copied" when it resolves. */
  onCopyLink?: (node: BrowserNode) => void | Promise<void>;
  className?: string;
}

const PATHS: Record<BrowserKind, string> = {
  folder: "M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z",
  image: "M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM7.25 9.5a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0M4 17l5-5 4 4 2.5-2.5 4.5 4.5",
  doc: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M9 13h6M9 16.5h4",
  sheet: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M8.5 12h7v6h-7ZM8.5 15h7M12 12v6",
  video: "M5 6h8.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM15.5 10.5l5.5-3.5v10l-5.5-3.5",
  archive: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M9.5 5.5h2M11.5 8h2M9.5 10.5h2M10.5 13h2a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2.5a1 1 0 0 1 1-1Z",
};
const KIND: Record<BrowserKind, string> = { folder: "Folder", image: "Image", doc: "Document", sheet: "Spreadsheet", video: "Video", archive: "Archive" };

const ITEMS: BrowserNode[] = [
  { id: "clients", name: "Clients", kind: "folder", children: [
    { id: "kopi", name: "Kopi Senja", kind: "folder", children: [
      { id: "kopi-logo", name: "Logo final.png", kind: "image", size: "1.2 MB", modified: "Edited 2 Dec" },
      { id: "kopi-menu", name: "Menu board.pdf", kind: "doc", size: "4.8 MB", modified: "Edited 28 Nov" },
      { id: "kopi-quote", name: "Quote 2027.xlsx", kind: "sheet", size: "86 KB", modified: "Edited 3 Dec" },
    ] },
    { id: "laras", name: "Toko Laras", kind: "folder", children: [{ id: "laras-site", name: "Site export.zip", kind: "archive", size: "38 MB", modified: "Edited 19 Nov" }] },
  ] },
  { id: "brand", name: "Brand", kind: "folder", children: [
    { id: "brand-guide", name: "Guidelines.pdf", kind: "doc", size: "18 MB", modified: "Edited 4 Dec" },
    { id: "brand-reel", name: "Showreel.mp4", kind: "video", size: "212 MB", modified: "Edited 1 Dec" },
  ] },
  { id: "finance", name: "Finance", kind: "folder", children: [] },
  { id: "notes", name: "Meeting notes.doc", kind: "doc", size: "24 KB", modified: "Edited today" },
];

function Icon({ kind, className = "h-4 w-4" }: { kind: BrowserKind; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[kind]} />
    </svg>
  );
}

/**
 * Folders as columns, like a Mac Finder. Each click opens the next column to the right, a file shows a preview
 * with Open and Copy link, and the view scrolls to keep the newest column in sight. Arrow keys move up and down a
 * column, Right steps in and Left steps back. On a phone it shows one column at a time with a Back button.
 */
export function ColumnBrowser({ items = ITEMS, rootLabel = "Team files", defaultPath = ["clients", "kopi", "kopi-logo"], onOpen, onCopyLink, className }: ColumnBrowserProps) {
  const uid = useId();
  const [path, setPath] = useState(defaultPath);
  const [copied, setCopied] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Resolve the path into nodes, dropping anything that no longer exists.
  const nodes: BrowserNode[] = [];
  let level: BrowserNode[] | undefined = items;
  for (const id of path) {
    const n: BrowserNode | undefined = level?.find((x) => x.id === id);
    if (!n) break;
    nodes.push(n);
    level = n.children;
  }
  const columns: { list: BrowserNode[]; name: string }[] = [{ list: items, name: rootLabel }];
  nodes.forEach((n) => n.kind === "folder" && columns.push({ list: n.children ?? [], name: n.name }));
  const file = nodes.length && nodes[nodes.length - 1].kind !== "folder" ? nodes[nodes.length - 1] : null;

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
  }, [path]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const select = (col: number, id: string) => {
    setCopied(false);
    setPath([...nodes.slice(0, col).map((n) => n.id), id]);
  };
  const focusCol = (col: number) => setTimeout(() => document.getElementById(`${uid}-c${col}`)?.focus(), 0);

  const onKey = (e: KeyboardEvent, col: number) => {
    const list = columns[col].list;
    const at = list.findIndex((x) => x.id === nodes[col]?.id);
    const cur = list[at];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const next = list[Math.min(list.length - 1, Math.max(0, at + (e.key === "ArrowDown" ? 1 : -1)))] ?? list[0];
      if (next) select(col, next.id);
    } else if (e.key === "ArrowRight" && cur?.kind === "folder" && cur.children?.length) {
      select(col + 1, cur.children[0].id);
      focusCol(col + 1);
    } else if (e.key === "ArrowLeft" && col > 0) {
      setPath(nodes.slice(0, col).map((n) => n.id));
      focusCol(col - 1);
    } else if (e.key === "Enter" && cur && cur.kind !== "folder") onOpen?.(cur);
    else return;
    e.preventDefault();
  };

  const copy = async () => {
    if (!file) return;
    await onCopyLink?.(file);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };

  const last = columns.length - 1;
  const parentName = file ? columns[last].name : columns[last - 1]?.name;

  return (
    <section
      aria-label={rootLabel}
      className={cx("w-full overflow-hidden rounded-[14px] bg-paper", "shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}
    >
      <style href="asta-aui232" precedence="asta">
        {CSS}
      </style>
      {/* Breadcrumb on wide screens, a Back button on a phone. */}
      <div className="flex h-12 items-center gap-1 border-b border-line bg-paper-2/40 px-3 text-[13px] sm:px-4">
        {path.length > 0 && (
          <button
            type="button"
            onClick={() => setPath(path.slice(0, -1))}
            className="inline-flex h-8 items-center gap-1 rounded-[7px] pl-1.5 pr-2.5 font-medium text-ink outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 sm:hidden"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M10 3.5 5.5 8l4.5 4.5" />
            </svg>
            {parentName ?? rootLabel}
          </button>
        )}
        <nav aria-label="Path" className={cx("min-w-0 truncate text-mute", path.length > 0 && "max-sm:hidden")}>
          <button type="button" onClick={() => setPath([])} className="rounded-[4px] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
            {rootLabel}
          </button>
          {nodes.map((n, i) => (
            <span key={n.id}>
              <svg viewBox="0 0 12 12" aria-hidden className="mx-1 inline h-3 w-3 align-[-1px] text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m4.5 2.5 3.5 3.5-3.5 3.5" /></svg>
              <button type="button" aria-current={i === nodes.length - 1 ? "page" : undefined} onClick={() => setPath(path.slice(0, i + 1))} className="rounded-[4px] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-[current=page]:font-medium aria-[current=page]:text-ink">
                {n.name}
              </button>
            </span>
          ))}
        </nav>
      </div>

      <div ref={scroller} className="flex h-[320px] overflow-x-auto overscroll-x-contain">
        {columns.map((c, col) => (
          <div
            key={`${col}-${c.name}`}
            id={`${uid}-c${col}`}
            role="listbox"
            aria-label={c.name}
            tabIndex={0}
            aria-activedescendant={nodes[col] ? `${uid}-${nodes[col].id}` : undefined}
            onKeyDown={(e) => onKey(e, col)}
            className={cx(
              "aui232-in w-[216px] shrink-0 overflow-y-auto overscroll-contain border-r border-line p-2 outline-none focus-visible:bg-[color-mix(in_srgb,var(--color-brand)_3%,transparent)] focus-visible:shadow-[inset_0_0_0_2px_color-mix(in_srgb,var(--color-brand)_45%,transparent)]",
              (col !== last || file) && "max-sm:hidden",
              "max-sm:w-full max-sm:border-r-0",
            )}
          >
            {c.list.length === 0 && <p className="m-1 rounded-[10px] bg-paper-2 px-3 py-8 text-center text-[12.5px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">This folder is empty</p>}
            {c.list.map((n) => {
              const on = nodes[col]?.id === n.id;
              const deeper = on && col < nodes.length - 1;
              return (
                <div
                  key={n.id}
                  id={`${uid}-${n.id}`}
                  role="option"
                  aria-selected={on}
                  onClick={() => select(col, n.id)}
                  onDoubleClick={() => n.kind !== "folder" && onOpen?.(n)}
                  className={cx(
                    "flex h-9 cursor-default items-center gap-2.5 rounded-[8px] px-2.5 text-[13px] transition-[background-color,color,box-shadow] duration-150",
                    on && !deeper && "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_22%,transparent)]",
                    deeper && "bg-paper font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_#fff]",
                    !on && "text-ink-2 hover:bg-paper-2/70 hover:text-ink",
                  )}
                >
                  <Icon kind={n.kind} className={cx("h-4 w-4 shrink-0", n.kind === "folder" || (on && !deeper) ? "text-brand" : "text-mute")} />
                  <span className="min-w-0 flex-1 truncate">{n.name}</span>
                  {n.kind === "folder" && (
                    <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m4.5 2.5 3.5 3.5-3.5 3.5" />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        {file && (
          <aside key={file.id} aria-label={`${file.name} details`} className="aui232-in flex w-[260px] shrink-0 flex-col items-center p-5 text-center max-sm:w-full sm:p-6">
            <span className="grid h-24 w-full max-w-[200px] place-items-center rounded-[10px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <Icon kind={file.kind} className="h-9 w-9" />
            </span>
            <p className="mt-4 max-w-full text-balance break-words text-[14px] font-medium tracking-[-0.01em] text-ink">{file.name}</p>
            <p className="mt-1 text-[12px] tabular-nums text-mute">
              {KIND[file.kind]}
              {file.size && ` · ${file.size}`}
            </p>
            {file.modified && <p className="text-[12px] tabular-nums text-mute">{file.modified}</p>}
            <div className="mt-4 flex w-full gap-2">
              <Button variant="solid" size="sm" className="flex-1" onClick={() => onOpen?.(file)}>
                Open file
              </Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={copy}>
                <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
              </Button>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}

export default ColumnBrowser;
