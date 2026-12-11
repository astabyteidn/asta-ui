"use client";

import { useId, useRef, useState } from "react";
import { Avatar } from "@/components/kit/avatar";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";
const SPRING = "linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938,1.077 20.4%,1.121 22.5%,1.149 25.5%,1.163,1.154 34.6%,1.017 52.2%,.993 62.5%,.998 85%,1)";

export interface CommentAuthor {
  name: string;
  src?: string;
}
export interface CommentItem {
  id: string;
  author: CommentAuthor;
  /** Already formatted, e.g. "2h" or "Yesterday". */
  time: string;
  body: string;
  likes?: number;
  liked?: boolean;
  /** One level only. Replying to a reply adds to the same list. */
  replies?: CommentItem[];
}
export interface CommentsProps {
  defaultComments: CommentItem[];
  currentUser: CommentAuthor;
  title?: string;
  /** Called after a comment is added. `parentId` is set for replies. */
  onPost?: (body: string, parentId?: string) => void;
  className?: string;
}

/* ---------- composer ---------- */

function Composer({
  user,
  label,
  placeholder,
  initial = "",
  autoFocus,
  onSubmit,
  onCancel,
}: {
  user: CommentAuthor;
  label: string;
  placeholder: string;
  initial?: string;
  autoFocus?: boolean;
  onSubmit: (body: string) => void;
  onCancel?: () => void;
}) {
  const [text, setText] = useState(initial);
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const empty = !text.trim();
  const send = () => {
    if (empty) return;
    onSubmit(text.trim());
    setText("");
    area.current?.focus();
  };

  return (
    <div className="flex gap-3">
      <Avatar name={user.name} src={user.src} size="sm" />
      <div className="min-w-0 flex-1 rounded-[10px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] transition-shadow duration-200 focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        {/* field-sizing lets the box grow with its text, no JS needed. */}
        <textarea
          ref={area}
          id={id}
          name="body"
          rows={1}
          value={text}
          autoFocus={autoFocus}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onFocus={(e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              send();
            } else if (e.key === "Escape" && onCancel) {
              e.preventDefault();
              onCancel();
            }
          }}
          className="block max-h-40 min-h-[44px] w-full resize-none bg-transparent px-3 pt-2.5 text-[16px] sm:text-[14px] leading-relaxed text-ink outline-none [field-sizing:content] placeholder:text-mute"
        />
        <div className="flex items-center justify-end gap-1.5 px-2 pb-2">
          {onCancel && (
            <Button variant="ghost" size="xs" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button variant="accent" size="xs" disabled={empty} onClick={send} kbd="⌘↵">
            {label}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- one comment ---------- */

function Like({ count, liked, pop, onToggle }: { count: number; liked: boolean; pop: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={`Like, ${count}`}
      onClick={onToggle}
      className={cx(
        "relative inline-flex h-7 items-center gap-1.5 rounded-lg before:absolute before:inset-x-0 before:-inset-y-2 px-2 text-[12.5px] font-medium tabular-nums outline-none transition-[background-color,color,scale] duration-150 active:scale-95 focus-visible:ring-2 focus-visible:ring-brand/50",
        liked ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "text-mute hover:bg-ink/6 hover:text-ink",
      )}
    >
      <span className="relative flex">
      {pop && liked && <span aria-hidden className="absolute -inset-1.5 rounded-full border-[1.5px] border-brand opacity-0" style={{ animation: `kit-cm-burst .55s ${CURVE}` }} />}
      <svg
        key={liked ? "on" : "off"}
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.75" strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        style={pop && liked ? { animation: `kit-cm-pop .6s ${SPRING}` } : undefined}
      >
        <path d="M12 20.5L4.56 11.65A4.5 4.5 0 1 1 12 6.69A4.5 4.5 0 1 1 19.44 11.65Z" />
      </svg>
      </span>
      <span className="relative inline-flex overflow-hidden">
        <span key={count} style={pop ? { animation: `${liked ? "kit-cm-roll" : "kit-cm-drop"} .35s ${CURVE}` } : undefined}>
          {count}
        </span>
      </span>
    </button>
  );
}

/** A reply hangs off its parent's line with a small rounded corner. */
const ELBOW = "relative before:absolute before:-left-[28.5px] before:-top-4 before:h-8 before:w-5 before:rounded-bl-[10px] before:border-b before:border-l before:border-ink/12";

/**
 * A discussion thread: avatar, name and time on each comment, replies one level deep, a like pill that
 * pops, and a composer that grows with its text. New comments rise in on a blue wash that fades. ⌘/Ctrl + Enter posts and
 * Escape closes a reply box.
 */
export function Comments({ defaultComments, currentUser, title = "Discussion", onPost, className }: CommentsProps) {
  const [comments, setComments] = useState(defaultComments);
  const [replyTo, setReplyTo] = useState<{ parent: string; mention?: string } | null>(null);
  const [fresh, setFresh] = useState<string[]>([]);
  const [popped, setPopped] = useState<string | null>(null);
  const replyButtons = useRef(new Map<string, HTMLButtonElement>());
  const seq = useRef(0);

  const total = comments.reduce((n, c) => n + 1 + (c.replies?.length ?? 0), 0);

  const post = (body: string, parent?: string) => {
    const item: CommentItem = { id: `new-${++seq.current}`, author: currentUser, time: "Just now", body, likes: 0 };
    setComments((list) => (parent ? list.map((c) => (c.id === parent ? { ...c, replies: [...(c.replies ?? []), item] } : c)) : [...list, item]));
    setFresh((f) => [...f, item.id]);
    onPost?.(body, parent);
  };

  const toggleLike = (id: string) => {
    const flip = (c: CommentItem): CommentItem =>
      c.id === id ? { ...c, liked: !c.liked, likes: (c.likes ?? 0) + (c.liked ? -1 : 1) } : { ...c, replies: c.replies?.map(flip) };
    setComments((list) => list.map(flip));
    setPopped(id);
  };

  const closeReply = () => {
    const parent = replyTo?.parent;
    setReplyTo(null);
    if (parent) replyButtons.current.get(parent)?.focus();
  };

  const row = (c: CommentItem, parent: string, line?: boolean) => (
    <article key={c.id} className={cx("relative flex gap-3", line && "after:absolute after:bottom-0 after:left-[15.5px] after:top-10 after:w-px after:bg-ink/12")} style={fresh.includes(c.id) ? { animation: `kit-cm-in .55s ${CURVE} both` } : undefined}>
      {fresh.includes(c.id) && <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-xl bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] opacity-0" style={{ animation: "kit-cm-wash 1.8s ease-out" }} />}
      <Avatar name={c.author.name} src={c.author.src} size="sm" />
      <div className="relative min-w-0 flex-1">
        <header className="flex items-baseline gap-2">
          <span className="text-[14px] font-medium tracking-[-0.01em] text-ink">{c.author.name}</span>
          <span className="text-[12.5px] text-mute">{c.time}</span>
        </header>
        <p className="mt-0.5 whitespace-pre-wrap break-words text-[14px] leading-relaxed text-ink-2">{c.body}</p>
        <div className="-ml-2 mt-1 flex items-center gap-0.5">
          <Like count={c.likes ?? 0} liked={!!c.liked} pop={popped === c.id} onToggle={() => toggleLike(c.id)} />
          <button
            ref={(el) => {
              if (el && c.id === parent) replyButtons.current.set(parent, el);
            }}
            type="button"
            onClick={() => setReplyTo({ parent, mention: c.id === parent ? undefined : c.author.name.split(" ")[0] })}
            className="relative inline-flex h-7 items-center rounded-lg before:absolute before:inset-x-0 before:-inset-y-2 px-2 text-[12.5px] font-medium text-mute outline-none transition-colors hover:bg-ink/6 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Reply
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <section aria-label={title} className={cx("kit-cm w-full max-w-[560px]", className)}>
      <style href="asta-comments" precedence="asta">{`
        @keyframes kit-cm-in { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        @keyframes kit-cm-wash { 0%, 40% { opacity: 1; } to { opacity: 0; } }
        @keyframes kit-cm-pop { from { transform: scale(.55); } }
        @keyframes kit-cm-burst { from { opacity: .9; transform: scale(.5); } to { opacity: 0; transform: scale(1.35); } }
        @keyframes kit-cm-drop { from { opacity: 0; transform: translateY(-70%); } to { opacity: 1; transform: none; } }
        @keyframes kit-cm-roll { from { opacity: 0; transform: translateY(70%); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .kit-cm, .kit-cm * { animation: none !important; transition-duration: 0s !important; } }
      `}</style>

      <h3 className="mb-5 flex items-center gap-2 text-[16px] font-medium tracking-[-0.015em] text-ink">
        {title}
        <span className="flex h-5 min-w-5 items-center justify-center overflow-hidden rounded-md bg-ink/6 px-1.5 text-[12px] tabular-nums text-ink-2">
          <span key={total} style={fresh.length ? { animation: `kit-cm-roll .35s ${CURVE}` } : undefined}>
            {total}
          </span>
        </span>
      </h3>

      <div className="flex flex-col gap-6">
        {comments.map((c) => (
          <div key={c.id}>
            {row(c, c.id, !!c.replies?.length || replyTo?.parent === c.id)}
            {(!!c.replies?.length || replyTo?.parent === c.id) && (
              <div className="relative mt-4 flex flex-col gap-4 pl-11">
                {c.replies?.map((r, i) => (
                  <div key={r.id} className={cx(ELBOW, (i < c.replies!.length - 1 || replyTo?.parent === c.id) && "after:absolute after:-bottom-px after:-left-[28.5px] after:top-0 after:w-px after:bg-ink/12")}>
                    {row(r, c.id)}
                  </div>
                ))}
                {replyTo?.parent === c.id && (
                  <div className={ELBOW} style={{ animation: `kit-cm-in .4s ${CURVE} both` }}>
                    <Composer
                      key={replyTo.mention ?? "reply"}
                      user={currentUser}
                      label="Reply"
                      placeholder={`Reply to ${c.author.name.split(" ")[0]}…`}
                      initial={replyTo.mention ? `@${replyTo.mention} ` : ""}
                      autoFocus
                      onSubmit={(body) => {
                        post(body, c.id);
                        closeReply();
                      }}
                      onCancel={closeReply}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 border-t border-ink/8 pt-5">
        <Composer user={currentUser} label="Comment" placeholder="Add a comment…" onSubmit={(body) => post(body)} />
      </div>
    </section>
  );
}

export default Comments;
