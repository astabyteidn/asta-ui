"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui213-in { from { opacity: 0; transform: translateX(6px) } }
@keyframes aui213-msg { from { opacity: 0; transform: translateY(4px) } }
@media (prefers-reduced-motion: reduce) { .aui213 * { animation: none !important; transition-duration: 0s !important } }`;

export interface MarginNote {
  id: string;
  author: string;
  /** Already formatted, e.g. "2h". */
  time: string;
  body: string;
}

export interface MarginThread {
  id: string;
  /** The paragraph it is pinned to. */
  paragraphId: string;
  notes: MarginNote[];
  resolved?: boolean;
}

export interface MarginParagraph {
  id: string;
  text: string;
}

export interface MarginCommentsProps {
  paragraphs: MarginParagraph[];
  defaultThreads?: MarginThread[];
  /** The signed-in person's name. */
  currentUser: string;
  title?: string;
  /** Called after a note is added. `threadId` is new when it starts a thread. */
  onReply?: (threadId: string, body: string) => void;
  onResolve?: (threadId: string, resolved: boolean) => void;
  className?: string;
}

const initials = (n: string) =>
  n
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

let seq = 0;

/**
 * aui-213 · Review comments pinned beside a document. Each thread sits next to its paragraph, picking one
 * marks the passage, and threads can be answered, resolved and reopened. On phones they fold under the text.
 */
export function MarginComments({ paragraphs, defaultThreads = [], currentUser, title = "Review", onReply, onResolve, className }: MarginCommentsProps) {
  const uid = useId();
  const [threads, setThreads] = useState(defaultThreads);
  const [active, setActive] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [showResolved, setShowResolved] = useState(false);
  const [said, setSaid] = useState("");

  const open = threads.filter((t) => !t.resolved).length;
  const resolvedCount = threads.length - open;

  const send = (e: { preventDefault(): void }, t: MarginThread) => {
    e.preventDefault();
    const body = (draft[t.id] ?? "").trim();
    if (!body) return;
    const note = { id: `n${++seq}`, author: currentUser, time: "now", body };
    setThreads((list) => list.map((x) => (x.id === t.id ? { ...x, notes: [...x.notes, note] } : x)));
    setDraft((d) => ({ ...d, [t.id]: "" }));
    setSaid("Comment added");
    onReply?.(t.id, body);
  };

  const resolve = (t: MarginThread, value: boolean) => {
    setThreads((list) => list.map((x) => (x.id === t.id ? { ...x, resolved: value } : x)));
    if (value) setActive(null);
    setSaid(value ? "Thread resolved" : "Thread reopened");
    onResolve?.(t.id, value);
  };

  const start = (p: MarginParagraph) => {
    const id = `t${++seq}`;
    setThreads((list) => [...list, { id, paragraphId: p.id, notes: [] }]);
    setActive(id);
  };

  const discard = (t: MarginThread) => {
    if (t.notes.length) return;
    setThreads((list) => list.filter((x) => x.id !== t.id));
    setActive(null);
  };

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "aui213 w-full overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui213" precedence="asta">{CSS}</style>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em]">
            {title}
          </h3>
          <p className="mt-0.5 text-[13px] tabular-nums text-mute">
            {open} open · {resolvedCount} resolved
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-ink-2">
          <span className="relative inline-flex">
            <input type="checkbox" role="switch" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} className="peer absolute inset-0 cursor-pointer opacity-0" />
            <span aria-hidden className="h-5 w-8 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)] transition-[background-color] duration-200 peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50" />
            <span aria-hidden className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.2),0_0_0_0.5px_rgb(0_0_0/0.06)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] peer-checked:translate-x-3" />
          </span>
          Show resolved
        </label>
      </header>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>

      <div className="divide-y divide-line sm:divide-y-0">
        {paragraphs.map((p) => {
          const mine = threads.filter((t) => t.paragraphId === p.id && (showResolved || !t.resolved));
          const marked = mine.some((t) => t.id === active);
          return (
            <div key={p.id} className="group/para grid grid-cols-[minmax(0,1fr)] gap-2 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_268px] sm:gap-6 sm:px-6">
              <div className="relative">
                <p
                  className={cx(
                    "text-pretty rounded-[6px] text-[14.5px] leading-[1.75] text-ink-2 transition-[background-color,box-shadow,color] duration-200",
                    marked && "text-ink",
                    marked && "bg-[color-mix(in_srgb,var(--color-brand)_9%,transparent)] shadow-[-8px_0_0_color-mix(in_srgb,var(--color-brand)_9%,transparent),8px_0_0_color-mix(in_srgb,var(--color-brand)_9%,transparent),inset_2px_0_0_var(--color-brand)]",
                  )}
                >
                  {p.text}
                </p>
                <button
                  type="button"
                  onClick={() => start(p)}
                  className="mt-1 inline-flex h-7 items-center gap-1.5 rounded-[6px] px-1.5 text-[12px] font-medium text-mute opacity-100 outline-none transition-[opacity,color,background-color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-brand/50 sm:opacity-0 sm:group-hover/para:opacity-100 [@media(hover:none)]:opacity-100"
                >
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
                    <path d="M2.5 3.5h11v7.5H8l-3 2.5V11H2.5z" />
                  </svg>
                  Comment on this paragraph
                </button>
              </div>

              <div className="grid content-start gap-2">
                {mine.map((t) => {
                  const on = t.id === active;
                  const first = t.notes[0];
                  if (t.resolved)
                    return (
                      <div key={t.id} className="flex items-center justify-between gap-2 rounded-[10px] bg-paper-2 px-3 py-2.5 text-[12px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" style={{ animation: "aui213-in .35s cubic-bezier(.16,1,.3,1) both" }}>
                        <span className="flex min-w-0 items-center gap-1.5">
                          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-ink-2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <circle cx="8" cy="8" r="6" />
                            <path d="m5.5 8.2 1.8 1.8 3.2-3.6" />
                          </svg>
                          <span className="truncate">Resolved · {first ? `${first.author.split(" ")[0]}: ${first.body}` : "Empty thread"}</span>
                        </span>
                        <button type="button" onClick={() => resolve(t, false)} className="shrink-0 rounded-[5px] px-1 font-medium text-ink outline-none transition-[color] duration-150 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand/50">
                          Reopen
                        </button>
                      </div>
                    );
                  return (
                    <article
                      key={t.id}
                      aria-label={first ? `Thread by ${first.author}` : "New comment"}
                      onFocusCapture={() => setActive(t.id)}
                      onClick={() => setActive(t.id)}
                      className={cx(
                        "rounded-[12px] bg-paper p-3.5 transition-[box-shadow,transform] duration-200 ease-[cubic-bezier(.16,1,.3,1)]",
                        on
                          ? "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1.5px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_12%,transparent),0_12px_28px_-14px_color-mix(in_srgb,var(--color-ink)_30%,transparent)] sm:-translate-x-1"
                          : "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_7%,transparent)] hover:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_20%,transparent),0_4px_12px_-6px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]",
                      )}
                      style={{ animation: "aui213-in .35s cubic-bezier(.16,1,.3,1) both" }}
                    >
                      <ul className="grid gap-3">
                        {t.notes.map((n) => (
                          <li key={n.id} className="flex gap-2.5" style={{ animation: "aui213-msg .3s cubic-bezier(.16,1,.3,1) both" }}>
                            <span aria-hidden className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-medium", n.author === currentUser ? "bg-[color-mix(in_srgb,var(--color-brand)_12%,var(--color-paper))] text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_20%,transparent)]" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]")}>
                              {initials(n.author)}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[12px] leading-6">
                                <span className="font-medium text-ink">{n.author === currentUser ? "You" : n.author}</span> <span className="tabular-nums text-mute">· {n.time}</span>
                              </p>
                              <p className="text-pretty text-[13px] leading-[1.5] text-ink-2">{n.body}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                      {(on || t.notes.length === 0) && (
                        <form onSubmit={(e) => send(e, t)} className={cx(t.notes.length > 0 && "mt-3 border-t border-line pt-3")}>
                          <label htmlFor={`${uid}-${t.id}`} className="sr-only">
                            {t.notes.length ? "Reply" : "Comment"}
                          </label>
                          <textarea
                            id={`${uid}-${t.id}`}
                            name="comment"
                            rows={2}
                            autoFocus={t.notes.length === 0}
                            value={draft[t.id] ?? ""}
                            onChange={(e) => setDraft((d) => ({ ...d, [t.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(e, t);
                              if (e.key === "Escape") {
                                if (t.notes.length) setActive(null);
                                else discard(t);
                              }
                            }}
                            placeholder={t.notes.length ? "Reply…" : "Add a comment…"}
                            className="block w-full resize-none rounded-[8px] bg-paper-2 px-2.5 py-2 text-[16px] leading-[1.45] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none transition-[box-shadow,background-color] duration-150 placeholder:text-mute focus-visible:bg-paper focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] sm:text-[13px]"
                          />
                          <div className="mt-2 flex items-center justify-between gap-2">
                            {t.notes.length ? (
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => resolve(t, true)}
                                iconLeft={
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                    <path d="m4 12 5.5 5.5L20 7" />
                                  </svg>
                                }
                              >
                                Resolve
                              </Button>
                            ) : (
                              <Button variant="ghost" size="xs" onClick={() => discard(t)}>
                                Cancel
                              </Button>
                            )}
                            <Button type="submit" size="xs" disabled={!(draft[t.id] ?? "").trim()}>
                              {t.notes.length ? "Reply" : "Post comment"}
                            </Button>
                          </div>
                        </form>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default MarginComments;
