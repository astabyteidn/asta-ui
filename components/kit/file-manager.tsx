"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Breadcrumb } from "@/components/kit/breadcrumb";
import { Button } from "@/components/kit/button";
import { FileCard } from "@/components/kit/file-card";
import { Input } from "@/components/kit/input";
import { Meter } from "@/components/kit/meter";
import { SegmentedControl } from "@/components/kit/segmented-control";
import { TreeView, type TreeViewNode } from "@/components/kit/tree-view";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes asta-fm-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes asta-fm-bar { from { opacity: 0; transform: translateY(28px) scale(.97) } }
@media (prefers-reduced-motion: reduce) { .asta-fm-a { animation: none !important } }`;

export interface FileItem {
  id: string;
  name: string;
  kind: "folder" | "image" | "doc" | "sheet" | "video" | "archive";
  /** The folder it sits in. Omit for the root. */
  parent?: string;
  /** Bytes. Folders add up their contents. */
  size?: number;
  /** Already formatted, e.g. "Edited 2 h ago". */
  modified?: string;
  /** Image URL for the preview. */
  thumbnail?: string;
  starred?: boolean;
}

export interface FileManagerProps {
  items: FileItem[];
  /** Name of the root folder. */
  rootLabel?: string;
  /** Storage limit in bytes. Shows a meter in the sidebar. */
  quota?: number;
  defaultView?: "grid" | "list";
  /** Called with the ids that were deleted. */
  onDelete?: (ids: string[]) => void;
  onOpenFile?: (item: FileItem) => void;
  /** Extra buttons in the toolbar, e.g. Upload. */
  actions?: ReactNode;
  className?: string;
}

const ROOT = "__root";
const GRID = "grid @min-[640px]:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]";

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  const u = ["KB", "MB", "GB", "TB"];
  let i = -1;
  do {
    n /= 1024;
    i++;
  } while (n >= 1024 && i < u.length - 1);
  return `${n >= 100 ? Math.round(n) : n.toFixed(1)} ${u[i]}`;
}

const PATHS: Record<FileItem["kind"], string> = {
  folder: "M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z",
  image: "M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM7.25 9.5a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0M4 17l5-5 4 4 2.5-2.5 4.5 4.5",
  doc: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M9 13h6M9 16.5h4",
  sheet: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M8.5 12h7v6h-7ZM8.5 15h7M12 12v6",
  video: "M5 6h8.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM15.5 10.5l5.5-3.5v10l-5.5-3.5",
  archive: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M9.5 5.5h2M11.5 8h2M9.5 10.5h2M10.5 13h2a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2.5a1 1 0 0 1 1-1Z",
};
export const FileKindIcon = ({ kind, className = "h-4 w-4" }: { kind: FileItem["kind"]; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={PATHS[kind]} />
  </svg>
);

/**
 * A file browser: folders in a tree on the left, the open folder as a grid or a list, a breadcrumb, search and a
 * storage meter. Folders open on click; files select on click, and the selection bar can star or delete them,
 * which the storage meter follows. The bar rises from the bottom edge. Under 640px of container width the tree folds away and the breadcrumb leads.
 */
export function FileManager({ items: initial, rootLabel = "My files", quota, defaultView = "grid", onDelete, onOpenFile, actions, className }: FileManagerProps) {
  const [items, setItems] = useState(initial);
  const [folder, setFolder] = useState<string>(ROOT);
  const [view, setView] = useState<"grid" | "list">(defaultView);
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<string[]>([ROOT]);

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const sizeOf = useMemo(() => {
    const memo = new Map<string, number>();
    const walk = (id: string): number => {
      if (memo.has(id)) return memo.get(id)!;
      const it = byId.get(id);
      const n = it?.kind === "folder" ? items.filter((c) => c.parent === id).reduce((a, c) => a + walk(c.id), 0) : (it?.size ?? 0);
      memo.set(id, n);
      return n;
    };
    return walk;
  }, [byId, items]);
  const used = items.filter((i) => i.kind !== "folder").reduce((a, i) => a + (i.size ?? 0), 0);

  const parentOf = (i: FileItem) => i.parent ?? ROOT;
  const q = query.trim().toLowerCase();
  const shown = (q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items.filter((i) => parentOf(i) === folder)).sort(
    (a, b) => Number(b.kind === "folder") - Number(a.kind === "folder") || a.name.localeCompare(b.name),
  );

  const trail: { id: string; label: string }[] = [];
  for (let f = byId.get(folder); f; f = f.parent ? byId.get(f.parent) : undefined) trail.unshift({ id: f.id, label: f.name });
  trail.unshift({ id: ROOT, label: rootLabel });

  const tree = useMemo(() => {
    const build = (pid: string): TreeViewNode[] =>
      items
        .filter((i) => i.kind === "folder" && (i.parent ?? ROOT) === pid)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((f) => {
          const children = build(f.id);
          return { id: f.id, label: f.name, icon: <FileKindIcon kind="folder" />, children: children.length ? children : undefined };
        });
    return [{ id: ROOT, label: rootLabel, icon: <FileKindIcon kind="folder" />, children: build(ROOT) }];
  }, [items, rootLabel]);

  const go = (id: string) => {
    setFolder(id);
    setSel([]);
    setQuery("");
    // Open every folder on the way, so the tree shows where you are.
    const open = new Set(expanded);
    for (let f = byId.get(id); f; f = f.parent ? byId.get(f.parent) : undefined) open.add(f.parent ?? ROOT);
    setExpanded([...open]);
  };
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const remove = () => {
    const gone = new Set(sel);
    // Deleting a folder takes everything inside it.
    let grew = true;
    while (grew) {
      grew = false;
      for (const i of items) if (i.parent && gone.has(i.parent) && !gone.has(i.id)) {
          gone.add(i.id);
          grew = true;
        }
    }
    setItems((l) => l.filter((i) => !gone.has(i.id)));
    onDelete?.([...gone]);
    setSel([]);
  };
  const allStarred = sel.length > 0 && sel.every((id) => byId.get(id)?.starred);
  const star = () => setItems((l) => l.map((i) => (sel.includes(i.id) ? { ...i, starred: !allStarred } : i)));

  const count = (id: string) => items.filter((c) => c.parent === id).length;
  const folders = shown.filter((i) => i.kind === "folder");
  const meta = (i: FileItem) => (i.kind === "folder" ? `${count(i.id)} items, ${formatBytes(sizeOf(i.id))}` : [i.modified, i.size ? formatBytes(i.size) : null].filter(Boolean).join(", "));

  return (
    <div className={cx("@container w-full overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]", className)}>
      <style href="asta-file-manager" precedence="asta">{KEYFRAMES}</style>
      <div className="flex min-h-[520px] @min-[640px]:grid @min-[640px]:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <aside className="hidden flex-col gap-4 border-r border-ink/8 bg-[color-mix(in_srgb,var(--color-paper-2)_60%,var(--color-paper))] p-3 @min-[640px]:flex">
          <TreeView nodes={tree} label="Folders" selected={folder} onSelect={(id) => go(id)} expanded={expanded} onExpandedChange={setExpanded} />
          {quota && (
            <div className="mt-auto rounded-[10px] bg-paper p-3 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05)]">
              <Meter label="Storage" value={used} max={quota} format={formatBytes} size="sm" />
            </div>
          )}
        </aside>

        {/* Main */}
        <section aria-label={trail[trail.length - 1].label} className="relative flex min-w-0 flex-1 flex-col">
          <div className="flex flex-col gap-3 p-3 pb-2 @min-[640px]:p-4 @min-[640px]:pb-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-0 flex-1">
                {q ? (
                  <p className="text-[13.5px] text-mute">
                    {shown.length} result{shown.length === 1 ? "" : "s"} for “<span className="text-ink">{query}</span>”
                  </p>
                ) : (
                  <Breadcrumb items={trail.map((t, i) => (i === trail.length - 1 ? { label: t.label } : { label: t.label, onClick: () => go(t.id) }))} />
                )}
              </div>
              {actions}
            </div>
            <div className="flex items-center gap-2">
              <Input
                size="sm"
                type="search"
                name="q"
                autoComplete="off"
                clearable
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSel([]);
                }}
                placeholder="Search all files…"
                aria-label="Search all files"
                className="min-w-0 flex-1 !text-[16px] sm:!text-[13.5px]"
                iconLeft={
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <circle cx="10.75" cy="10.75" r="6.75" />
                    <path d="m15.75 15.75 4.75 4.75" />
                  </svg>
                }
              />
              <SegmentedControl
                size="sm"
                label="View"
                value={view}
                onChange={(v) => setView(v as "grid" | "list")}
                segments={[
                  {
                    value: "grid",
                    label: <span className="sr-only">Grid</span>,
                    icon: (
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5" />
                        <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5" />
                        <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5" />
                        <rect x="14" y="14" width="6.5" height="6.5" rx="1.5" />
                      </svg>
                    ),
                  },
                  {
                    value: "list",
                    label: <span className="sr-only">List</span>,
                    icon: (
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M8.5 6H20" />
                        <path d="M8.5 12H20" />
                        <path d="M8.5 18H20" />
                        <path d="M4 6h.01" />
                        <path d="M4 12h.01" />
                        <path d="M4 18h.01" />
                      </svg>
                    ),
                  },
                ]}
              />
            </div>
          </div>

          <div key={folder + view + (q ? "q" : "")} className="asta-fm-a min-h-0 flex-1 animate-[asta-fm-in_.35s_cubic-bezier(.16,1,.3,1)_both] overflow-y-auto px-3 pb-16 pt-1 @min-[640px]:px-4">
            {shown.length === 0 ? (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-1 text-center">
                <p className="text-[14px] font-medium">{q ? "No files match" : "This folder is empty"}</p>
                <p className="text-[12.5px] text-mute">{q ? "Try another name." : "Drop files here or use Upload."}</p>
              </div>
            ) : (
              <>
              {view === "grid" && folders.length > 0 && (
                <ul className={cx(GRID, "mb-4 gap-2.5")}>
                  {folders.map((i) => (
                    <li key={i.id}>
                      <button
                        type="button"
                        onClick={() => go(i.id)}
                        className="group/fold flex h-14 w-full items-center gap-3 rounded-xl bg-paper px-2.5 text-left outline-none shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05)] transition-[background-color,scale] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_4%,var(--color-paper))] active:scale-[.98] focus-visible:ring-2 focus-visible:ring-brand/50"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--color-brand)_13%,transparent)] text-brand">
                          <FileKindIcon kind="folder" className="h-5 w-5 fill-current/25 transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] group-hover/fold:-translate-y-0.5" />
                        </span>
                        <span className="min-w-0">
                          <span title={i.name} className="block truncate text-[14px] font-medium tracking-[-0.01em]">
                            {i.name}
                          </span>
                          <span className="block truncate text-[12.5px] tabular-nums text-mute">{count(i.id)} items</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <ul className={cx(view === "grid" ? cx(GRID, "grid-cols-2 gap-3") : "flex flex-col gap-0.5")}>
                {(view === "grid" ? shown.filter((i) => i.kind !== "folder") : shown).map((i) => (
                  <li key={i.id}>
                    <FileCard
                      view={view}
                      title={i.name}
                      meta={meta(i)}
                      icon={<FileKindIcon kind={i.kind} />}
                      thumbnail={i.kind === "folder" ? <FolderThumb /> : (i.thumbnail ?? <KindThumb kind={i.kind} />)}
                      selected={sel.includes(i.id)}
                      starred={!!i.starred}
                      onStarChange={(on) => setItems((l) => l.map((x) => (x.id === i.id ? { ...x, starred: on } : x)))}
                      onOpen={() => {
                        if (i.kind === "folder") return go(i.id);
                        toggle(i.id);
                        onOpenFile?.(i);
                      }}
                    />
                  </li>
                ))}
              </ul>
              </>
            )}
          </div>

          {sel.length > 0 && (
            <div role="toolbar" aria-label="Selection" className="asta-fm-a absolute inset-x-3 bottom-3 flex animate-[asta-fm-bar_.35s_cubic-bezier(.16,1,.3,1)_both] items-center gap-1 rounded-xl bg-paper py-1.5 pl-3 pr-1.5 text-[13px] shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_16px_36px_-12px_rgb(0_0_0/0.45)] @min-[640px]:inset-x-4">
              <span className="flex h-6 min-w-6 items-center justify-center rounded-md bg-brand px-1.5 text-[12.5px] font-medium tabular-nums text-on-brand">{sel.length}</span>
              <span className="ml-1.5 mr-auto truncate tabular-nums">
                selected<span className="text-mute">, {formatBytes(sel.reduce((a, id) => a + sizeOf(id), 0))}</span>
              </span>
              <Button size="sm" variant="ghost" onClick={star}>
                {allStarred ? "Unstar" : "Star"}
              </Button>
              <Button size="sm" variant="outline" onClick={remove}>
                Delete
              </Button>
              <Button size="sm" variant="ghost" iconOnly aria-label="Clear selection" onClick={() => setSel([])}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m6 6 12 12" />
                  <path d="M18 6 6 18" />
                </svg>
              </Button>
            </div>
          )}
          {quota && (
            <div className="px-3 pb-3 @min-[640px]:hidden">
              <Meter label="Storage" value={used} max={quota} format={formatBytes} size="sm" />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function FolderThumb() {
  return (
    <span className="absolute inset-0 grid place-items-center bg-[color-mix(in_srgb,var(--color-brand)_10%,var(--color-paper-2))] text-brand">
      <FileKindIcon kind="folder" className="h-[45%] w-[45%] fill-current/25" />
    </span>
  );
}

function KindThumb({ kind }: { kind: FileItem["kind"] }) {
  return (
    <span className="absolute inset-0 grid place-items-center text-mute">
      <FileKindIcon kind={kind} className="h-[34%] w-[34%]" />
    </span>
  );
}

export default FileManager;
