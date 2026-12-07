"use client";

import { useEffect, useId, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui216-open { from { opacity: 0; transform: translateY(10px) scale(.95) } to { opacity: 1; transform: none } }
@keyframes aui216-msg { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui216-dot { 0%, 80%, 100% { opacity: .3; transform: none } 40% { opacity: 1; transform: translateY(-2px) } }
@media (prefers-reduced-motion: reduce) { .aui216 * { animation: none !important; transition: none !important } }
`;

export interface SupportMessage {
  id: string;
  from: "bot" | "agent" | "me" | "system";
  text: string;
  /** Shown above agent messages. */
  name?: string;
}

export interface SupportChatWidgetProps {
  /** Team name in the header. */
  team?: string;
  /** Under the name, e.g. "Usually replies in 5 min". */
  status?: string;
  greeting?: string;
  /** Tap-to-send replies shown under the greeting. "Talk to a person" hands over to a human. */
  quickReplies?: string[];
  /** Returns the reply to a message. Reject (with a message) to show a send error. */
  onSend?: (text: string, history: SupportMessage[]) => Promise<string>;
  /** Called when the person asks for a human. Resolve with the agent's name. */
  onHandoff?: () => Promise<string>;
  /** `fixed` pins it to the window corner, `absolute` to the nearest positioned parent. */
  position?: "fixed" | "absolute";
  defaultOpen?: boolean;
  className?: string;
}

const HUMAN = "Talk to a person";
const QUICK = ["Billing question", "Reset my password", HUMAN];
const CANNED: Record<string, string> = {
  "Billing question": "Happy to help with billing. Your invoices are under Settings → Billing. Is it about a charge you don't recognise, or changing your plan?",
  "Reset my password": "I've sent a reset link to the email on your account. It works for 30 minutes. Didn't get it? Check spam, or tell me and I'll send another.",
};
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
let seq = 0;
const mid = () => `m${++seq}`;

/**
 * aui-216 · A support chat widget. Signature: a corner launcher that grows into a small chat window, quick replies
 * under the greeting, a typing indicator while the bot answers, a hand-off to a real person with a join notice, and
 * an unread count on the launcher while it's closed.
 */
export function SupportChatWidget({
  team = "Astabyte Support",
  status = "Usually replies in 5 min",
  greeting = "Hi! I'm the Astabyte assistant. Ask me anything, or pick a topic below.",
  quickReplies = QUICK,
  onSend,
  onHandoff,
  position = "fixed",
  defaultOpen = false,
  className,
}: SupportChatWidgetProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [msgs, setMsgs] = useState<SupportMessage[]>([{ id: "hello", from: "bot", text: greeting }]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [human, setHuman] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const openRef = useRef(open);
  const wantFocus = useRef(false);
  const alive = useRef(true);

  useEffect(() => {
    openRef.current = open;
    if (open && wantFocus.current) field.current?.focus();
    wantFocus.current = false;
  }, [open]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  // Keep the newest message in view. One scroll per change, not per frame.
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing, open]);

  const push = (m: SupportMessage) => {
    setMsgs((p) => [...p, m]);
    if (!openRef.current && m.from !== "me") setUnread((n) => n + 1);
  };

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || typing) return;
    setDraft("");
    setError("");
    const mine: SupportMessage = { id: mid(), from: "me", text: t };
    const history = [...msgs, mine];
    setMsgs(history);
    setTyping(true);
    try {
      if (t === HUMAN && !human) {
        let name = "Nadia";
        if (onHandoff) name = await onHandoff();
        else await wait(1400);
        if (!alive.current) return;
        setHuman(name);
        push({ id: mid(), from: "system", text: `${name} from support joined the chat` });
        push({ id: mid(), from: "agent", name, text: "Hi, I'm here. What can I help you with?" });
      } else {
        let reply: string;
        if (onSend) reply = await onSend(t, history);
        else {
          await wait(1100);
          reply = CANNED[t] ?? "Thanks, I've noted that. Want me to bring in someone from the team?";
        }
        if (!alive.current) return;
        push(human ? { id: mid(), from: "agent", name: human, text: reply } : { id: mid(), from: "bot", text: reply });
      }
    } catch (err) {
      if (alive.current) setError(err instanceof Error && err.message ? err.message : "Message not sent. Check your connection and try again.");
    } finally {
      if (alive.current) setTyping(false);
    }
  };

  const close = () => {
    setOpen(false);
    launcher.current?.focus();
  };
  const pos = position === "fixed" ? "fixed" : "absolute";
  const showQuick = msgs.length === 1 && !typing;

  return (
    <div className={cx("aui216", className)}>
      <style href="asta-aui216" precedence="asta">
        {CSS}
      </style>
      {open && (
        <div
          id={`${id}-w`}
          role="dialog"
          aria-label={`Chat with ${team}`}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
          className={cx(
            pos,
            "bottom-[84px] right-4 z-50 flex h-[min(520px,calc(100%-100px))] w-[min(360px,calc(100%-32px))] origin-bottom-right flex-col overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_28px_60px_-20px_color-mix(in_srgb,var(--color-ink)_36%,transparent)]",
            position === "fixed" && "h-[min(520px,calc(100dvh-110px))] w-[min(360px,calc(100vw-32px))]",
          )}
          style={{ animation: `aui216-open .28s ${EASE} both` }}
        >
          <header className="flex items-center gap-3 border-b border-line px-4 py-3.5">
            <span className={cx("relative grid size-9 place-items-center rounded-full text-[13px] font-medium", human ? "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]" : "bg-brand bg-[image:linear-gradient(rgb(255_255_255/0.16),transparent)] text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_2px_6px_-2px_color-mix(in_srgb,var(--color-brand)_50%,transparent)]")}>
              {human ? human[0] : "A"}
              <span aria-hidden className="absolute -bottom-px -right-px size-2.5 rounded-full bg-brand ring-2 ring-paper" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{human ? `${human} · ${team}` : team}</p>
              <p className="truncate text-[12px] text-mute">{human ? "Online now" : status}</p>
            </div>
            <button type="button" onClick={close} aria-label="Close chat" className="grid size-9 place-items-center rounded-[8px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </header>

          <div ref={list} role="log" aria-live="polite" className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3.5 py-4">
            {msgs.map((m) =>
              m.from === "system" ? (
                <p key={m.id} className="flex items-center gap-2 py-1 text-[11.5px] text-mute before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line" style={{ animation: `aui216-msg .3s ${EASE} both` }}>
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className={cx("flex flex-col", m.from === "me" ? "items-end" : "items-start")} style={{ animation: `aui216-msg .3s ${EASE} both` }}>
                  {m.from === "agent" && <span className="mb-0.5 px-1 text-[11.5px] text-mute">{m.name}</span>}
                  <p
                    className={cx(
                      "max-w-[85%] whitespace-pre-wrap rounded-[12px] px-3 py-2 text-[13.5px] leading-relaxed",
                      m.from === "me" ? "rounded-br-[4px] bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]" : "rounded-bl-[4px] bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
                    )}
                  >
                    <span className="sr-only">{m.from === "me" ? "You: " : `${m.name ?? "Assistant"}: `}</span>
                    {m.text}
                  </p>
                </div>
              ),
            )}
            {showQuick && (
              <div className="flex flex-wrap justify-end gap-1.5 pt-1" role="group" aria-label="Suggested topics">
                {quickReplies.map((q, i) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    className={cx("h-8 rounded-[8px] bg-paper px-3 text-[12.5px] font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] transition-[box-shadow,color] duration-150 hover:text-brand hover:shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-brand)_45%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]", FOCUS)}
                    style={{ animation: `aui216-msg .35s ${EASE} ${120 + i * 50}ms both` }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            {typing && (
              <div role="status" className="flex w-fit items-center gap-1 rounded-[12px] rounded-bl-[4px] bg-paper-2 px-3 py-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" aria-label={human ? `${human} is typing` : "Assistant is typing"}>
                {[0, 1, 2].map((i) => (
                  <span key={i} aria-hidden className="size-1.5 rounded-full bg-ink-2" style={{ animation: `aui216-dot 1s ${EASE} ${i * 150}ms infinite` }} />
                ))}
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="flex items-center justify-between gap-2 border-t border-line bg-paper-2/70 px-3.5 py-2 text-[12.5px] text-ink">
              <span className="flex min-w-0 items-center gap-1.5">
                <svg viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7.5v5" />
                  <path d="M12 16.25h.01" />
                </svg>
                {error}
              </span>
              <button type="button" onClick={() => setError("")} className={cx("shrink-0 rounded-[6px] px-1.5 text-[12px] font-medium text-ink-2 hover:text-ink", FOCUS)}>
                Dismiss
              </button>
            </p>
          )}

          <form
            className="flex items-end gap-2 border-t border-line p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <label htmlFor={`${id}-in`} className="sr-only">
              Message
            </label>
            <textarea
              ref={field}
              id={`${id}-in`}
              name="message"
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(draft);
                }
              }}
              placeholder={human ? `Reply to ${human}…` : "Ask a question…"}
              className="max-h-24 min-h-9 flex-1 resize-none rounded-[10px] bg-paper-2 px-3 py-2 text-[16px] leading-snug text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none transition-[box-shadow,background-color] duration-150 placeholder:text-mute focus-visible:bg-paper focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] sm:text-[13.5px]"
            />
            <button type="submit" disabled={!draft.trim() || typing} aria-label="Send message" className={cx("grid size-9 shrink-0 place-items-center rounded-[9px] bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.2)] transition-[opacity,transform] duration-150 active:scale-[.95] disabled:opacity-30", FOCUS)}>
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 20V4" />
                <path d="m6 10 6-6 6 6" />
              </svg>
            </button>
          </form>
        </div>
      )}

      <button
        ref={launcher}
        type="button"
        aria-expanded={open}
        aria-controls={open ? `${id}-w` : undefined}
        aria-label={open ? "Close chat" : unread ? `Open chat, ${unread} new message${unread > 1 ? "s" : ""}` : `Chat with ${team}`}
        onClick={() => {
          if (open) close();
          else {
            wantFocus.current = true;
            setOpen(true);
            setUnread(0);
          }
        }}
        className={cx(
          pos,
          "bottom-4 right-4 z-50 grid size-14 place-items-center rounded-full bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_10px_28px_-8px_rgb(0_0_0/0.45)] transition-[transform] duration-200 hover:scale-[1.04] active:scale-[.96]",
          FOCUS,
        )}
        style={{ transitionTimingFunction: EASE }}
      >
        <svg viewBox="0 0 24 24" className={cx("absolute size-6 transition-[opacity,transform] duration-200", open ? "rotate-45 scale-90 opacity-0" : "opacity-100")} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3.5 20.5V6.5A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5V15a2.5 2.5 0 0 1-2.5 2.5H6.5Z" />
          <path d="M8 9h8" />
          <path d="M8 12.75h5" />
        </svg>
        <svg viewBox="0 0 24 24" className={cx("absolute size-6 transition-[opacity,transform] duration-200", open ? "opacity-100" : "-rotate-45 scale-90 opacity-0")} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
        {unread > 0 && !open && (
          <span aria-hidden className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-medium tabular-nums text-on-brand ring-2 ring-paper">
            {unread}
          </span>
        )}
      </button>
    </div>
  );
}

export default SupportChatWidget;
