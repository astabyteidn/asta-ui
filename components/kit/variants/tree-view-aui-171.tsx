"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui171-in { from { opacity: 0; transform: translateY(-3px) } to { opacity: 1; transform: none } }
.aui171-in { animation: aui171-in .3s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui171-in { animation: none } .aui171 * { transition: none !important } }
`;

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

interface Row {
  path: string;
  name: string | number | null;
  value: Json;
  depth: number;
  branch: boolean;
  count: number;
  parent: string | null;
  pos: number;
  size: number;
}

export interface JsonTreeProps {
  /** Any JSON-safe value. */
  data?: unknown;
  /** Name for the tree, e.g. "Webhook payload". */
  label?: string;
  /** Levels open on mount. 0 shows only the root. */
  defaultDepth?: number;
  /** Called after a path is copied, e.g. `$.plan.limits.seats`. */
  onCopyPath?: (path: string) => void;
  className?: string;
}

const SAMPLE: Json = {
  id: "evt_8f2a19c4",
  type: "subscription.updated",
  created: "2026-12-04T09:12:44Z",
  livemode: true,
  workspace: { id: "ws_astabyte", name: "Astabyte", seats: 24 },
  plan: { from: "starter", to: "team", interval: "month", amount: 2136000, currency: "IDR", limits: { seats: 50, storageGb: 200, apiCalls: null } },
  changedBy: { name: "Rani Putri", email: "rani@astabyte.com" },
  tags: ["upgrade", "self-serve"],
};

const isObj = (v: Json): v is { [k: string]: Json } => typeof v === "object" && v !== null && !Array.isArray(v);
const keyPart = (k: string | number) => (typeof k === "number" ? `[${k}]` : /^[A-Za-z_$][\w$]*$/.test(k) ? `.${k}` : `[${JSON.stringify(k)}]`);

function flatten(value: Json, open: Set<string>): Row[] {
  const out: Row[] = [];
  const walk = (v: Json, path: string, name: string | number | null, depth: number, parent: string | null, pos: number, size: number) => {
    const entries: [string | number, Json][] = Array.isArray(v) ? v.map((x, i) => [i, x]) : isObj(v) ? Object.entries(v) : [];
    const branch = Array.isArray(v) || isObj(v);
    out.push({ path, name, value: v, depth, branch, count: entries.length, parent, pos, size });
    if (branch && open.has(path)) entries.forEach(([k, x], i) => walk(x, path + keyPart(k), k, depth + 1, path, i + 1, entries.length));
  };
  walk(value, "$", null, 0, null, 1, 1);
  return out;
}

function allPaths(value: Json, depth: number, path = "$", d = 0, acc: string[] = []) {
  if (d >= depth) return acc;
  if (Array.isArray(value) || isObj(value)) {
    acc.push(path);
    const entries: [string | number, Json][] = Array.isArray(value) ? value.map((x, i) => [i, x]) : Object.entries(value);
    entries.forEach(([k, x]) => allPaths(x, depth, path + keyPart(k), d + 1, acc));
  }
  return acc;
}

function Leaf({ v }: { v: Json }) {
  if (typeof v === "string") return <span className="break-all text-brand">&quot;{v}&quot;</span>;
  if (typeof v === "number") return <span className="tabular-nums text-ink">{v.toLocaleString("en-US")}</span>;
  if (typeof v === "boolean") return <span className="font-medium text-ink-2">{String(v)}</span>;
  return <span className="italic text-mute">null</span>;
}

/**
 * An inspector for JSON: webhook payloads, API responses, event logs. Objects and arrays fold with a count, values
 * are told apart by their form (quotes, numbers, true/false, null), and every row copies its path. Full tree keys,
 * plus C to copy the focused path.
 */
export function JsonTree({ data = SAMPLE, label = "JSON", defaultDepth = 2, onCopyPath, className }: JsonTreeProps) {
  const uid = useId();
  const root = data as Json;
  const [open, setOpen] = useState(() => new Set(allPaths(root, defaultDepth)));
  const [focus, setFocus] = useState("$");
  const [copied, setCopied] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const rows = flatten(root, open);
  const active = rows.some((r) => r.path === focus) ? focus : "$";

  const toggle = (p: string, to?: boolean) =>
    setOpen((o) => {
      const n = new Set(o);
      if (to ?? !n.has(p)) n.add(p);
      else n.delete(p);
      return n;
    });

  const move = (p: string) => {
    setFocus(p);
    box.current?.querySelector<HTMLElement>(`[data-path="${attr(p)}"]`)?.focus();
  };

  const copy = async (p: string) => {
    try {
      await navigator.clipboard.writeText(p);
      setCopied(p);
    } catch {
      setCopied(null);
    }
    onCopyPath?.(p);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 1600);
  };

  const onKey = (e: KeyboardEvent, r: Row, i: number) => {
    const k = e.key;
    if (k === "ArrowDown" && rows[i + 1]) move(rows[i + 1].path);
    else if (k === "ArrowUp" && rows[i - 1]) move(rows[i - 1].path);
    else if (k === "Home") move(rows[0].path);
    else if (k === "End") move(rows[rows.length - 1].path);
    else if (k === "ArrowRight" && r.branch) {
      if (!open.has(r.path)) toggle(r.path, true);
      else if (rows[i + 1]?.parent === r.path) move(rows[i + 1].path);
    } else if (k === "ArrowLeft") {
      if (r.branch && open.has(r.path)) toggle(r.path, false);
      else if (r.parent) move(r.parent);
    } else if ((k === "Enter" || k === " ") && r.branch) toggle(r.path);
    else if (k === "c" || k === "C") void copy(r.path);
    else return;
    e.preventDefault();
  };

  return (
    <div
      className={cx(
        "aui171 w-full rounded-[12px] bg-paper",
        "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-22px_rgb(0_0_0/0.25)]",
        className,
      )}
    >
      <style href="asta-aui171" precedence="asta">
        {CSS}
      </style>
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
        <p id={`${uid}-l`} className="truncate text-[13px] font-medium text-ink">
          {label}
        </p>
        <div className="flex shrink-0 gap-1">
          {[
            { t: "Expand all", f: () => setOpen(new Set(allPaths(root, Infinity))) },
            { t: "Collapse", f: () => setOpen(new Set()) },
          ].map((b) => (
            <button
              key={b.t}
              type="button"
              onClick={b.f}
              className="h-7 rounded-[7px] px-2 text-[12px] text-ink-2 outline-none transition-[background-color,color] hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              {b.t}
            </button>
          ))}
        </div>
      </div>
      <div ref={box} role="tree" aria-labelledby={`${uid}-l`} className="max-h-[340px] overflow-auto overscroll-contain py-1.5 font-mono text-[12.5px] leading-[1.6]">
        {rows.map((r, i) => {
          const isOpen = open.has(r.path);
          const isArr = Array.isArray(r.value);
          return (
            <div
              key={r.path}
              data-path={r.path}
              role="treeitem"
              aria-level={r.depth + 1}
              aria-posinset={r.pos}
              aria-setsize={r.size}
              aria-expanded={r.branch ? isOpen : undefined}
              aria-selected={r.path === active}
              tabIndex={r.path === active ? 0 : -1}
              onFocus={() => setFocus(r.path)}
              onKeyDown={(e) => onKey(e, r, i)}
              onClick={() => {
                setFocus(r.path);
                if (r.branch) toggle(r.path);
              }}
              className={cx(
                "aui171-in group/row relative flex min-h-7 cursor-default items-start gap-1 pr-2 outline-none",
                "focus-visible:bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] focus-visible:shadow-[inset_2px_0_0_var(--color-brand)] hover:bg-paper-2",
              )}
              style={{ paddingLeft: 8 + r.depth * 16 }}
            >
              <span aria-hidden className="grid h-[22px] w-4 shrink-0 place-items-center text-mute">
                {r.branch && (
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 transition-transform duration-200" style={{ transform: `rotate(${isOpen ? 90 : 0}deg)`, transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m4.5 2.5 3.5 3.5-3.5 3.5" />
                  </svg>
                )}
              </span>
              <span className="min-w-0 flex-1 py-[1px]">
                {r.name !== null && (
                  <span className={typeof r.name === "number" ? "text-mute" : "text-ink"}>
                    {r.name}
                    <span className="text-mute">: </span>
                  </span>
                )}
                {r.branch ? (
                  <span className="text-mute">
                    {isArr ? "[" : "{"}
                    {!isOpen && (
                      <span className="font-sans text-[11.5px]">
                        {" "}
                        {r.count} {isArr ? (r.count === 1 ? "item" : "items") : r.count === 1 ? "key" : "keys"}{" "}
                      </span>
                    )}
                    {!isOpen && (isArr ? "]" : "}")}
                  </span>
                ) : (
                  <Leaf v={r.value} />
                )}
              </span>
              <button
                type="button"
                tabIndex={-1}
                aria-label={`Copy path ${r.path}`}
                onClick={(e) => {
                  e.stopPropagation();
                  void copy(r.path);
                }}
                className={cx(
                  "mt-[1px] h-6 shrink-0 rounded-[6px] px-1.5 font-sans text-[11px] text-mute opacity-0 outline-none transition-opacity duration-150 hover:bg-paper hover:text-ink group-hover/row:opacity-100 group-focus-visible/row:opacity-100 max-sm:opacity-100",
                  copied === r.path && "text-brand opacity-100",
                )}
              >
                {copied === r.path ? "Copied" : "Copy path"}
              </button>
            </div>
          );
        })}
      </div>
      <p className="border-t border-line px-3 py-2 font-mono text-[11.5px] text-mute" role="status">
        {copied ? `Copied ${copied}` : active}
      </p>
    </div>
  );
}

/** Escapes a path for a double-quoted attribute selector. */
const attr = (s: string) => s.replace(/["\\]/g, "\\$&");

export default JsonTree;
