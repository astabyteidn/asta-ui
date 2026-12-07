"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui214-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes aui214-pop { 0% { transform: scale(.9) } 60% { transform: scale(1.08) } 100% { transform: none } }
@media (prefers-reduced-motion: reduce) { .aui214 * { animation: none !important; transition-duration: 0s !important } }`;

export type ActivityEventKind = "status" | "assign" | "label" | "link" | "close" | "reopen";

export interface ActivityComment {
  type: "comment";
  id: string;
  author: string;
  time: string;
  body: string;
  /** Emoji to the names of people who reacted. */
  reactions?: Record<string, string[]>;
}

export interface ActivityEvent {
  type: "event";
  id: string;
  kind: ActivityEventKind;
  actor: string;
  /** What happened, written to follow the name: "moved this to In review". */
  text: ReactNode;
  time: string;
}

export type IssueActivityItem = ActivityComment | ActivityEvent;

export interface IssueActivityProps {
  defaultItems: IssueActivityItem[];
  currentUser: string;
  /** Reactions offered on each comment. */
  emojis?: string[];
  /** Whether the issue starts closed. */
  defaultClosed?: boolean;
  /** Runs of this many events or more fold into one line. Default 3. */
  foldAfter?: number;
  onComment?: (body: string) => void;
  onToggleClosed?: (closed: boolean) => void;
  className?: string;
}

const ICON: Record<ActivityEventKind, string> = {
  status: "M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM8 5v3l2 1.5",
  assign: "M8 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3.5 13.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5",
  label: "M2.5 2.5h5l6 6-5 5-6-6z",
  link: "M6.5 9.5 9.5 6.5M7 4.5l1-1a2.8 2.8 0 0 1 4 4l-1 1M9 11.5l-1 1a2.8 2.8 0 0 1-4-4l1-1",
  close: "m3.5 8.5 3 3 6-7",
  reopen: "M3 8a5 5 0 1 0 1.5-3.5M3 2.5v3h3",
};

const initials = (n: string) =>
  n
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

function Event({ ev, me }: { ev: ActivityEvent; me: string }) {
  return (
    <li className="relative flex items-center gap-3 py-1.5 pl-[3px]" style={{ animation: "aui214-in .35s cubic-bezier(.16,1,.3,1) both" }}>
      <span aria-hidden className={cx("relative z-[1] grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full", ev.kind === "close" ? "bg-brand text-on-brand shadow-[0_0_0_3px_var(--color-paper),inset_0_1px_0_rgb(255_255_255/0.2)]" : "bg-paper-2 text-ink-2 shadow-[0_0_0_3px_var(--color-paper),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]")}>
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={ICON[ev.kind]} />
        </svg>
      </span>
      <p className="min-w-0 text-[12.5px] leading-[1.5] text-ink-2">
        <span className="font-medium text-ink">{ev.actor === me ? "You" : ev.actor}</span> {ev.text} <span className="tabular-nums text-mute">· {ev.time}</span>
      </p>
    </li>
  );
}

let seq = 0;

/**
 * aui-214 · An issue's history: comments and changes on one timeline. Runs of small changes fold into one line,
 * comments take reactions, and the composer can comment and close the issue in one go.
 */
export function IssueActivity({ defaultItems, currentUser, emojis = ["👍", "🎉", "👀"], defaultClosed = false, foldAfter = 3, onComment, onToggleClosed, className }: IssueActivityProps) {
  const uid = useId();
  const [items, setItems] = useState(defaultItems);
  const [closed, setClosed] = useState(defaultClosed);
  const [text, setText] = useState("");
  const [unfolded, setUnfolded] = useState<string[]>([]);
  const [error, setError] = useState(false);

  const react = (id: string, emoji: string) =>
    setItems((list) =>
      list.map((it) => {
        if (it.type !== "comment" || it.id !== id) return it;
        const who = it.reactions?.[emoji] ?? [];
        const next = who.includes(currentUser) ? who.filter((w) => w !== currentUser) : [...who, currentUser];
        return { ...it, reactions: { ...it.reactions, [emoji]: next } };
      }),
    );

  const submit = (e: { preventDefault(): void }, toggle = false) => {
    e.preventDefault();
    const body = text.trim();
    if (!body && !toggle) {
      setError(true);
      return;
    }
    const add: IssueActivityItem[] = [];
    if (body) add.push({ type: "comment", id: `c${++seq}`, author: currentUser, time: "now", body });
    if (toggle) add.push({ type: "event", id: `e${++seq}`, kind: closed ? "reopen" : "close", actor: currentUser, text: closed ? "reopened this" : "closed this as done", time: "now" });
    setItems((list) => [...list, ...add]);
    if (body) onComment?.(body);
    if (toggle) {
      setClosed(!closed);
      onToggleClosed?.(!closed);
    }
    setText("");
    setError(false);
  };

  // Group consecutive events so long runs can fold.
  const blocks: ({ fold: string; events: ActivityEvent[] } | IssueActivityItem)[] = [];
  for (const it of items) {
    const last = blocks[blocks.length - 1];
    if (it.type === "event" && last && "fold" in last) last.events.push(it);
    else if (it.type === "event") blocks.push({ fold: it.id, events: [it] });
    else blocks.push(it);
  }

  return (
    <section aria-label="Activity" className={cx("aui214 w-full", className)}>
      <style href="asta-aui214" precedence="asta">{CSS}</style>
      <ol className="relative grid gap-1 before:absolute before:bottom-4 before:left-4 before:top-4 before:w-px before:bg-line" aria-live="polite">
        {blocks.map((b) => {
          if ("fold" in b) {
            const open = unfolded.includes(b.fold) || b.events.length < foldAfter;
            if (open) return b.events.map((ev) => <Event key={ev.id} ev={ev} me={currentUser} />);
            const people = [...new Set(b.events.map((e) => (e.actor === currentUser ? "You" : e.actor.split(" ")[0])))];
            return [
              <Event key={b.events[0]!.id} ev={b.events[0]!} me={currentUser} />,
              <li key={`${b.fold}-more`} className="relative py-1 pl-[42px]">
                <button
                  type="button"
                  onClick={() => setUnfolded((u) => [...u, b.fold])}
                  className="inline-flex h-7 items-center gap-1.5 rounded-[7px] bg-paper-2 px-2.5 text-[12px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none transition-[color,background-color,box-shadow] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  Show {b.events.length - 1} more changes
                  <span className="font-normal text-mute">by {people.join(", ")}</span>
                </button>
              </li>,
            ];
          }
          if (b.type === "event") return <Event key={b.id} ev={b} me={currentUser} />;
          const c = b;
          return (
            <li key={c.id} className="relative flex gap-3 py-2" style={{ animation: "aui214-in .4s cubic-bezier(.16,1,.3,1) both" }}>
              <span aria-hidden className={cx("relative z-[1] grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-medium", c.author === currentUser ? "bg-[color-mix(in_srgb,var(--color-brand)_12%,var(--color-paper))] text-brand shadow-[0_0_0_3px_var(--color-paper),inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_20%,transparent)]" : "bg-paper-2 text-ink-2 shadow-[0_0_0_3px_var(--color-paper),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]")}>
                {initials(c.author)}
              </span>
              <article className="min-w-0 flex-1 rounded-[12px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_7%,transparent),0_8px_20px_-14px_color-mix(in_srgb,var(--color-ink)_18%,transparent)]">
                <header className="flex items-center justify-between gap-2 px-4 pt-3 text-[12.5px]">
                  <p className="min-w-0 truncate">
                    <span className="font-medium text-ink">{c.author === currentUser ? "You" : c.author}</span> <span className="tabular-nums text-mute">commented · {c.time}</span>
                  </p>
                </header>
                <p className="whitespace-pre-line text-pretty px-4 pb-3 pt-1.5 text-[13.5px] leading-[1.6] text-ink-2">{c.body}</p>
                <div className="flex flex-wrap items-center gap-1 px-3.5 pb-3" role="group" aria-label="Reactions">
                  {emojis.map((em) => {
                    const who = c.reactions?.[em] ?? [];
                    const mine = who.includes(currentUser);
                    if (!who.length && !mine) return null;
                    return (
                      <button
                        key={em}
                        type="button"
                        aria-pressed={mine}
                        aria-label={`${em} ${who.length}, ${who.join(", ")}`}
                        title={who.join(", ")}
                        onClick={() => react(c.id, em)}
                        className={cx(
                          "inline-flex h-7 items-center gap-1 rounded-[7px] px-2 text-[12px] font-medium tabular-nums outline-none transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50",
                          mine ? "bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_40%,transparent)]" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]",
                        )}
                      >
                        <span key={who.length} aria-hidden style={{ animation: mine ? "aui214-pop .35s cubic-bezier(.16,1,.3,1)" : undefined }}>
                          {em}
                        </span>
                        {who.length}
                      </button>
                    );
                  })}
                  <span className="ml-0.5 inline-flex gap-0.5">
                    {emojis
                      .filter((em) => !(c.reactions?.[em] ?? []).length)
                      .map((em) => (
                        <button key={em} type="button" onClick={() => react(c.id, em)} aria-label={`React with ${em}`} className="grid h-7 w-7 place-items-center rounded-[7px] text-[13px] opacity-55 grayscale outline-none transition-[opacity,background-color,filter] duration-150 hover:bg-paper-2 hover:opacity-100 hover:grayscale-[0] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-brand/50">
                          <span aria-hidden>{em}</span>
                        </button>
                      ))}
                  </span>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <form onSubmit={(e: FormEvent) => submit(e)} className="mt-4 flex gap-3">
        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-brand)_12%,var(--color-paper))] text-[11px] font-medium text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_20%,transparent)]">
          {initials(currentUser)}
        </span>
        <div className="min-w-0 flex-1 rounded-[12px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow] duration-150 has-[textarea:focus-visible]:shadow-[0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]">
          <label htmlFor={`${uid}-c`} className="sr-only">
            Add a comment
          </label>
          <textarea
            id={`${uid}-c`}
            name="comment"
            rows={3}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (e.target.value.trim()) setError(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(e);
            }}
            aria-invalid={error || undefined}
            aria-describedby={error ? `${uid}-err` : undefined}
            placeholder="Leave a comment. ⌘ Enter to send."
            className="block w-full resize-none rounded-t-[12px] bg-transparent px-4 pt-3 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-mute sm:text-[13.5px]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 pb-2.5">
            <p id={`${uid}-err`} className="flex min-h-[18px] items-center gap-1.5 pl-1 text-[12px] font-medium text-ink">
              {error && (
                <>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7.5v5" />
                    <path d="M12 16.25h.01" />
                  </svg>
                  Write something first, or close without a comment.
                </>
              )}
            </p>
            <div className="ml-auto flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => submit(e, true)}
                iconLeft={
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={closed ? ICON.reopen : ICON.close} />
                  </svg>
                }
              >
                {closed ? (text.trim() ? "Reopen with comment" : "Reopen issue") : text.trim() ? "Close with comment" : "Close issue"}
              </Button>
              <Button type="submit" size="sm">
                Comment
              </Button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}

export default IssueActivity;
