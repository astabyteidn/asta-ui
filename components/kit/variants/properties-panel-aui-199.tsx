"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Avatar } from "@/components/kit/avatar";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui199-in { from { opacity: 0; transform: translateY(-4px) scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui199-pop { animation-duration: 1ms !important } }
`;

export interface IssueFields {
  status: string;
  assignee: string | null;
  priority: string;
  labels: string[];
  /** ISO date, e.g. "2026-12-12". Empty for none. */
  due: string;
  estimate: string | null;
}

export interface IssuePropertiesProps {
  value?: IssueFields;
  defaultValue?: IssueFields;
  /** Called with the changed field only. */
  onChange?: (patch: Partial<IssueFields>, next: IssueFields) => void;
  statuses?: string[];
  people?: string[];
  priorities?: string[];
  labels?: string[];
  estimates?: string[];
  /** Locks every field, e.g. for viewers. */
  readOnly?: boolean;
  className?: string;
}

const DEFAULT: IssueFields = { status: "In progress", assignee: "Nadia Rahma", priority: "High", labels: ["Design", "Web"], due: "2026-12-12", estimate: "3 points" };

// Each status and priority has its own shape, so it reads without colour.
const STATUS_ICON: Record<string, ReactNode> = {
  Backlog: <circle cx="8" cy="8" r="5.5" strokeDasharray="2 2" />,
  Todo: <circle cx="8" cy="8" r="5.5" />,
  "In progress": (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 2.5a5.5 5.5 0 0 1 0 11Z" fill="currentColor" stroke="none" />
    </>
  ),
  "In review": (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 2.5a5.5 5.5 0 1 1-5.5 5.5H8Z" fill="currentColor" stroke="none" />
    </>
  ),
  Done: (
    <>
      <circle cx="8" cy="8" r="6" fill="currentColor" stroke="none" />
      <path d="m5.5 8.2 1.8 1.8 3.2-3.6" stroke="var(--color-paper)" />
    </>
  ),
};
const PRIORITY_BARS: Record<string, number> = { Urgent: 4, High: 3, Medium: 2, Low: 1, None: 0 };

const icon = (node: ReactNode, cls = "") => (
  <svg viewBox="0 0 16 16" className={cx("size-4 shrink-0", cls)} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
    {node}
  </svg>
);
const bars = (n: number) =>
  icon(
    [0, 1, 2, 3].map((i) => <rect key={i} x={2 + i * 3.3} y={12 - (i + 1) * 2.4} width="2.2" height={(i + 1) * 2.4} rx=".6" fill={i < n ? "currentColor" : "none"} strokeWidth="1" />),
  );

interface MenuProps {
  label: string;
  options: string[];
  value: string[];
  multiple?: boolean;
  onPick: (v: string) => void;
  render: (v: string) => ReactNode;
  children: ReactNode;
  disabled?: boolean;
}

/** A value button that opens a short list. Arrows, Home, End, Enter and Esc. */
function Menu({ label, options, value, multiple, onPick, render, children, disabled }: MenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const down = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const close = () => {
    setOpen(false);
    btn.current?.focus();
  };
  const choose = (v: string) => {
    onPick(v);
    if (!multiple) close();
  };
  const onKey = (e: KeyboardEvent) => {
    const n = options.length;
    const k = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: n - 1 }[e.key];
    if (k !== undefined) {
      e.preventDefault();
      setActive((k + n) % n);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(options[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={wrap} className="relative min-w-0">
      <button
        ref={btn}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${value.join(", ") || "none"}. Change`}
        onClick={() => {
          setActive(Math.max(0, options.indexOf(value[0])));
          setOpen((o) => !o);
        }}
        className="flex min-h-9 w-full min-w-0 items-center gap-2 rounded-[8px] px-2 py-1 text-left text-[13.5px] text-ink outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none aria-expanded:bg-paper-2"
      >
        {children}
      </button>
      {open && (
        <div
          className="aui199-pop absolute right-0 top-[calc(100%+4px)] z-30 w-[224px] origin-top-right rounded-[12px] bg-paper p-1.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]"
          style={{ animation: "aui199-in .16s cubic-bezier(.16,1,.3,1) both" }}
        >
          <style href="asta-properties-panel-aui-199" precedence="asta">
            {CSS}
          </style>
          <ul
            ref={list}
            role="listbox"
            tabIndex={-1}
            aria-label={label}
            aria-multiselectable={multiple || undefined}
            aria-activedescendant={`${id}-${active}`}
            onKeyDown={onKey}
            className="max-h-64 overflow-y-auto overscroll-contain outline-none"
          >
            {options.map((o, i) => {
              const sel = value.includes(o);
              return (
                <li
                  key={o}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={sel}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(o)}
                  className={cx("flex h-9 cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] transition-[background-color] duration-100", i === active ? "bg-paper-2 text-ink" : "text-ink-2")}
                >
                  {render(o)}
                  <span className="flex-1" />
                  {sel && icon(<path d="m3.5 8.5 3 3 6-7" strokeWidth="1.75" strokeLinejoin="round" />, "text-brand")}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid min-h-11 grid-cols-[92px_minmax(0,1fr)] items-center gap-2">
      <span className="text-[12px] text-mute">{name}</span>
      {children}
    </div>
  );
}

const fmtDate = (iso: string) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

/**
 * aui-199 · The properties sidebar of a ticket: status, assignee, priority, labels, due date and estimate as
 * label-value rows. Each value is a button that opens a short keyboard list and saves on pick. Status and
 * priority carry their own icon shapes so they never rely on colour.
 */
export function IssueProperties({
  value,
  defaultValue = DEFAULT,
  onChange,
  statuses = ["Backlog", "Todo", "In progress", "In review", "Done"],
  people = ["Nadia Rahma", "Dimas Arya", "Rani Putri", "Bima Saputra"],
  priorities = ["Urgent", "High", "Medium", "Low", "None"],
  labels = ["Design", "Web", "Billing", "Bug", "Docs"],
  estimates = ["1 point", "2 points", "3 points", "5 points", "8 points"],
  readOnly,
  className,
}: IssuePropertiesProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const v = value ?? inner;
  const set = (patch: Partial<IssueFields>) => {
    const next = { ...v, ...patch };
    if (value === undefined) setInner(next);
    onChange?.(patch, next);
  };
  const overdue = v.due && v.status !== "Done" && new Date(`${v.due}T23:59:59`) < new Date();

  return (
    <aside
      aria-label="Issue properties"
      className={cx(
        "w-full max-w-[340px] rounded-[14px] bg-paper p-5 text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Properties</h3>
        {readOnly && <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">View only</span>}
      </div>
      <Row name="Status">
        <Menu label="Status" options={statuses} value={[v.status]} onPick={(s) => set({ status: s })} disabled={readOnly} render={(s) => <>{icon(STATUS_ICON[s] ?? STATUS_ICON.Todo)}{s}</>}>
          {icon(STATUS_ICON[v.status] ?? STATUS_ICON.Todo)}
          <span className="truncate">{v.status}</span>
        </Menu>
      </Row>
      <Row name="Assignee">
        <Menu
          label="Assignee"
          options={[...people, "Unassigned"]}
          value={[v.assignee ?? "Unassigned"]}
          onPick={(p) => set({ assignee: p === "Unassigned" ? null : p })}
          disabled={readOnly}
          render={(p) => (p === "Unassigned" ? <>{icon(<circle cx="8" cy="8" r="5.5" strokeDasharray="2 2" />, "text-mute")}Unassigned</> : <><Avatar name={p} size="xs" />{p}</>)}
        >
          {v.assignee ? <Avatar name={v.assignee} size="xs" /> : icon(<circle cx="8" cy="8" r="5.5" strokeDasharray="2 2" />, "text-mute")}
          <span className={cx("truncate", !v.assignee && "text-mute")}>{v.assignee ?? "Unassigned"}</span>
        </Menu>
      </Row>
      <Row name="Priority">
        <Menu label="Priority" options={priorities} value={[v.priority]} onPick={(p) => set({ priority: p })} disabled={readOnly} render={(p) => <>{bars(PRIORITY_BARS[p] ?? 0)}{p}</>}>
          {bars(PRIORITY_BARS[v.priority] ?? 0)}
          <span className="truncate">{v.priority}</span>
        </Menu>
      </Row>
      <Row name="Labels">
        <Menu
          label="Labels"
          multiple
          options={labels}
          value={v.labels}
          onPick={(l) => set({ labels: v.labels.includes(l) ? v.labels.filter((x) => x !== l) : [...v.labels, l] })}
          disabled={readOnly}
          render={(l) => <>{icon(<path d="M2.5 3.5h5l6 6-4 4-6-6Z M5.5 6.5h.01" />)}{l}</>}
        >
          {v.labels.length ? (
            <span className="flex min-w-0 flex-wrap gap-1">
              {v.labels.map((l) => (
                <span key={l} className="inline-flex items-center gap-1.5 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                  <span aria-hidden className="size-1.5 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_40%,transparent)]" />
                  {l}
                </span>
              ))}
            </span>
          ) : (
            <span className="text-mute">Add label</span>
          )}
        </Menu>
      </Row>
      <Row name="Due date">
        <label htmlFor={`${id}-due`} className="relative flex h-9 min-w-0 cursor-pointer items-center gap-2 rounded-[8px] px-2 text-[13.5px] tabular-nums transition-[background-color] duration-150 focus-within:ring-2 focus-within:ring-brand/50 hover:bg-paper-2/70">
          {icon(<path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3" />, overdue ? "text-ink" : undefined)}
          <span className={cx("truncate", !v.due && "text-mute", overdue && "font-medium")}>{v.due ? fmtDate(v.due) : "Set due date"}</span>
          {overdue && <span className="shrink-0 rounded-[6px] bg-ink px-1.5 py-0.5 text-[11px] font-medium text-paper">Overdue</span>}
          <input
            id={`${id}-due`}
            type="date"
            name="due"
            value={v.due}
            disabled={readOnly}
            aria-label="Due date"
            onChange={(e) => set({ due: e.target.value })}
            className="absolute inset-0 cursor-pointer opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
          />
        </label>
      </Row>
      <Row name="Estimate">
        <Menu label="Estimate" options={[...estimates, "No estimate"]} value={[v.estimate ?? "No estimate"]} onPick={(e) => set({ estimate: e === "No estimate" ? null : e })} disabled={readOnly} render={(e) => <>{icon(<path d="M8 2.5 13.5 5.5v5L8 13.5 2.5 10.5v-5Z" />)}{e}</>}>
          {icon(<path d="M8 2.5 13.5 5.5v5L8 13.5 2.5 10.5v-5Z" />)}
          <span className={cx("truncate", !v.estimate && "text-mute")}>{v.estimate ?? "No estimate"}</span>
        </Menu>
      </Row>
      {readOnly && <p className="mt-3 rounded-[10px] bg-paper-2 px-3 py-2.5 text-[12px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">You can view this issue. Ask a member to change it.</p>}
    </aside>
  );
}

export default IssueProperties;
