"use client";

import { useId, useState } from "react";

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
        "aui213 w-full overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]",
        className,
      )}
    >
      <style href="asta-aui213" precedence="asta">{CSS}</style>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
        <div>
          <h3 id={`${uid}-t`} className="text-[15px] font-medium tracking-[-0.01em]">
            {title}
          </h3>
          <p className="text-[12.5px] text-mute">
            {open} open · {resolvedCount} resolved
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-ink-2">
          <input type="checkbox" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} className="h-4 w-4 cursor-pointer accent-[var(--color-brand)]" />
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
            <div key={p.id} className="group/para grid gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_260px] sm:gap-5 sm:px-5">
              <div className="relative">
                <p
                  className={cx(
                    "rounded-[6px] text-[14.5px] leading-[1.75] text-ink transition-[background-color,box-shadow] duration-200",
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
                      <div key={t.id} className="flex items-center justify-between gap-2 rounded-[10px] bg-paper-2 px-3 py-2 text-[12px] text-mute" style={{ animation: "aui213-in .35s cubic-bezier(.16,1,.3,1) both" }}>
                        <span className="min-w-0 truncate">✓ Resolved · {first ? `${first.author.split(" ")[0]}: ${first.body}` : "Empty thread"}</span>
                        <button type="button" onClick={() => resolve(t, false)} className="shrink-0 rounded-[5px] font-medium text-ink underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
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
                        "rounded-[11px] bg-paper p-3 transition-[box-shadow,transform] duration-200 ease-[cubic-bezier(.16,1,.3,1)]",
                        on ? "shadow-[inset_0_0_0_1.5px_var(--color-brand),0_10px_24px_-14px_rgb(0_0_0/0.3)] sm:-translate-x-1" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]",
                      )}
                      style={{ animation: "aui213-in .35s cubic-bezier(.16,1,.3,1) both" }}
                    >
                      <ul className="grid gap-2.5">
                        {t.notes.map((n) => (
                          <li key={n.id} className="flex gap-2" style={{ animation: "aui213-msg .3s cubic-bezier(.16,1,.3,1) both" }}>
                            <span aria-hidden className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full text-[9.5px] font-medium", n.author === currentUser ? "bg-brand text-on-brand" : "bg-ink text-paper")}>
                              {initials(n.author)}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[12px]">
                                <span className="font-medium text-ink">{n.author === currentUser ? "You" : n.author}</span> <span className="text-mute">· {n.time}</span>
                              </p>
                              <p className="text-[13px] leading-[1.5] text-ink-2">{n.body}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                      {(on || t.notes.length === 0) && (
                        <form onSubmit={(e) => send(e, t)} className={cx(t.notes.length > 0 && "mt-2.5")}>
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
                            className="block w-full resize-none rounded-[8px] bg-paper-2 px-2.5 py-2 text-[16px] leading-[1.45] text-ink outline-none placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand)] sm:text-[13px]"
                          />
                          <div className="mt-2 flex items-center justify-between gap-2">
                            {t.notes.length ? (
                              <button type="button" onClick={() => resolve(t, true)} className="inline-flex h-7 items-center gap-1 rounded-[6px] px-1.5 text-[12px] font-medium text-ink-2 outline-none hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
                                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                  <path d="m3.5 8.5 3 3 6-7" />
                                </svg>
                                Resolve
                              </button>
                            ) : (
                              <button type="button" onClick={() => discard(t)} className="h-7 rounded-[6px] px-1.5 text-[12px] font-medium text-ink-2 outline-none hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
                                Cancel
                              </button>
                            )}
                            <button
                              type="submit"
                              disabled={!(draft[t.id] ?? "").trim()}
                              className="h-7 rounded-[6px] bg-ink px-2.5 text-[12px] font-medium text-paper outline-none transition-[opacity,transform] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[.97] disabled:opacity-35"
                            >
                              {t.notes.length ? "Reply" : "Post comment"}
                            </button>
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
