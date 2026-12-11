"use client";

import { memo, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** The reply was stopped before it finished. */
  stopped?: boolean;
  /** The reply failed. `content` holds whatever arrived before the error. */
  failed?: boolean;
}

export interface AiChatSuggestion {
  /** Sent as the prompt. */
  text: string;
  /** A muted second line. */
  hint?: string;
  /** A 16px icon. Defaults to a chat bubble. */
  icon?: ReactNode;
}

export interface AiChatProps {
  /**
   * Produces the reply to the latest prompt. Return an async iterable of text chunks to stream it, or a
   * promise of the whole text. Stop the work when `signal` aborts.
   */
  onSend: (input: { prompt: string; messages: AiChatMessage[]; signal: AbortSignal }) => AsyncIterable<string> | Promise<string>;
  defaultMessages?: AiChatMessage[];
  /** Called whenever a message is added or a reply finishes. */
  onMessagesChange?: (messages: AiChatMessage[]) => void;
  /** Prompts shown while the conversation is empty: plain strings, or with an icon and a second line. */
  suggestions?: (string | AiChatSuggestion)[];
  title?: string;
  /** Shown above the suggestions while the conversation is empty. */
  greeting?: string;
  placeholder?: string;
  className?: string;
}

const KEYFRAMES = `@keyframes kit-ac-tok { from { opacity: 0 } }
@keyframes kit-ac-in { from { opacity: 0; transform: translateY(8px) } }
@keyframes kit-ac-wave { 0%, 60%, 100% { opacity: .35 } 30% { opacity: 1 } }
@keyframes kit-ac-breathe { 50% { opacity: .3 } }
@keyframes kit-ac-turn { 0% { transform: rotate(0) scale(1) } 50% { transform: rotate(45deg) scale(.78) } 100% { transform: rotate(90deg) scale(1) } }
@keyframes kit-ac-arrive { from { opacity: 0; transform: scale(.9) rotate(-20deg) } }
@keyframes kit-ac-pop { from { opacity: 0; transform: scale(.6) } }
@media (prefers-reduced-motion: reduce) { .kit-ac, .kit-ac * { animation: none !important; transition-duration: 0s !important; } }`;

let seq = 0;
const uid = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;

const THINKING = [..."Thinking"];

/** The assistant's sparkle. It turns slowly while a reply is on its way. */
function Mark({ live, big }: { live?: boolean; big?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "grid shrink-0 place-items-center",
        big
          ? "relative h-14 w-14 rounded-[16px] bg-brand bg-[image:linear-gradient(rgb(255_255_255/0.18),transparent)] text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_0_0_7px_color-mix(in_srgb,var(--color-brand)_10%,transparent),0_16px_36px_-8px_color-mix(in_srgb,var(--color-brand)_60%,transparent)]"
          : "h-7 w-7 rounded-lg bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-brand",
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className={big ? "h-7 w-7" : "h-3.5 w-3.5"}
        fill="currentColor"
        style={big ? { animation: `kit-ac-arrive .9s ${CURVE} .05s both` } : live ? { animation: `kit-ac-turn 1.8s ${CURVE} infinite` } : undefined}
      >
        <path d="M12 3.5c.7 4.6 2.4 6.3 7 7-4.6.7-6.3 2.4-7 7-.7-4.6-2.4-6.3-7-7 4.6-.7 6.3-2.4 7-7Z" />
        <path d="M19 16.5c.25 1.6.9 2.25 2.5 2.5-1.6.25-2.25.9-2.5 2.5-.25-1.6-.9-2.25-2.5-2.5 1.6-.25 2.25-.9 2.5-2.5Z" opacity=".55" />
      </svg>
    </span>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-7 w-7 place-items-center rounded-md text-mute outline-none transition-colors duration-150 hover:bg-ink/6 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 pointer-coarse:h-11 pointer-coarse:w-11"
    >
      {children}
    </button>
  );
}

const svg = { viewBox: "0 0 24 24", className: "h-4 w-4", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/** The tokens that arrived in one frame. Batches never change once added, so old ones skip re-rendering. */
const Batch = memo(function Batch({ tokens }: { tokens: string[] }) {
  return tokens.map((t, i) => (
    <span key={i} style={{ animation: `kit-ac-tok .5s ${CURVE}` }}>
      {t}
    </span>
  ));
});

interface MessageProps {
  m: AiChatMessage;
  live: boolean;
  waiting: boolean;
  parts?: string[][];
  isLast: boolean;
  copied: boolean;
  onCopy: (m: AiChatMessage) => void;
  onRegenerate: () => void;
}

/** One message. Memoised, so a streamed token re-renders only the reply it belongs to. */
const Message = memo(function Message({ m, live, waiting, parts, isLast, copied, onCopy, onRegenerate }: MessageProps) {
  if (m.role === "user") {
    return (
      <li className="flex justify-end" style={{ animation: `kit-ac-in .4s ${CURVE}` }}>
        <p className="max-w-[80%] whitespace-pre-wrap rounded-[14px] rounded-br-[5px] bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] px-3.5 py-2.5 text-[14px] leading-relaxed text-ink">{m.content}</p>
      </li>
    );
  }
  return (
    <li className="group flex gap-3">
      <Mark live={live} />
      <div className="min-w-0 flex-1 pt-0.5">
        {live && waiting ? (
          // A light runs through the letters.
          <span role="img" className="inline-flex h-6 items-center text-[14px] text-ink" aria-label="Thinking">
            {THINKING.map((c, i) => (
              <span key={i} style={{ animation: `kit-ac-wave 1.5s ease-in-out ${i * 80}ms infinite both` }}>
                {c}
              </span>
            ))}
          </span>
        ) : (
          <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-ink">
            {parts && parts.length ? parts.map((b, i) => <Batch key={i} tokens={b} />) : m.content}
            {live && <span aria-hidden className="ml-1 inline-block h-2 w-2 rounded-full bg-brand" style={{ animation: "kit-ac-breathe 1s ease-in-out infinite" }} />}
          </p>
        )}
        {!live && (m.stopped || m.failed) && <p className="mt-1.5 text-[12.5px] text-mute">{m.failed ? "Something went wrong. Try again." : "Stopped."}</p>}
        {!live && (
          <div
            className={cx(
              "mt-1.5 -ml-1.5 flex items-center gap-0.5 transition-opacity duration-300",
              isLast ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100",
            )}
          >
            {m.content && (
              <IconButton label={copied ? "Copied" : "Copy"} onClick={() => onCopy(m)}>
                {copied ? (
                  <svg key="ok" {...svg} style={{ animation: `kit-ac-pop .3s ${CURVE}` }}>
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  <svg key="copy" {...svg}>
                    <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
                    <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
                  </svg>
                )}
              </IconButton>
            )}
            {isLast && (
              <IconButton label="Regenerate" onClick={onRegenerate}>
                <svg {...svg}>
                  <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
                  <path d="M19.5 4.5v3.5H16" />
                </svg>
              </IconButton>
            )}
          </div>
        )}
      </div>
    </li>
  );
});

/**
 * An assistant chat panel. Replies stream in token by token and each token fades in. Suggested prompts
 * fill the empty state. Enter sends, Shift + Enter adds a line, and the send button turns into Stop
 * while a reply streams. Assistant messages can be copied, and the last one regenerated.
 */
export function AiChat({
  onSend,
  defaultMessages = [],
  onMessagesChange,
  suggestions = [],
  title = "Assistant",
  greeting = "How can I help?",
  placeholder = "Ask anything…",
  className,
}: AiChatProps) {
  const [messages, setMessages] = useState(defaultMessages);
  // Chunks of the latest streamed reply, so each token can fade in on its own. The next run drops them.
  // Tokens are grouped per animation frame, so a fast stream costs one render per frame, not per token.
  const [chunks, setChunks] = useState<Record<string, string[][]>>({});
  const [streaming, setStreaming] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const inputId = useId();

  const ctrl = useRef<AbortController | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const pinned = useRef(true);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Tokens waiting for the next frame, and the full text of the reply so far.
  const pending = useRef<{ id: string; tokens: string[]; frame: number; text: string }>({ id: "", tokens: [], frame: 0, text: "" });
  const notify = useRef(onMessagesChange);
  useEffect(() => {
    notify.current = onMessagesChange;
  }, [onMessagesChange]);

  // Stop any reply and timers when the panel goes away.
  useEffect(
    () => () => {
      ctrl.current?.abort();
      ctrl.current = null;
      clearTimeout(copyTimer.current);
      cancelAnimationFrame(pending.current.frame);
    },
    [],
  );

  // Move the tokens that arrived since the last frame into state in one go.
  const flush = () => {
    const p = pending.current;
    cancelAnimationFrame(p.frame);
    p.frame = 0;
    if (!p.tokens.length) return;
    const batch = p.tokens;
    const id = p.id;
    p.tokens = [];
    setWaiting(false);
    setChunks((all) => ({ ...all, [id]: [...(all[id] ?? []), batch] }));
  };

  // Follow the reply as it grows, unless the reader scrolled up.
  useLayoutEffect(() => {
    const el = list.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [messages, chunks, waiting]);

  const commit = (next: AiChatMessage[]) => {
    setMessages(next);
    notify.current?.(next);
  };

  const run = async (history: AiChatMessage[]) => {
    const prompt = [...history].reverse().find((m) => m.role === "user")?.content ?? "";
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    const id = uid();
    let reply = "";
    let failed = false;
    pinned.current = true;
    commit(history);
    setStreaming(id);
    setWaiting(true);
    // Only the newest reply keeps its chunks (its last tokens may still be fading). Older ones render from content.
    setChunks({ [id]: [] });
    setStatus("Assistant is replying.");
    cancelAnimationFrame(pending.current.frame);
    pending.current = { id, tokens: [], frame: 0, text: "" };

    const push = (t: string) => {
      if (!t || ctrl.current !== c) return;
      reply += t;
      const p = pending.current;
      p.text = reply;
      p.tokens.push(t);
      if (!p.frame) p.frame = requestAnimationFrame(flush);
    };

    try {
      const out = onSend({ prompt, messages: history, signal: c.signal });
      if (typeof (out as AsyncIterable<string>)[Symbol.asyncIterator] === "function") {
        for await (const t of out as AsyncIterable<string>) {
          if (c.signal.aborted) break;
          push(t);
        }
      } else {
        const whole = await (out as Promise<string>);
        if (!c.signal.aborted) push(whole);
      }
    } catch {
      if (!c.signal.aborted) failed = true;
    }

    // Stopped (stop() already settled), unmounted, or a newer reply took over: leave state alone.
    if (ctrl.current !== c) return;
    ctrl.current = null;
    flush();
    const msg: AiChatMessage = { id, role: "assistant", content: reply, ...(failed && { failed: true }) };
    commit([...history, msg]);
    setStreaming(null);
    setWaiting(false);
    setStatus(failed ? "The reply failed." : "Reply finished.");
  };

  const send = (raw: string) => {
    const prompt = raw.trim();
    if (!prompt || streaming) return;
    setText("");
    run([...messages, { id: uid(), role: "user", content: prompt }]);
    area.current?.focus();
  };

  const stop = () => {
    const c = ctrl.current;
    if (!c) return;
    c.abort();
    // Settle right away even if the producer ignores the signal.
    ctrl.current = null;
    const id = streaming!;
    flush();
    const reply = pending.current.id === id ? pending.current.text : "";
    commit([...messages, { id, role: "assistant", content: reply, stopped: true }]);
    setStreaming(null);
    setWaiting(false);
    setStatus("Stopped.");
    area.current?.focus();
  };

  const regenerate = () => {
    const last = messages.length - 1;
    if (streaming || last < 0 || messages[last].role !== "assistant") return;
    run(messages.slice(0, last));
  };

  const copy = async (m: AiChatMessage) => {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopied(m.id);
      setStatus("Copied.");
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(null), 1600);
    } catch {
      setStatus("Couldn't copy.");
    }
  };

  // Stable handlers for the memoised messages; they call the latest copy/regenerate.
  const actions = useRef({ copy, regenerate });
  useLayoutEffect(() => {
    actions.current = { copy, regenerate };
  });
  const onCopy = useCallback((m: AiChatMessage) => actions.current.copy(m), []);
  const onRegenerate = useCallback(() => actions.current.regenerate(), []);

  const shown: AiChatMessage[] = streaming ? [...messages, { id: streaming, role: "assistant", content: "" }] : messages;
  const empty = shown.length === 0;
  const lastId = shown[shown.length - 1]?.id;

  return (
    <div
      className={cx(
        "kit-ac flex h-[540px] w-full flex-col overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]",
        className,
      )}
    >
      <style href="asta-ai-chat" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>

      <header className="flex h-14 items-center gap-2.5 px-4 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
        <Mark live={!!streaming} />
        <h3 className="text-[14px] font-medium tracking-[-0.01em] text-ink">{title}</h3>
      </header>

      <div
        ref={list}
        role="log"
        aria-live="off"
        aria-busy={!!streaming}
        aria-label="Conversation"
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 [scrollbar-width:thin]"
      >
        {empty ? (
          <div className="flex min-h-full flex-col items-center justify-center py-4 text-center sm:py-6">
            <Mark big />
            <p className="mt-4 text-balance text-[22px] sm:mt-6 font-medium leading-tight tracking-[-0.03em] text-ink" style={{ animation: `kit-ac-in .5s ${CURVE} 60ms both` }}>
              {greeting}
            </p>
            {suggestions.length > 0 && (
              <ul className="mt-5 flex w-full max-w-[420px] sm:mt-6 flex-col gap-2">
                {suggestions.map((x, i) => {
                  const s = typeof x === "string" ? { text: x } : x;
                  return (
                    <li key={s.text} style={{ animation: `kit-ac-in .5s ${CURVE} ${140 + i * 60}ms both` }}>
                      <button
                        type="button"
                        onClick={() => send(s.text)}
                        className="group/s flex min-h-13 w-full items-center gap-3 rounded-[11px] p-2 pr-3.5 text-left shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)] outline-none transition-[background-color,box-shadow,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-brand)_7%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_35%,transparent)] active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-brand/50"
                      >
                        <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))] [&>svg]:h-[18px] [&>svg]:w-[18px]">
                          {s.icon ?? (
                            <svg {...svg}>
                              <path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4.5 19.5l1.3-4.1A7.5 7.5 0 1 1 20 11.5Z" />
                            </svg>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13.5px] font-medium leading-snug tracking-[-0.01em] text-ink">{s.text}</span>
                          {s.hint && <span className="block truncate text-[12.5px] text-mute">{s.hint}</span>}
                        </span>
                        <svg {...svg} className="h-4 w-4 shrink-0 text-mute transition-[color,transform] duration-200 group-hover/s:translate-x-0.5 group-hover/s:text-ink">
                          <path d="M5 12h14" />
                          <path d="m13 6 6 6-6 6" />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          <ol className="flex flex-col gap-6 py-5">
            {shown.map((m) => (
              <Message
                key={m.id}
                m={m}
                live={m.id === streaming}
                waiting={m.id === streaming && waiting}
                parts={chunks[m.id]}
                isLast={m.id === lastId}
                copied={copied === m.id}
                onCopy={onCopy}
                onRegenerate={onRegenerate}
              />
            ))}
          </ol>
        )}
      </div>

      <form
        className="px-4 pb-4 pt-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <div className="flex items-end gap-2 rounded-[12px] bg-paper p-1.5 pl-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] transition-shadow duration-200 focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]">
          <label htmlFor={inputId} className="sr-only">
            Message
          </label>
          <textarea
            ref={area}
            id={inputId}
            name="prompt"
            rows={1}
            enterKeyHint="send"
            value={text}
            placeholder={placeholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(text);
              } else if (e.key === "Escape" && streaming) {
                e.preventDefault();
                stop();
              }
            }}
            className="block max-h-36 min-h-[36px] flex-1 resize-none bg-transparent py-2 text-[16px] sm:text-[14px] leading-relaxed text-ink outline-none [field-sizing:content] placeholder:text-mute"
          />
          {/* One button: the arrow folds into a stop square while a reply streams. */}
          <button
            type={streaming ? "button" : "submit"}
            onClick={(e) => {
              if (!streaming) return;
              e.preventDefault();
              stop();
            }}
            aria-label={streaming ? "Stop" : "Send"}
            disabled={!streaming && !text.trim()}
            className="relative grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] outline-none transition-[opacity,transform] duration-150 active:scale-95 disabled:opacity-35 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            <svg
              viewBox="0 0 24 24"
              className={cx("col-start-1 row-start-1 h-[18px] w-[18px] transition-[opacity,transform] duration-200 ease-[cubic-bezier(.16,1,.3,1)]", streaming ? "-translate-y-2 scale-75 opacity-0" : "")}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M12 20V4" />
              <path d="m6 10 6-6 6 6" />
            </svg>
            <span
              aria-hidden
              className={cx("col-start-1 row-start-1 h-3 w-3 rounded-[3px] bg-current transition-[opacity,transform] duration-200 ease-[cubic-bezier(.16,1,.3,1)]", streaming ? "" : "rotate-45 scale-50 opacity-0")}
            />
          </button>
        </div>
        <p className="mt-2 text-center text-[12px] text-mute">Replies can be wrong. Check anything important.</p>
      </form>
    </div>
  );
}

export default AiChat;
