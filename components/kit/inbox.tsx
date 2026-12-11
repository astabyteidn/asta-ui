"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Avatar } from "@/components/kit/avatar";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { SegmentedControl } from "@/components/kit/segmented-control";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "cubic-bezier(.16,1,.3,1)";

const KEYFRAMES = `@keyframes asta-inbox-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes asta-inbox-bar { from { opacity: 0; transform: translateY(100%) } }
@keyframes asta-inbox-count { to { transform: scaleX(0) } }
@keyframes asta-inbox-tick { from { stroke-dashoffset: 1 } }
@keyframes asta-inbox-star { 0% { transform: scale(1) } 40% { transform: scale(1.35) rotate(-12deg) } 100% { transform: scale(1) } }
@media (prefers-reduced-motion: reduce) { .asta-inbox-a { animation: none !important; transition: none !important } }`;

export interface InboxMessage {
  id: string;
  from: string;
  email: string;
  subject: string;
  /** The first line, shown in the list. */
  preview: string;
  /** Paragraphs of the message. */
  body: string[];
  /** Already formatted, e.g. "9:41" or "Mon". */
  time: string;
  unread?: boolean;
  starred?: boolean;
  /** A short tag, e.g. "Billing". */
  label?: string;
}

export interface InboxProps {
  messages: InboxMessage[];
  /** Called after a message is archived and the undo window has passed. */
  onArchive?: (id: string) => void;
  onReply?: (id: string, text: string) => void;
  /** Height of the whole view in px. */
  height?: number;
  className?: string;
}

type Filter = "all" | "unread" | "starred";
const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "starred", label: "Starred" },
];
const UNDO_MS = 5000;
const TINT = "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)]";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Icon = ({ d, className = "h-4 w-4", fill }: { d: string; className?: string; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const STAR = "M12 3.8l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8Z";
const ARCHIVE = "M4 4.5h16a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-16a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1ZM5 8.5v10A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-10M10 12h4";
const MAIL = "M5.5 5.5h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 7l8 6 8-6";

/**
 * A mail view: a list on the left, the open message on the right. Star a message, mark it unread, or archive it
 * and the rest glide up while an Undo bar waits a few seconds. With focus in the inbox, j and k (or the arrows)
 * walk the list, e archives, s stars and u marks unread. In a narrow container the list slides over to the
 * message and Back slides it home.
 */
export function Inbox({ messages, onArchive, onReply, height = 560, className }: InboxProps) {
  const [list, setList] = useState(messages);
  const [sel, setSel] = useState<string | null>(messages[0]?.id ?? null);
  const [view, setView] = useState<"list" | "message">("list");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [undo, setUndo] = useState<{ msg: InboxMessage; index: number } | null>(null);
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const btns = useRef(new Map<string, HTMLButtonElement>());
  const flip = useRef<Map<string, number> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const leaving = useRef(new Set<string>());

  const q = query.trim().toLowerCase();
  const shown = list.filter(
    (m) => (filter === "all" || (filter === "unread" ? m.unread : m.starred)) && (!q || `${m.from} ${m.subject} ${m.preview}`.toLowerCase().includes(q)),
  );
  const open = list.find((m) => m.id === sel) ?? null;
  const unread = list.filter((m) => m.unread).length;

  useEffect(() => () => clearTimeout(timer.current), []);

  // Rows glide from where they were drawn to where they are now.
  useLayoutEffect(() => {
    const m = flip.current;
    if (!m) return;
    flip.current = null;
    if (reduced()) return;
    rows.current.forEach((el, id) => {
      const old = m.get(id);
      if (old === undefined) return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: EASE });
      const d = old - el.getBoundingClientRect().top;
      if (Math.abs(d) > 0.5) el.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 360, easing: EASE });
    });
  }, [list]);
  const snapshot = () => {
    const m = new Map<string, number>();
    rows.current.forEach((el, id) => m.set(id, el.getBoundingClientRect().top));
    flip.current = m;
  };

  const patch = (id: string, p: Partial<InboxMessage>) => setList((l) => l.map((m) => (m.id === id ? { ...m, ...p } : m)));
  const select = (id: string, focus = false) => {
    setSel(id);
    setView("message");
    setSent(null);
    setReply("");
    patch(id, { unread: false });
    if (focus) btns.current.get(id)?.focus();
  };

  const drop = (id: string) => {
    leaving.current.delete(id);
    const index = list.findIndex((m) => m.id === id);
    if (index < 0) return;
    // A pending archive is final once another one starts.
    if (undo) onArchive?.(undo.msg.id);
    clearTimeout(timer.current);
    snapshot();
    const next = shown[shown.findIndex((m) => m.id === id) + 1] ?? shown[shown.findIndex((m) => m.id === id) - 1];
    setList((l) => l.filter((m) => m.id !== id));
    setUndo({ msg: list[index], index });
    if (sel === id) {
      setSel(next?.id ?? null);
      if (!next) setView("list");
    }
    timer.current = setTimeout(() => {
      onArchive?.(id);
      setUndo(null);
    }, UNDO_MS);
  };
  const dropRef = useRef(drop);
  useEffect(() => {
    dropRef.current = drop;
  });
  // The row slides out first, then leaves the list and the rest close the gap.
  const archive = (id: string) => {
    if (leaving.current.has(id)) return;
    const el = rows.current.get(id);
    if (!el || reduced()) return drop(id);
    leaving.current.add(id);
    const out = el.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(-40%)", opacity: 0 }], { duration: 200, easing: EASE, fill: "forwards" });
    out.onfinish = () => dropRef.current(id);
  };
  const restore = () => {
    if (!undo) return;
    clearTimeout(timer.current);
    snapshot();
    setList((l) => {
      const n = l.slice();
      n.splice(Math.min(undo.index, n.length), 0, undo.msg);
      return n;
    });
    setSel(undo.msg.id);
    setUndo(null);
  };

  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("input, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = shown.findIndex((m) => m.id === sel);
    const go = (j: number) => {
      const m = shown[Math.max(0, Math.min(shown.length - 1, j))];
      if (!m) return;
      e.preventDefault();
      setSel(m.id);
      patch(m.id, { unread: false });
      btns.current.get(m.id)?.focus();
    };
    if (e.key === "j" || e.key === "ArrowDown") go(i + 1);
    else if (e.key === "k" || e.key === "ArrowUp") go(i - 1);
    else if (open && e.key === "e") archive(open.id);
    else if (open && e.key === "s") patch(open.id, { starred: !open.starred });
    else if (open && e.key === "u") patch(open.id, { unread: !open.unread });
  };

  const ghost = "flex h-8 w-8 items-center justify-center rounded-md text-mute outline-none transition-colors hover:bg-ink/6 hover:text-ink pointer-coarse:h-11 pointer-coarse:w-11 focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <div
      data-view={view}
      onKeyDown={onKey}
      style={{ height }}
      className={cx(
        "group/inbox @container relative w-full overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]",
        className,
      )}
    >
      <style href="asta-inbox" precedence="asta">{KEYFRAMES}</style>
      <div className="flex h-full @min-[640px]:grid @min-[640px]:grid-cols-[minmax(260px,320px)_1fr] @min-[640px]:grid-rows-[minmax(0,1fr)]">
        {/* List */}
        <section
          aria-label="Messages"
          className={cx(
            "asta-inbox-a absolute inset-0 flex min-h-0 flex-col bg-paper transition-transform duration-500 @min-[640px]:relative @min-[640px]:inset-auto",
            "@min-[640px]:shadow-[inset_-1px_0_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
            "group-data-[view=message]/inbox:-translate-x-[30%] @min-[640px]:group-data-[view=message]/inbox:translate-x-0",
          )}
          style={{ transitionTimingFunction: EASE }}
        >
          <div className="flex flex-col gap-2.5 p-3 pb-2">
            <div className="flex h-6 items-center justify-between px-1">
              <h2 className="text-[15px] font-medium tracking-[-0.01em]">Inbox</h2>
              {unread > 0 ? (
                <Badge size="sm" tone="accent" className="tabular-nums">
                  {unread} unread
                </Badge>
              ) : (
                <span className="text-[12px] text-mute">All read</span>
              )}
            </div>
            <label className="flex h-9 items-center gap-2 rounded-lg bg-paper-2 px-2.5 text-mute transition-shadow duration-200 focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] pointer-coarse:h-11">
              <Icon d="M4.5 10.5a6 6 0 1 0 12 0a6 6 0 1 0-12 0M15 15l5 5" className="h-3.5 w-3.5 shrink-0" />
              <input
                type="search"
                name="q"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search mail…"
                aria-label="Search mail"
                className="h-full min-w-0 flex-1 bg-transparent text-[16px] sm:text-[13px] text-ink outline-none placeholder:text-mute [&::-webkit-search-cancel-button]:hidden"
              />
            </label>
            <SegmentedControl segments={FILTERS} value={filter} onChange={(v) => setFilter(v as Filter)} size="sm" full label="Show" />
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-14">
            {shown.length === 0 && <li className="px-3 py-10 text-center text-[13px] text-mute">{q ? `Nothing matches “${query}”` : filter === "all" ? "Inbox zero. Nice." : `No ${filter} messages`}</li>}
            {shown.map((m) => {
              const active = m.id === sel;
              return (
                <li
                  key={m.id}
                  ref={(el) => {
                    if (el) rows.current.set(m.id, el);
                    else rows.current.delete(m.id);
                  }}
                  className="group/row relative"
                >
                  <button
                    ref={(el) => {
                      if (el) btns.current.set(m.id, el);
                      else btns.current.delete(m.id);
                    }}
                    type="button"
                    aria-current={active || undefined}
                    onClick={() => select(m.id)}
                    className={cx(
                      "flex w-full gap-2.5 rounded-[10px] py-2.5 pl-1.5 pr-3 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50",
                      active ? TINT : "hover:bg-ink/4",
                    )}
                  >
                    {/* The unread dot has its own gutter, so it never sits on the avatar. */}
                    <span className="flex w-2 shrink-0 justify-center pt-3">
                      <span className={cx("h-2 w-2 rounded-full bg-brand transition-[transform,opacity] duration-200 ease-out", m.unread ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
                      {m.unread && <span className="sr-only">Unread</span>}
                    </span>
                    <Avatar name={m.from} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={cx("truncate text-[13.5px] tracking-[-0.01em]", m.unread ? "font-semibold" : "font-medium text-ink-2")}>{m.from}</span>
                        <span className="shrink-0 text-[11.5px] tabular-nums text-mute">{m.time}</span>
                      </span>
                      <span className={cx("mt-0.5 block truncate text-[13px]", m.unread ? "text-ink" : "text-ink-2")}>{m.subject}</span>
                      <span className="block truncate pr-6 text-[12.5px] text-mute group-focus-within/row:pr-14 group-hover/row:pr-14">{m.preview}</span>
                    </span>
                  </button>
                  <span className="absolute bottom-1.5 right-1.5 flex">
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`Archive ${m.subject}`}
                    title="Archive"
                    onClick={() => archive(m.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-mute opacity-0 outline-none transition-[opacity,color,background-color] duration-150 hover:bg-ink/6 hover:text-ink group-focus-within/row:opacity-100 group-hover/row:opacity-100 pointer-coarse:hidden"
                  >
                    <Icon d={ARCHIVE} className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={m.starred ? `Unstar ${m.subject}` : `Star ${m.subject}`}
                    aria-pressed={!!m.starred}
                    onClick={() => patch(m.id, { starred: !m.starred })}
                    className={cx(
                      "flex h-7 w-7 items-center justify-center rounded-md outline-none transition-[opacity,color,background-color] duration-150 hover:bg-ink/6 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-brand/50",
                      m.starred ? "text-brand" : "text-mute opacity-0 hover:text-ink group-hover/row:opacity-100 pointer-coarse:opacity-100",
                    )}
                  >
                    <span key={String(!!m.starred)} className={cx("flex", m.starred && "asta-inbox-a animate-[asta-inbox-star_.4s_cubic-bezier(.16,1,.3,1)]")}>
                      <Icon d={STAR} className="h-3.5 w-3.5" fill={m.starred} />
                    </span>
                  </button>
                  </span>
                </li>
              );
            })}
          </ul>
          {undo && (
            <div
              key={undo.msg.id}
              role="status"
              className="asta-inbox-a absolute inset-x-3 bottom-3 flex animate-[asta-inbox-bar_.35s_cubic-bezier(.16,1,.3,1)_both] items-center justify-between gap-3 overflow-hidden rounded-[10px] bg-[color-mix(in_srgb,var(--color-ink)_5%,var(--color-paper))] py-2 pl-3.5 pr-2 text-[13px] shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_12px_32px_-10px_rgb(0_0_0/0.35)]"
            >
              <span className="truncate text-ink-2">
                Archived <span className="text-ink">{undo.msg.subject}</span>
              </span>
              <Button size="xs" variant="outline" onClick={restore}>
                Undo
              </Button>
              {/* Runs out with the chance to undo. */}
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand" style={{ animation: `asta-inbox-count ${UNDO_MS}ms linear forwards` }} />
            </div>
          )}
        </section>

        {/* Reading pane */}
        <section
          aria-label="Message"
          className={cx(
            "asta-inbox-a absolute inset-0 flex min-h-0 min-w-0 flex-col bg-paper transition-transform duration-500 @min-[640px]:static",
            "translate-x-full group-data-[view=message]/inbox:translate-x-0 @min-[640px]:translate-x-0",
          )}
          style={{ transitionTimingFunction: EASE }}
        >
          {open ? (
            <div key={open.id} className="asta-inbox-a flex min-h-0 flex-1 animate-[asta-inbox-in_.35s_cubic-bezier(.16,1,.3,1)_both] flex-col">
              <div className="flex items-center gap-1 px-3 py-2 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
                <button type="button" onClick={() => setView("list")} aria-label="Back to inbox" className={cx(ghost, "@min-[640px]:hidden")}>
                  <Icon d="M14.5 6l-6 6 6 6" />
                </button>
                <div className="ml-auto flex items-center gap-0.5">
                  <button type="button" onClick={() => archive(open.id)} aria-label="Archive (e)" title="Archive · e" className={ghost}>
                    <Icon d={ARCHIVE} />
                  </button>
                  <button type="button" onClick={() => patch(open.id, { unread: !open.unread })} aria-label={open.unread ? "Mark as read (u)" : "Mark as unread (u)"} title="Mark unread · u" className={ghost}>
                    <Icon d={MAIL} />
                  </button>
                  <button type="button" onClick={() => patch(open.id, { starred: !open.starred })} aria-label={open.starred ? "Unstar (s)" : "Star (s)"} aria-pressed={!!open.starred} title="Star · s" className={cx(ghost, open.starred && "text-brand hover:text-brand")}>
                    <Icon d={STAR} fill={open.starred} />
                  </button>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 @min-[640px]:px-7 @min-[640px]:py-6">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[20px] font-medium leading-snug tracking-[-0.02em]">{open.subject}</h3>
                  {open.label && (
                    <Badge size="sm" variant="outline">
                      {open.label}
                    </Badge>
                  )}
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Avatar name={open.from} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium tracking-[-0.01em]">{open.from}</p>
                    <p className="truncate text-[12.5px] text-mute">{open.email}</p>
                  </div>
                  <span className="shrink-0 text-[12.5px] tabular-nums text-mute">{open.time}</span>
                </div>
                <div className="mt-6 flex max-w-[62ch] flex-col gap-3.5 text-[14.5px] leading-[1.65] text-ink-2">
                  {open.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
              <form
                className="m-3 mt-0 flex flex-col gap-1 rounded-[10px] bg-paper p-2 pl-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_rgb(0_0_0/0.05)] transition-shadow duration-200 focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!reply.trim()) return;
                  onReply?.(open.id, reply.trim());
                  setSent(open.from);
                  setReply("");
                }}
              >
                <textarea
                  name="reply"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
                  }}
                  rows={2}
                  placeholder={`Reply to ${open.from.split(" ")[0]}…`}
                  aria-label="Reply"
                  className="w-full resize-none bg-transparent px-1 pt-1 text-[16px] sm:text-[14px] leading-relaxed text-ink outline-none placeholder:text-mute"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5 px-1 text-[12px] text-mute" aria-live="polite">
                    {sent && (
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="m4 12.5 5.5 5.5L20 7" pathLength={1} strokeDasharray={1} className="asta-inbox-a animate-[asta-inbox-tick_.4s_cubic-bezier(.16,1,.3,1)_both]" />
                      </svg>
                    )}
                    <span className={cx("truncate", sent && "text-ink-2")}>{sent ? `Reply sent to ${sent}` : "⌘ Enter to send"}</span>
                  </span>
                  <Button type="submit" size="sm" variant="accent" disabled={!reply.trim()}>
                    Send
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-1 p-6 text-center">
              <p className="text-[14px] font-medium">No message open</p>
              <p className="text-[12.5px] text-mute">Pick one from the list.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Inbox;
