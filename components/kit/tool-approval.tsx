"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button, buttonClass } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

const KEYFRAMES = `@keyframes asta-ta-in { from { opacity: .4; transform: translateY(7px) scale(.96) } }
@keyframes asta-ta-row { from { opacity: 0; transform: translateY(-4px) } }
@keyframes asta-ta-menu { from { opacity: 0; transform: translateY(-4px) scale(.96) } }
@keyframes asta-ta-pop { from { opacity: 0; transform: scale(.6) } }
@keyframes asta-ta-draw { from { stroke-dashoffset: 1 } }
@keyframes asta-ta-spin { to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: reduce) { .asta-ta-a, .asta-ta-a * { animation: none !important; transition-duration: 0s !important } }`;

export type ToolDecision = "deny" | "once" | "always";
/** `read` only looks, `write` changes data you can change back, `destructive` can't be undone or reaches people. */
export type ToolRisk = "read" | "write" | "destructive";
export type ToolKind = "sql" | "shell" | "file" | "web" | "mail";

export interface ToolCallRequest {
  id: string;
  /** The tool's name as the agent calls it, e.g. `run_sql`. */
  tool: string;
  /** What the call will do, in one plain sentence. */
  summary?: string;
  /** Where it runs, e.g. "Postgres · billing-prod". */
  source?: string;
  kind?: ToolKind;
  /** Arguments as a key/value list. */
  args?: Record<string, string | number | boolean>;
  /** A query or command, shown as code. Long ones fold after six lines. */
  code?: string;
  /** A file change. Lines start with "+", "-" or a space. */
  diff?: { file: string; lines: string[] };
  risk?: ToolRisk;
  /** Overrides the risk hint text, e.g. "Sends to 214 customers". */
  note?: string;
}

export interface ToolApprovalProps {
  /** Calls waiting for a decision, oldest first. Add to the array as the agent asks for more. */
  calls: ToolCallRequest[];
  /** Runs the tool once allowed (or is told it was denied). Return a promise and its time shows on the receipt. Throw to mark it failed. */
  onDecide?: (call: ToolCallRequest, decision: ToolDecision) => void | Promise<unknown>;
  /** Tools that never ask, e.g. remembered from an earlier session. */
  defaultAllowed?: string[];
  className?: string;
}

type Result = { decision: ToolDecision | "auto"; state: "running" | "ok" | "error"; ms?: number };

const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const KIND: Record<ToolKind, ReactNode> = {
  sql: <path d="M5 6a7 2.5 0 1 0 14 0a7 2.5 0 1 0-14 0M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />,
  shell: <path d="M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM7.5 9.5l3 2.5-3 2.5M12.5 15h4" />,
  file: <path d="M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M9 13h6M9 16.5h4" />,
  web: <path d="M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M3.5 12h17M12 3.5c2.5 2.6 3.5 5.5 3.5 8.5s-1 5.9-3.5 8.5C9.5 17.9 8.5 15 8.5 12s1-5.9 3.5-8.5Z" />,
  mail: <path d="M5.5 5.5h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 7l8 6 8-6" />,
};

const RISK: Record<ToolRisk, { word: string; icon: ReactNode }> = {
  read: { word: "Read only", icon: <path d="M2.75 12C4.6 7.9 8 5.5 12 5.5s7.4 2.4 9.25 6.5C19.4 16.1 16 18.5 12 18.5S4.6 16.1 2.75 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0" /> },
  write: { word: "Changes data", icon: <path d="M4.5 19.5 5 16 15.5 5.5a2.1 2.1 0 0 1 3 3L8 19ZM13.5 7.5l3 3" /> },
  destructive: { word: "Can't be undone", icon: <path d="M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01" /> },
};

const fmt = (ms: number) => (ms < 1000 ? `${Math.max(1, Math.round(ms / 100)) / 10}s` : `${(ms / 1000).toFixed(1)}s`);

function Preview({ call }: { call: ToolCallRequest }) {
  const [all, setAll] = useState(false);
  const lines = call.code?.split("\n") ?? [];
  const long = lines.length > 6;
  const args = Object.entries(call.args ?? {});
  return (
    <div className="flex flex-col gap-2">
      {call.code && (
        <div className="overflow-hidden rounded-lg bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[12px] leading-[1.6] text-ink [scrollbar-width:thin]">{(long && !all ? lines.slice(0, 6) : lines).join("\n")}</pre>
          {long && (
            <button
              type="button"
              onClick={() => setAll(!all)}
              aria-expanded={all}
              className="w-full px-3 pb-2 text-left text-[12.5px] font-medium text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))] outline-none hover:underline focus-visible:underline"
            >
              {all ? "Show less" : `Show all ${lines.length} lines`}
            </button>
          )}
        </div>
      )}
      {call.diff && (
        <div className="overflow-hidden rounded-lg bg-paper-2 text-[12px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <p className="flex items-center justify-between gap-3 px-3 pb-1 pt-2 font-mono text-ink-2">
            <span className="truncate">{call.diff.file}</span>
            <span className="shrink-0 tabular-nums text-mute">
              +{call.diff.lines.filter((l) => l[0] === "+").length} −{call.diff.lines.filter((l) => l[0] === "-").length}
            </span>
          </p>
          <div className="overflow-x-auto pb-1.5 font-mono leading-[1.6] [scrollbar-width:thin]">
            {call.diff.lines.map((l, i) => {
              const sign = l[0] === "+" ? "+" : l[0] === "-" ? "−" : " ";
              return (
                <div key={i} className={cx("flex min-w-max pr-3", sign === "+" && "bg-[color-mix(in_srgb,var(--color-brand)_16%,transparent)]")}>
                  <span aria-hidden className={cx("w-6 shrink-0 select-none text-center", sign === "+" ? "text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))]" : "text-mute")}>
                    {sign}
                  </span>
                  <span className={cx("whitespace-pre", sign === "−" ? "text-mute line-through decoration-[color-mix(in_srgb,var(--color-ink)_25%,transparent)]" : "text-ink")}>
                    <span className="sr-only">{sign === "+" ? "Added: " : sign === "−" ? "Removed: " : ""}</span>
                    {l.slice(1)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {args.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-lg bg-paper-2 px-3 py-2.5 text-[13px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {args.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-mute">{k}</dt>
              <dd className="min-w-0 break-words text-ink">{String(v)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function Card({ call, index, count, result, onDecide }: { call: ToolCallRequest; index: number; count: number; result?: Result; onDecide: (d: ToolDecision, refocus: boolean) => void }) {
  const [menu, setMenu] = useState(false);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLButtonElement>(null);
  const risk = call.risk ? RISK[call.risk] : null;

  useEffect(() => {
    if (!menu) return;
    root.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.("[data-ta-menu]")) setMenu(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [menu]);

  const decide = (d: ToolDecision) => {
    const had = !!root.current?.contains(document.activeElement);
    // The buttons go away while the tool runs, so the card itself keeps the focus.
    if (had) root.current?.focus({ preventScroll: true });
    onDecide(d, had);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (result || e.defaultPrevented || e.nativeEvent.isComposing) return;
    const t = e.target as HTMLElement;
    if (e.key === "Escape") {
      e.preventDefault();
      decide("deny");
    } else if (e.key === "Enter" && !t.closest("button,a,input,textarea,select,summary")) {
      e.preventDefault();
      decide("once");
    }
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      e.stopPropagation();
      setMenu(false);
      caret.current?.focus();
    }
  };

  return (
    <div
      ref={root}
      role="group"
      tabIndex={0}
      aria-label={`Approve ${call.tool}${count > 1 ? `, ${index + 1} of ${count}` : ""}`}
      aria-describedby={`${menuId}-sum`}
      onKeyDown={onKey}
      className="asta-ta-a relative flex flex-col gap-3 rounded-[14px] bg-paper p-4 outline-none shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] focus-visible:shadow-[0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] animate-[asta-ta-in_.4s_cubic-bezier(.16,1,.3,1)_both]"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[color-mix(in_srgb,var(--color-brand)_13%,transparent)] text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))]">
          <svg {...svg} className="h-5 w-5">
            {KIND[call.kind ?? "shell"]}
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-medium tracking-[-0.01em] text-ink">{call.tool}</p>
          <p className="truncate text-[12.5px] text-mute">Wants to run{call.source ? ` · ${call.source}` : ""}</p>
        </div>
        {count > 1 && (
          <span className="shrink-0 text-[12.5px] tabular-nums text-mute">
            {index + 1} of {count}
          </span>
        )}
      </div>
      {call.summary && (
        <p id={`${menuId}-sum`} className="text-[14px] leading-snug text-ink">
          {call.summary}
        </p>
      )}
      <Preview call={call} />

      {result ? (
        <div className="flex min-h-8 items-center gap-2.5 pt-0.5 text-[13.5px] font-medium animate-[asta-ta-row_.3s_cubic-bezier(.16,1,.3,1)_both]">
          <Mark r={result} big />
          {result.state === "running" ? "Running" : result.state === "error" ? "Failed" : "Done"}
          {result.ms !== undefined && <span className="ml-auto text-[12.5px] font-normal tabular-nums text-mute">{fmt(result.ms)}</span>}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 pt-0.5">
          {risk ? (
            <p className={cx("flex items-center gap-1.5 text-[12.5px]", call.risk === "destructive" ? "font-medium text-ink" : "text-mute")}>
              <svg {...svg} className="h-3.5 w-3.5 shrink-0">
                {risk.icon}
              </svg>
              {call.note ?? risk.word}
            </p>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2 pointer-coarse:w-full pointer-coarse:[&_kbd]:hidden">
            <Button size="sm" variant="outline" kbd="Esc" aria-keyshortcuts="Escape" onClick={() => decide("deny")} className="pointer-coarse:h-11 pointer-coarse:flex-1">
              Deny
            </Button>
            <div className="relative flex pointer-coarse:flex-1" data-ta-menu>
              <Button size="sm" variant="accent" kbd="↵" aria-keyshortcuts="Enter" onClick={() => decide("once")} className="!rounded-r-none pointer-coarse:h-11 pointer-coarse:flex-1">
                Allow once
              </Button>
              <button
                ref={caret}
                type="button"
                aria-label="More ways to allow"
                aria-haspopup="menu"
                aria-expanded={menu}
                aria-controls={menu ? menuId : undefined}
                onClick={() => setMenu(!menu)}
                className={cx(buttonClass({ variant: "accent", size: "sm", iconOnly: true }), "-ml-px !rounded-l-none pointer-coarse:h-11 pointer-coarse:w-11")}
              >
                <svg {...svg} strokeWidth={1.75} className={cx("h-3.5 w-3.5 transition-transform duration-300", menu && "rotate-180")} style={{ transitionTimingFunction: CURVE }}>
                  <path d="M6 9.5l6 6 6-6" />
                </svg>
              </button>
              {menu && (
                <div
                  id={menuId}
                  role="menu"
                  aria-label={`Allow ${call.tool}`}
                  onKeyDown={onMenuKey}
                  className="asta-ta-a absolute right-0 top-full z-20 mt-1.5 w-[248px] origin-top-right rounded-[12px] bg-paper p-1.5 text-left shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_16px_40px_-12px_rgb(0_0_0/0.35)] animate-[asta-ta-menu_.18s_cubic-bezier(.16,1,.3,1)_both]"
                >
                  {(
                    [
                      ["once", "Allow once", "Ask again next time"],
                      ["always", `Always allow ${call.tool}`, "Won't ask again in this chat"],
                    ] as const
                  ).map(([d, label, hint]) => (
                    <button
                      key={d}
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      onClick={() => {
                        setMenu(false);
                        decide(d);
                      }}
                      className="flex w-full flex-col items-start rounded-[7px] px-2.5 py-2 text-left outline-none hover:bg-ink/6 focus:bg-ink/6"
                    >
                      <span className="max-w-full truncate text-[13px] font-medium text-ink">{label}</span>
                      <span className="text-[12px] text-mute">{hint}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* The run, as a line along the bottom edge. It creeps while the tool works and lands when it returns. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[14px]">
        <span
          className={cx("absolute inset-x-0 bottom-0 h-[3px] origin-left transition-transform", result?.state === "error" ? "bg-ink" : "bg-brand")}
          style={{ transform: `scaleX(${!result ? 0 : result.state === "running" ? 0.88 : 1})`, transitionDuration: result?.state === "running" ? "2.6s" : ".3s", transitionTimingFunction: CURVE }}
        />
      </span>
    </div>
  );
}

const WORD = { once: "Allowed", always: "Always allowed", auto: "Auto-allowed", deny: "Denied" } as const;

/** Spinner, then a tick that draws itself, or a word-backed sign for denied and failed. */
function Mark({ r, big }: { r: Result; big?: boolean }) {
  const box = big ? "h-6 w-6" : "h-[18px] w-[18px]";
  if (r.state === "running")
    return (
      <svg viewBox="0 0 16 16" className={cx(box, "shrink-0 p-0.5 text-brand animate-[asta-ta-spin_.8s_linear_infinite]")} fill="none" aria-hidden>
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".2" strokeWidth="1.75" />
        <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    );
  const ok = r.state === "ok" && r.decision !== "deny";
  return (
    <span className={cx(box, "grid shrink-0 place-items-center rounded-full animate-[asta-ta-pop_.35s_cubic-bezier(.16,1,.3,1)_both]", ok ? "bg-brand text-on-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)] text-ink-2")}>
      <svg {...svg} strokeWidth={big ? 2.5 : 3} className="h-[64%] w-[64%]">
        {ok ? (
          <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} className="animate-[asta-ta-draw_.45s_cubic-bezier(.16,1,.3,1)_.08s_both]" />
        ) : (
          <path d={r.state === "error" ? "M12 6v7M12 17.5h.01" : "M7 7l10 10M17 7 7 17"} />
        )}
      </svg>
    </span>
  );
}

function Receipt({ call, r }: { call: ToolCallRequest; r: Result }) {
  const denied = r.decision === "deny";
  const word = r.state === "running" ? "Running" : r.state === "error" ? "Failed" : WORD[r.decision];
  return (
    <li className="asta-ta-a flex min-h-8 items-center gap-2 px-2.5 py-1.5 text-[13px] animate-[asta-ta-row_.35s_cubic-bezier(.16,1,.3,1)_both]">
      <Mark r={r} />
      <span className="font-medium text-ink">{word}</span>
      <span aria-hidden className="text-mute">·</span>
      <span className="min-w-0 truncate text-ink-2 max-sm:shrink">{call.tool}</span>
      {call.summary && <span className="hidden min-w-0 flex-1 truncate text-mute sm:block">{call.summary}</span>}
      {r.ms !== undefined && r.state !== "running" && !denied && <span className="ml-auto shrink-0 tabular-nums text-mute">{fmt(r.ms)}</span>}
    </li>
  );
}

/**
 * A permission card for an agent's tool call. It shows the tool, the arguments as key/value pairs, a query or a
 * diff, and a risk hint in words. Deny, Allow once, or Always allow from the split menu. Once allowed, a line runs
 * along the card until the tool returns, a tick draws, and the card folds into a one-line receipt with the run time. Enter allows and Esc denies while the card has focus. Queued calls stack
 * behind it, and "Always allow" clears the queued calls to the same tool.
 */
export function ToolApproval({ calls, onDecide, defaultAllowed = [], className }: ToolApprovalProps) {
  const [results, setResults] = useState<Record<string, Result>>({});
  const [allowed, setAllowed] = useState<string[]>(defaultAllowed);
  const [refocus, setRefocus] = useState(false);
  // The allowed call whose card stays up until its tool returns.
  const [held, setHeld] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const started = useRef(new Set<string>());
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const pending = calls.filter((c) => !results[c.id] && !allowed.includes(c.tool));
  const holding = calls.find((c) => c.id === held);
  const active = holding ?? pending[0];
  const behind = holding ? pending : pending.slice(1);
  const heldState = holding && results[holding.id]?.state;

  const run = (call: ToolCallRequest, decision: ToolDecision | "auto") => {
    if (started.current.has(call.id)) return;
    started.current.add(call.id);
    const t0 = performance.now();
    const done = (state: Result["state"]) => alive.current && setResults((r) => ({ ...r, [call.id]: { decision, state, ms: performance.now() - t0 } }));
    setResults((r) => ({ ...r, [call.id]: { decision, state: decision === "deny" ? "ok" : "running" } }));
    let out: void | Promise<unknown> = undefined;
    try {
      out = onDecide?.(call, decision === "auto" ? "always" : decision);
    } catch {
      return done("error");
    }
    if (decision === "deny") return;
    if (out && typeof (out as Promise<unknown>).then === "function") (out as Promise<unknown>).then(() => done("ok"), () => done("error"));
    else done("ok");
  };

  // Calls to a tool that's always allowed run without asking, including ones that arrive later.
  useEffect(() => {
    const auto = calls.filter((c) => !started.current.has(c.id) && allowed.includes(c.tool));
    if (!auto.length) return;
    const t = setTimeout(() => auto.forEach((c) => run(c, "auto")), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calls, allowed]);

  // The tick gets a moment to draw, then the card folds into its receipt.
  useEffect(() => {
    if (!heldState || heldState === "running") return;
    const t = setTimeout(() => setHeld(null), 750);
    return () => clearTimeout(t);
  }, [heldState, held]);

  // After a decision made from the keyboard, keep focus in the widget: the next card, or the receipts.
  useEffect(() => {
    if (!refocus || held) return;
    const t = setTimeout(() => {
      const at = document.activeElement;
      setRefocus(false);
      if (at && at !== document.body && !list.current?.contains(at)) return;
      list.current?.querySelector<HTMLElement>('[role="group"]')?.focus({ preventScroll: true });
      if (!list.current?.contains(document.activeElement)) list.current?.focus({ preventScroll: true });
    }, 0);
    return () => clearTimeout(t);
  }, [refocus, held, active?.id]);

  const decide = (call: ToolCallRequest, d: ToolDecision, keepFocus: boolean) => {
    if (d === "always") setAllowed((a) => (a.includes(call.tool) ? a : [...a, call.tool]));
    if (d !== "deny") setHeld(call.id);
    run(call, d);
    if (keepFocus) setRefocus(true);
  };

  const done = calls.filter((c) => results[c.id] && c.id !== held);
  const status = pending.length ? `${pending.length} tool call${pending.length > 1 ? "s" : ""} waiting for approval.` : Object.keys(results).length ? "No tool calls waiting." : "";

  return (
    <div ref={list} tabIndex={-1} className={cx("asta-ta-a flex w-full flex-col gap-3 text-ink outline-none", className)}>
      <style href="asta-tool-approval" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
      {done.length > 0 && (
        <ul aria-label="Tool calls" className="-mx-2.5 flex flex-col">
          {done.map((c) => (
            <Receipt key={c.id} call={c} r={results[c.id]} />
          ))}
        </ul>
      )}
      {active ? (
        <div className={cx("relative isolate z-10", behind.length > 0 && "pb-3")}>
          {behind.slice(0, 2).map((c, i) => (
            <div
              key={c.id}
              aria-hidden
              className="absolute inset-x-0 bottom-3 top-0 rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] transition-transform duration-500"
              style={{ transform: `translateY(${(i + 1) * 7}px) scaleX(${1 - (i + 1) * 0.04})`, opacity: 1 - (i + 1) * 0.25, zIndex: -1 - i, transitionTimingFunction: CURVE }}
            />
          ))}
          <div className="relative">
            <Card key={active.id} call={active} index={calls.length - pending.length - (holding ? 1 : 0)} count={calls.length} result={holding && results[holding.id]} onDecide={(d, f) => decide(active, d, f)} />
          </div>
        </div>
      ) : (
        done.length === 0 && <p className="rounded-lg bg-paper-2 px-3 py-2.5 text-[12.5px] text-mute">No tool calls waiting. Requests from the agent show up here.</p>
      )}
    </div>
  );
}

export default ToolApproval;
