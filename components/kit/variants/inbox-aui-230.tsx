"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-queue-bar { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-queue * { animation: none !important; transition: none !important } }
`;

export type TicketPriority = "urgent" | "high" | "normal";

export interface Ticket {
  id: string;
  subject: string;
  customer: string;
  /** Plan or company, shown after the customer. */
  account?: string;
  priority: TicketPriority;
  /** Minutes until the reply is due. Negative means overdue. */
  dueIn: number;
  assignee?: string;
  /** A short preview of the last message. */
  preview?: string;
}

export interface SupportQueueProps {
  tickets?: Ticket[];
  /** Your name, used by "Assign to me" and the Mine filter. */
  me?: string;
  /** Called when a ticket is opened with Enter or a click. */
  onOpen?: (t: Ticket) => void;
  /** Called with the ids that were closed. */
  onClose?: (ids: string[]) => void;
  className?: string;
}

type View = "unassigned" | "mine" | "all";

const TICKETS: Ticket[] = [
  { id: "T-2041", subject: "Card charged twice for November", customer: "Rani Putri", account: "Team plan", priority: "urgent", dueIn: -12, preview: "I see two charges of Rp 1.240.000 on my statement." },
  { id: "T-2039", subject: "Can't invite people with a .co.id email", customer: "Bayu Pratama", account: "Pro plan", priority: "high", dueIn: 25 },
  { id: "T-2036", subject: "How do I export to MP4 at 60 fps?", customer: "Sari Wulandari", account: "Free plan", priority: "normal", dueIn: 240, assignee: "Nadia Lestari" },
];

const PRIO: Record<TicketPriority, { word: string; bars: number }> = { urgent: { word: "Urgent", bars: 3 }, high: { word: "High", bars: 2 }, normal: { word: "Normal", bars: 1 } };
const due = (m: number) => {
  const a = Math.abs(m);
  const t = a < 60 ? `${a}m` : `${Math.floor(a / 60)}h${a % 60 ? ` ${a % 60}m` : ""}`;
  return m < 0 ? `Overdue ${t}` : `Due in ${t}`;
};

/**
 * aui-230 · A shared support queue: tickets with a priority word, a reply-due clock that turns into
 * "Overdue", filters for Unassigned, Mine and All, checkboxes for bulk Assign to me and Close, and an Undo
 * after closing. Keys: arrows or j/k move, x selects, Enter opens.
 */
export function SupportQueue({ tickets = TICKETS, me = "Nadia Lestari", onOpen, onClose, className }: SupportQueueProps) {
  const uid = useId();
  const [rows, setRows] = useState(tickets);
  const [view, setView] = useState<View>("all");
  const [picked, setPicked] = useState<string[]>([]);
  const [undo, setUndo] = useState<{ rows: Ticket[]; ids: string[] } | null>(null);
  const [say, setSay] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
  }, []);

  const shown = rows.filter((t) => (view === "unassigned" ? !t.assignee : view === "mine" ? t.assignee === me : true)).sort((a, b) => a.dueIn - b.dueIn);
  const sel = picked.filter((id) => shown.some((t) => t.id === id));
  const allOn = shown.length > 0 && sel.length === shown.length;
  const counts: Record<View, number> = { unassigned: rows.filter((t) => !t.assignee).length, mine: rows.filter((t) => t.assignee === me).length, all: rows.length };

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const assign = () => {
    setRows((r) => r.map((t) => (sel.includes(t.id) ? { ...t, assignee: me } : t)));
    setSay(`Assigned ${sel.length} to you.`);
    setPicked([]);
  };
  const close = () => {
    const ids = sel;
    setUndo({ rows, ids });
    setRows((r) => r.filter((t) => !ids.includes(t.id)));
    setPicked([]);
    onClose?.(ids);
    setSay(`Closed ${ids.length} ${ids.length === 1 ? "ticket" : "tickets"}.`);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setUndo(null), 6000);
  };

  const onRowKey = (e: KeyboardEvent<HTMLLIElement>, t: Ticket) => {
    const items = [...(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];
    const i = items.indexOf(e.currentTarget);
    if (e.key === "ArrowDown" || e.key === "j") {
      e.preventDefault();
      items[Math.min(items.length - 1, i + 1)]?.focus();
    } else if (e.key === "ArrowUp" || e.key === "k") {
      e.preventDefault();
      items[Math.max(0, i - 1)]?.focus();
    } else if (e.key === "x") {
      e.preventDefault();
      toggle(t.id);
    } else if (e.key === "Enter") {
      e.preventDefault();
      onOpen?.(t);
    }
  };

  const chip = "inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium outline-none transition-[background-color,color,transform] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "asta-queue relative w-full max-w-[720px] overflow-hidden rounded-[14px] bg-paper",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-support-queue" precedence="asta">
        {CSS}
      </style>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            aria-label={allOn ? "Clear selection" : "Select all shown tickets"}
            checked={allOn}
            ref={(el) => {
              if (el) el.indeterminate = sel.length > 0 && !allOn;
            }}
            onChange={() => setPicked(allOn ? [] : shown.map((t) => t.id))}
            disabled={shown.length === 0}
            className="h-4 w-4 accent-[var(--color-brand)]"
          />
          <div>
            <h3 id={`${uid}-t`} className="text-[15px] font-medium tracking-[-0.015em] text-ink">
              Support queue
            </h3>
            <p className="text-[12px] text-mute tabular-nums">{rows.filter((t) => t.dueIn < 0).length} overdue · {counts.unassigned} unassigned</p>
          </div>
        </div>
        <div role="group" aria-label="Show" className="flex gap-0.5 rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {(["unassigned", "mine", "all"] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cx("h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50", view === v ? "text-ink bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-mute hover:text-ink")}
            >
              {v === "unassigned" ? "Unassigned" : v === "mine" ? "Mine" : "All"} <span className="tabular-nums text-mute">{counts[v]}</span>
            </button>
          ))}
        </div>
      </header>

      <ul ref={list} aria-label="Tickets" className={cx("min-h-[200px]", (sel.length > 0 || undo) && "pb-14")}>
        {shown.map((t) => {
          const on = sel.includes(t.id);
          const p = PRIO[t.priority];
          const late = t.dueIn < 0;
          return (
            <li
              key={t.id}
              data-row
              tabIndex={0}
              aria-label={`${t.id}, ${t.subject}, ${p.word}, ${due(t.dueIn)}${on ? ", selected" : ""}`}
              onKeyDown={(e) => onRowKey(e, t)}
              className={cx("flex items-start gap-3 border-b border-line px-5 py-3.5 outline-none transition-[background-color] duration-150 last:border-b-0 focus-visible:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50", on ? "bg-[color-mix(in_srgb,var(--color-brand)_6%,var(--color-paper))]" : "hover:bg-paper-2/70")}
            >
              <input type="checkbox" tabIndex={-1} aria-label={`Select ${t.id}`} checked={on} onChange={() => toggle(t.id)} className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-brand)]" />
              <button type="button" tabIndex={-1} onClick={() => onOpen?.(t)} className="min-w-0 flex-1 text-left outline-none">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-mono text-[11.5px] text-mute">{t.id}</span>
                  <span className={cx("inline-flex items-center gap-1 text-[11.5px]", t.priority === "normal" ? "text-ink-2" : "font-medium text-ink")}>
                    <span aria-hidden className="flex h-2.5 items-end gap-[1.5px]">
                      {[1, 2, 3].map((b) => (
                        <span key={b} className={cx("w-[2.5px] rounded-[1px]", b <= p.bars ? "bg-ink" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,transparent)]")} style={{ height: `${b * 3 + 1}px` }} />
                      ))}
                    </span>
                    {p.word}
                  </span>
                </span>
                <span className="mt-1 block truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{t.subject}</span>
                <span className="mt-0.5 block truncate text-[12.5px] text-ink-2">
                  {t.customer}
                  {t.account && <span className="text-mute"> · {t.account}</span>}
                  {t.preview && <span className="text-mute max-sm:hidden"> · {t.preview}</span>}
                </span>
              </button>
              <span className="flex shrink-0 flex-col items-end gap-1 text-right">
                <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums", late ? "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]" : t.dueIn <= 30 ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
                    {late ? <path d="M8 2.5 14 13H2L8 2.5ZM8 6.5v3M8 11.2v.1" /> : <path d="M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM8 4.5V8l2.5 1.5" />}
                  </svg>
                  {due(t.dueIn)}
                </span>
                <span className="text-[12px] text-mute">{t.assignee ? (t.assignee === me ? "You" : t.assignee) : "Unassigned"}</span>
              </span>
            </li>
          );
        })}
        {shown.length === 0 && (
          <li className="flex flex-col items-center px-6 py-12 text-center">
            <span aria-hidden className="mb-3 grid h-10 w-10 place-items-center rounded-[10px] bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m4 12 5.5 5.5L20 7" />
              </svg>
            </span>
            <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">{view === "mine" ? "Nothing assigned to you" : view === "unassigned" ? "Every ticket has an owner" : "The queue is empty"}</p>
            <p className="mt-1 text-[13px] text-mute">New tickets from email and chat show up here.</p>
          </li>
        )}
      </ul>

      <p className="border-t border-line px-5 py-2.5 text-[12px] text-mute max-sm:hidden">
        <kbd className="rounded-[5px] bg-paper-2 px-1 font-sans text-[11px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">↑ ↓</kbd> or <kbd className="rounded-[5px] bg-paper-2 px-1 font-sans text-[11px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">j k</kbd> to move · <kbd className="rounded-[5px] bg-paper-2 px-1 font-sans text-[11px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">x</kbd> to select · <kbd className="rounded-[5px] bg-paper-2 px-1 font-sans text-[11px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Enter</kbd> to open
      </p>

      {/* Bulk bar: floats over the footer while something is selected. */}
      {(sel.length > 0 || undo) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3">
          <div role="toolbar" aria-label="Bulk actions" className="pointer-events-auto flex items-center gap-1 rounded-[12px] bg-ink p-1 pl-3.5 text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_0_0_1px_rgb(0_0_0/0.2),0_16px_36px_-12px_color-mix(in_srgb,var(--color-ink)_45%,transparent)] animate-[asta-queue-bar_.28s_cubic-bezier(.16,1,.3,1)]">
            {sel.length > 0 ? (
              <>
                <span className="mr-1 text-[12.5px] tabular-nums">{sel.length} selected</span>
                <button type="button" onClick={assign} className={cx(chip, "text-paper hover:bg-white/10")}>
                  Assign to me
                </button>
                <Button variant="outline" size="sm" onClick={close}>
                  Close {sel.length === 1 ? "ticket" : "tickets"}
                </Button>
                <button type="button" aria-label="Clear selection" onClick={() => setPicked([])} className={cx(chip, "w-8 justify-center px-0 text-paper hover:bg-white/10")}>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="m5 5 14 14" />
                    <path d="M19 5 5 19" />
                  </svg>
                </button>
              </>
            ) : (
              undo && (
                <>
                  <span className="mr-1 text-[12.5px]">
                    Closed {undo.ids.length} {undo.ids.length === 1 ? "ticket" : "tickets"}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRows(undo.rows);
                      setUndo(null);
                      setSay("Reopened.");
                    }}
                  >
                    Undo close
                  </Button>
                </>
              )
            )}
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {say}
      </p>
    </section>
  );
}

export default SupportQueue;
