"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes asta-tree-in { from { opacity: 0; transform: translate(-6px, -3px) } }
@keyframes asta-tree-guide { from { transform: scaleY(0) } }`;

export interface TreeViewNode {
  id: string;
  label: string;
  /** Replaces the default folder or file icon. */
  icon?: ReactNode;
  /** Muted text on the right, e.g. a size or a count. */
  meta?: string;
  /** Present (even empty) = a folder. */
  children?: TreeViewNode[];
  disabled?: boolean;
}

export interface TreeViewProps {
  nodes: TreeViewNode[];
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string, node: TreeViewNode) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** Accessible name for the tree. */
  label?: string;
  className?: string;
}

interface Row {
  node: TreeViewNode;
  level: number;
  parent: string | null;
}

const isFolder = (n: TreeViewNode) => n.children !== undefined;

function FolderIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" fillOpacity={0.16} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {open ? <path d="M4 18V6.5A1.5 1.5 0 0 1 5.5 5h3.75l2 2.5H17A1.5 1.5 0 0 1 18.5 9v1.5M4 18l2.4-6.4a1.5 1.5 0 0 1 1.4-1.1h12a1 1 0 0 1 .95 1.3L18.8 18a1.5 1.5 0 0 1-1.4 1H5a1 1 0 0 1-1-1Z" /> : <path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z" />}
    </svg>
  );
}
function FileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8Z" />
      <path d="M14 3v3.5A1.5 1.5 0 0 0 15.5 8H19" />
    </svg>
  );
}

/**
 * Nested folders and files. Click a row to select it, or a folder to open it too. The chevron turns, a guide
 * line grows down and the children unfold along it. The guide next to the selected row is blue. Full WAI-ARIA tree keys: Up/Down, Right to open or step in, Left to close or step
 * out, Home/End, `*` to open siblings, Enter/Space to select, and type-ahead on labels.
 */
export function TreeView({ nodes, selected, defaultSelected = null, onSelect, expanded, defaultExpanded = [], onExpandedChange, label, className }: TreeViewProps) {
  const [innerSel, setInnerSel] = useState<string | null>(defaultSelected);
  const [innerExp, setInnerExp] = useState<string[]>(defaultExpanded);
  const sel = selected !== undefined ? selected : innerSel;
  const exp = useMemo(() => new Set(expanded ?? innerExp), [expanded, innerExp]);
  // Folders opened by the user: only their children animate in, not the first render.
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const [focusId, setFocusId] = useState<string | null>(null);
  const refs = useRef(new Map<string, HTMLLIElement>());
  const tree = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  // Every node by id, with its parent and depth.
  const index = useMemo(() => {
    const m = new Map<string, Row>();
    const walk = (list: TreeViewNode[], level: number, parent: string | null) => {
      for (const n of list) {
        m.set(n.id, { node: n, level, parent });
        if (n.children) walk(n.children, level + 1, n.id);
      }
    };
    walk(nodes, 1, null);
    return m;
  }, [nodes]);

  // What's on screen, top to bottom.
  const visible = useMemo(() => {
    const out: Row[] = [];
    const walk = (list: TreeViewNode[], level: number, parent: string | null) => {
      for (const n of list) {
        out.push({ node: n, level, parent });
        if (n.children && exp.has(n.id)) walk(n.children, level + 1, n.id);
      }
    };
    walk(nodes, 1, null);
    return out;
  }, [nodes, exp]);

  // The one row in the tab order: the focused one if still on screen, else the selection, else the first row.
  const visibleIds = new Set(visible.map((r) => r.node.id));
  const tabId = focusId && visibleIds.has(focusId) ? focusId : sel && visibleIds.has(sel) ? sel : (visible[0]?.node.id ?? null);

  const setExp = (next: Set<string>) => {
    const ids = [...next];
    if (expanded === undefined) setInnerExp(ids);
    onExpandedChange?.(ids);
  };

  const isAncestor = (id: string, of: string | null) => {
    for (let p = of ? index.get(of)?.parent : null; p; p = index.get(p)?.parent) if (p === id) return true;
    return false;
  };

  const toggle = (id: string, open = !exp.has(id)) => {
    if (open === exp.has(id)) return;
    const next = new Set(exp);
    if (open) {
      next.add(id);
      setOpened((o) => (o.has(id) ? o : new Set(o).add(id)));
    } else {
      next.delete(id);
      // Closing a folder that hides the focused row moves focus up to the folder.
      if (isAncestor(id, focusId)) setFocusId(id);
    }
    setExp(next);
  };

  const choose = (n: TreeViewNode) => {
    if (n.disabled) return;
    if (selected === undefined) setInnerSel(n.id);
    onSelect?.(n.id, n);
  };

  const focus = (id: string | undefined | null) => {
    if (!id) return;
    setFocusId(id);
    refs.current.get(id)?.focus();
  };

  // Keep DOM focus on the focused row when it moves while the tree has focus (e.g. after collapsing a parent).
  useEffect(() => {
    if (!focusId || !tree.current?.contains(document.activeElement)) return;
    const el = refs.current.get(focusId);
    if (el && document.activeElement !== el) el.focus();
  }, [focusId, visible]);

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const i = visible.findIndex((r) => r.node.id === tabId);
    const row = visible[i];
    if (!row) return;
    const n = row.node;
    let handled = true;
    switch (e.key) {
      case "ArrowDown":
        focus(visible[i + 1]?.node.id);
        break;
      case "ArrowUp":
        focus(visible[i - 1]?.node.id);
        break;
      case "Home":
        focus(visible[0]?.node.id);
        break;
      case "End":
        focus(visible[visible.length - 1]?.node.id);
        break;
      case "ArrowRight":
        if (isFolder(n) && !n.disabled) {
          if (!exp.has(n.id)) toggle(n.id, true);
          else if (n.children!.length) focus(n.children![0].id);
        }
        break;
      case "ArrowLeft":
        if (isFolder(n) && exp.has(n.id)) toggle(n.id, false);
        else focus(row.parent);
        break;
      case "Enter":
        choose(n);
        if (isFolder(n) && !n.disabled) toggle(n.id);
        break;
      case " ":
        choose(n);
        break;
      case "*": {
        const siblings = row.parent ? index.get(row.parent)!.node.children! : nodes;
        const next = new Set(exp);
        const fresh: string[] = [];
        for (const s of siblings)
          if (isFolder(s) && !s.disabled && !next.has(s.id)) {
            next.add(s.id);
            fresh.push(s.id);
          }
        if (fresh.length) {
          setOpened((o) => new Set([...o, ...fresh]));
          setExp(next);
        }
        break;
      }
      default:
        handled = false;
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const t = typed.current;
          t.text = e.timeStamp - t.at > 600 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
          t.at = e.timeStamp;
          const start = t.text.length === 1 ? i + 1 : i;
          const order = [...visible.slice(start), ...visible.slice(0, start)];
          const hit = order.find((r) => r.node.label.toLowerCase().startsWith(t.text));
          if (hit) {
            focus(hit.node.id);
            handled = true;
          }
        }
    }
    if (handled) e.preventDefault();
  };

  const renderList = (list: TreeViewNode[], level: number, parent: string | null): ReactNode =>
    list.map((n, k) => {
      const folder = isFolder(n);
      const open = folder && exp.has(n.id);
      const isSel = sel === n.id;
      const animate = parent !== null && opened.has(parent);
      return (
        <li
          key={n.id}
          ref={(el) => {
            if (el) refs.current.set(n.id, el);
            else refs.current.delete(n.id);
          }}
          role="treeitem"
          tabIndex={tabId === n.id ? 0 : -1}
          aria-level={level}
          aria-setsize={list.length}
          aria-posinset={k + 1}
          aria-expanded={folder ? open : undefined}
          aria-selected={isSel}
          aria-disabled={n.disabled || undefined}
          onFocus={(e) => {
            if (e.target === e.currentTarget) setFocusId(n.id);
          }}
          className={cx(
            "outline-none [&:focus-visible>div:first-child]:ring-2 [&:focus-visible>div:first-child]:ring-inset [&:focus-visible>div:first-child]:ring-brand/50",
            animate && "animate-[asta-tree-in_.32s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:animate-none",
          )}
          style={animate ? { animationDelay: `${Math.min(k, 8) * 30}ms` } : undefined}
        >
          <div
            data-selected={isSel || undefined}
            onClick={() => {
              if (n.disabled) return;
              focus(n.id);
              choose(n);
              if (folder) toggle(n.id);
            }}
            style={{ paddingLeft: 8 + (level - 1) * 18 }}
            className={cx(
              "group/row flex h-8 select-none items-center gap-2 rounded-lg pr-2.5 text-[13.5px] transition-colors duration-150 pointer-coarse:h-11",
              n.disabled ? "cursor-not-allowed text-mute opacity-50" : "cursor-pointer",
              isSel
                ? "bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] font-medium text-ink"
                : !n.disabled && "text-ink-2 hover:bg-ink/6 hover:text-ink active:bg-ink/8",
            )}
          >
            <span
              aria-hidden
              onClick={(e) => {
                // The chevron toggles without selecting.
                if (!folder || n.disabled) return;
                e.stopPropagation();
                focus(n.id);
                toggle(n.id);
              }}
              className="grid h-4 w-4 shrink-0 place-items-center text-mute"
            >
              {folder && (
                <svg viewBox="0 0 24 24" className={cx("h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none", open && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              )}
            </span>
            <span className={cx("inline-flex h-4 w-4 shrink-0 transition-colors [&_svg]:h-4 [&_svg]:w-4", isSel ? "text-brand" : open ? "text-ink-2" : "text-mute group-hover/row:text-ink-2")}>{n.icon ?? (folder ? <FolderIcon open={open} /> : <FileIcon />)}</span>
            <span className="flex-1 truncate">{n.label}</span>
            {n.meta && <span className="shrink-0 text-[12px] font-normal tabular-nums text-mute">{n.meta}</span>}
          </div>
          {open && n.children!.length > 0 && (
            <ul
              role="group"
              className={cx(
                "relative flex flex-col gap-px pt-px before:absolute before:inset-y-0.5 before:left-[var(--guide)] before:w-px before:origin-top before:rounded-full",
                n.children!.some((c) => c.id === sel) ? "before:bg-brand/60" : "before:bg-ink/10",
                opened.has(n.id) && "before:animate-[asta-tree-guide_.4s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:before:animate-none",
              )}
              // Under the middle of this folder's chevron.
              style={{ "--guide": `${15.5 + (level - 1) * 18}px` } as CSSProperties}
            >
              {renderList(n.children!, level + 1, n.id)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul ref={tree} role="tree" aria-label={label} onKeyDown={onKey} className={cx("flex flex-col gap-px", className)}>
      <style href="asta-tree-view" precedence="asta">
        {KEYFRAMES}
      </style>
      {renderList(nodes, 1, null)}
    </ul>
  );
}

export default TreeView;
