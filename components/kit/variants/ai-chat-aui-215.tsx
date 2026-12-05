"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui215-in { from { opacity: 0; transform: translateY(6px) scale(.98) } to { opacity: 1; transform: none } }
@keyframes aui215-word { from { opacity: 0 } to { opacity: 1 } }
@media (prefers-reduced-motion: reduce) { .aui215 * { animation: none !important; transition: none !important } }
`;

export interface InlineAction {
  id: string;
  label: string;
  /** The instruction sent with the selection. */
  prompt: string;
}

export interface InlineRequest {
  /** The selected text. */
  text: string;
  /** What to do with it. */
  prompt: string;
  /** The quick action used, if any. */
  action?: string;
}

export interface InlineAssistantProps {
  /** The text being edited. */
  selection?: string;
  actions?: InlineAction[];
  /** Returns the rewritten text. It streams in word by word. Reject (with a message) to show an error. */
  onGenerate?: (req: InlineRequest) => Promise<string>;
  /** The person kept the suggestion. */
  onAccept?: (text: string, mode: "replace" | "insert") => void;
  onDiscard?: () => void;
  className?: string;
}

const SELECTION = "hi all, so basically the new invoice page is live now and you can try it, there might be some bugs tho so pls let us know if somethings wrong thx";
const ACTIONS: InlineAction[] = [
  { id: "fix", label: "Fix spelling", prompt: "Fix spelling and grammar" },
  { id: "short", label: "Make shorter", prompt: "Make it shorter" },
  { id: "pro", label: "More formal", prompt: "Make it sound more formal" },
  { id: "list", label: "Turn into a list", prompt: "Turn it into a bullet list" },
];
const CANNED: Record<string, string> = {
  fix: "Hi all, the new invoice page is live and you can try it now. There might be a few bugs, so please let us know if something's wrong. Thanks!",
  short: "The new invoice page is live. Spot a bug? Let us know.",
  pro: "Hello everyone. The new invoice page is now available. As it is newly released, you may encounter issues; please report anything unexpected to the team. Thank you.",
  list: "• The new invoice page is live\n• Try it today\n• Report any bugs you find",
};
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={cx("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const SPARK = "M8 2.5 9.3 6.7 13.5 8 9.3 9.3 8 13.5 6.7 9.3 2.5 8l4.2-1.3L8 2.5Z";

/**
 * aui-215 · An inline writing assistant that opens under selected text. Signature: one-tap rewrites or a typed
 * instruction, the suggestion streams in word by word with a Stop, and you replace the selection, insert below,
 * retry or discard. Esc discards, Enter runs.
 */
export function InlineAssistant({ selection = SELECTION, actions = ACTIONS, onGenerate, onAccept, onDiscard, className }: InlineAssistantProps) {
  const id = useId();
  const [prompt, setPrompt] = useState("");
  const [phase, setPhase] = useState<"idle" | "thinking" | "streaming" | "ready" | "error">("idle");
  const [words, setWords] = useState<string[]>([]);
  const [shown, setShown] = useState(0);
  const [error, setError] = useState("");
  const [last, setLast] = useState<InlineRequest | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const run = useRef(0);
  const input = useRef<HTMLInputElement>(null);

  const stopTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // Reveal one word per tick. A timeout chain, so it ends on its own and stops on Stop or unmount.
  const reveal = (list: string[], i: number, token: number) => {
    if (token !== run.current) return;
    setShown(i);
    if (i >= list.length) {
      setPhase("ready");
      return;
    }
    timer.current = setTimeout(() => reveal(list, i + 1, token), 28 + Math.min(60, list[i].length * 6));
  };

  const go = async (req: InlineRequest) => {
    stopTimer();
    const token = ++run.current;
    setLast(req);
    setError("");
    setWords([]);
    setShown(0);
    setPhase("thinking");
    try {
      let text: string;
      if (onGenerate) text = await onGenerate(req);
      else {
        await wait(600);
        text = CANNED[req.action ?? ""] ?? CANNED.fix;
      }
      if (token !== run.current) return;
      const list = text.split(/(\s+)/).filter(Boolean);
      setWords(list);
      setPhase("streaming");
      reveal(list, 1, token);
    } catch (err) {
      if (token !== run.current) return;
      setPhase("error");
      setError(err instanceof Error && err.message ? err.message : "The assistant couldn't answer. Try again.");
    }
  };
  const stop = () => {
    run.current++;
    stopTimer();
    setPhase(shown ? "ready" : "idle");
  };
  const discard = () => {
    run.current++;
    stopTimer();
    setPhase("idle");
    setWords([]);
    setShown(0);
    setPrompt("");
    onDiscard?.();
    input.current?.focus();
  };
  const result = words.slice(0, shown).join("");
  const busy = phase === "thinking" || phase === "streaming";
  const hasResult = phase === "streaming" || phase === "ready";

  return (
    <div
      role="dialog"
      aria-label="Edit with AI"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          if (busy) stop();
          else discard();
        }
      }}
      className={cx(
        "aui215 w-full max-w-[520px] overflow-hidden rounded-[12px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_2px_4px_rgb(0_0_0/0.04),0_18px_40px_-14px_rgb(0_0_0/0.3)]",
        className,
      )}
      style={{ animation: `aui215-in .25s ${EASE} both` }}
    >
      <style href="asta-aui215" precedence="asta">
        {CSS}
      </style>

      {(hasResult || phase === "thinking" || phase === "error") && (
        <div className="border-b border-line p-3.5" aria-live="polite" aria-busy={busy}>
          <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-mute">
            <Icon d={SPARK} className="size-3.5 text-brand" />
            {phase === "thinking" ? "Writing…" : phase === "error" ? "No suggestion" : `Suggestion · ${last?.prompt}`}
          </p>
          {phase === "thinking" && (
            <div className="space-y-1.5" aria-hidden>
              <span className="block h-3 w-[92%] animate-pulse rounded bg-paper-2 motion-reduce:animate-none" />
              <span className="block h-3 w-[70%] animate-pulse rounded bg-paper-2 motion-reduce:animate-none" />
            </div>
          )}
          {phase === "error" && (
            <p role="alert" className="text-[13px] text-ink">
              {error}
            </p>
          )}
          {hasResult && (
            <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-ink">
              {words.slice(0, shown).map((w, i) => (
                <span key={i} style={phase === "streaming" && i >= shown - 3 ? { animation: `aui215-word .25s ${EASE} both` } : undefined}>
                  {w}
                </span>
              ))}
              {phase === "streaming" && <span aria-hidden className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-brand" />}
            </p>
          )}
        </div>
      )}

      {hasResult || phase === "error" ? (
        <div className="flex flex-wrap items-center gap-1.5 p-2">
          {phase === "streaming" ? (
            <button type="button" onClick={stop} className={cx("inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] hover:bg-paper-2", FOCUS)}>
              <span aria-hidden className="size-2 rounded-[2px] bg-current" />
              Stop
            </button>
          ) : (
            <>
              {phase === "ready" && (
                <>
                  <button type="button" autoFocus onClick={() => onAccept?.(result, "replace")} className={cx("h-8 rounded-[7px] bg-ink px-3 text-[12.5px] font-medium text-paper transition-[transform] duration-150 active:scale-[.97]", FOCUS)}>
                    Replace selection
                  </button>
                  <button type="button" onClick={() => onAccept?.(result, "insert")} className={cx("h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] hover:bg-paper-2", FOCUS)}>
                    Insert below
                  </button>
                </>
              )}
              <button type="button" onClick={() => last && go(last)} className={cx("inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 hover:bg-paper-2 hover:text-ink", FOCUS)}>
                <Icon d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3" className="size-3.5" />
                Try again
              </button>
              <button type="button" onClick={discard} className={cx("ml-auto h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 hover:bg-paper-2 hover:text-ink", FOCUS)}>
                Discard
              </button>
            </>
          )}
        </div>
      ) : (
        <>
          <form
            className="flex items-center gap-2 px-3 pt-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (prompt.trim() && !busy) go({ text: selection, prompt: prompt.trim() });
            }}
          >
            <Icon d={SPARK} className="text-brand" />
            <label htmlFor={`${id}-p`} className="sr-only">
              Tell the assistant what to change
            </label>
            <input
              ref={input}
              id={`${id}-p`}
              name="ai-instruction"
              type="text"
              autoComplete="off"
              value={prompt}
              disabled={busy}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. make it friendlier"
              className="h-9 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-mute disabled:opacity-60 sm:text-[14px]"
            />
            <button
              type="submit"
              disabled={!prompt.trim() || busy}
              aria-label="Run"
              className={cx("grid size-8 shrink-0 place-items-center rounded-[7px] bg-ink text-paper transition-[opacity,transform] duration-150 active:scale-[.95] disabled:opacity-30", FOCUS)}
            >
              <Icon d="M8 12.5v-9M4 7l4-3.5L12 7" />
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5 px-3 pb-3 pt-2" role="group" aria-label="Quick edits">
            {actions.map((a, i) => (
              <button
                key={a.id}
                type="button"
                disabled={busy}
                onClick={() => go({ text: selection, prompt: a.prompt, action: a.id })}
                className={cx("h-7 rounded-[7px] bg-paper-2 px-2.5 text-[12.5px] font-medium text-ink-2 transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))] hover:text-ink disabled:opacity-45", FOCUS)}
                style={{ animation: `aui215-in .35s ${EASE} ${60 + i * 35}ms both` } as CSSProperties}
              >
                {a.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default InlineAssistant;
