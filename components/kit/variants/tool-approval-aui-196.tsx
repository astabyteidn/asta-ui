"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui196-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui196 * { animation: none !important; transition: none !important } }
`;

/** `read` only looks, `write` changes data you can change back, `send` reaches other people or can't be undone. */
export type ScopeLevel = "read" | "write" | "send";
export type ScopeDuration = "chat" | "day" | "always";

export interface ToolScope {
  id: string;
  /** The app it belongs to, used for grouping, e.g. "Calendar". */
  app: string;
  /** What the agent may do, e.g. "See your events". */
  label: string;
  level: ScopeLevel;
  /** The task can't run without it, so it can't be switched off. */
  required?: boolean;
  /** Starts off. Handy for scopes that reach other people. */
  defaultOff?: boolean;
}

export interface ScopeGrant {
  scopes: string[];
  duration: ScopeDuration;
}

export interface ToolScopeRequestProps {
  scopes?: ToolScope[];
  /** Who is asking. */
  agent?: string;
  /** Why it asks, in one sentence. */
  reason?: string;
  /** Icons per app name. */
  appIcons?: Record<string, ReactNode>;
  /** Resolve when access is saved, reject (with a message) to show an error. */
  onAllow?: (grant: ScopeGrant) => Promise<void> | void;
  onDeny?: () => void;
  onRevoke?: () => void;
  className?: string;
}

const SCOPES: ToolScope[] = [
  { id: "cal.read", app: "Calendar", label: "See your events and free time", level: "read", required: true },
  { id: "cal.write", app: "Calendar", label: "Create and move events", level: "write" },
  { id: "mail.read", app: "Mail", label: "Read emails from your clients", level: "read" },
  { id: "mail.send", app: "Mail", label: "Send invites and emails as you", level: "send", defaultOff: true },
];
const LEVEL: Record<ScopeLevel, string> = { read: "Read", write: "Edit", send: "Sends as you" };
const DURATIONS: { id: ScopeDuration; label: string; hint: string }[] = [
  { id: "chat", label: "This chat", hint: "Ends when you close the chat" },
  { id: "day", label: "24 hours", hint: "Ends tomorrow at this time" },
  { id: "always", label: "Until I turn it off", hint: "Change it in Settings → Assistant" },
];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const Spinner = () => <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />;

/**
 * aui-196 · An access request before an agent starts a task. Signature: scopes grouped by app with a switch each,
 * required ones locked on with the reason, anything that sends as you off until you turn it on, and a time limit
 * picked up front. The card folds into a receipt you can revoke.
 */
export function ToolScopeRequest({ scopes = SCOPES, agent = "Astabyte Assistant", reason = "To find a slot for the client review and send the invite.", appIcons, onAllow, onDeny, onRevoke, className }: ToolScopeRequestProps) {
  const id = useId();
  const [on, setOn] = useState<Set<string>>(() => new Set(scopes.filter((s) => s.required || !s.defaultOff).map((s) => s.id)));
  const [duration, setDuration] = useState<ScopeDuration>("chat");
  const [phase, setPhase] = useState<"ask" | "saving" | "granted" | "denied">("ask");
  const [error, setError] = useState("");
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const apps = [...new Set(scopes.map((s) => s.app))];
  const count = on.size;
  const toggle = (s: ToolScope) => {
    if (s.required || phase !== "ask") return;
    setOn((p) => {
      const n = new Set(p);
      if (n.has(s.id)) n.delete(s.id);
      else n.add(s.id);
      return n;
    });
  };
  const allow = async () => {
    setPhase("saving");
    setError("");
    try {
      await (onAllow ? onAllow({ scopes: [...on], duration }) : wait(700));
      if (alive.current) setPhase("granted");
    } catch (err) {
      if (!alive.current) return;
      setPhase("ask");
      setError(err instanceof Error && err.message ? err.message : "Couldn't save access. Try again.");
    }
  };

  const shell = cx("aui196 w-full max-w-[460px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)]", className);
  const style = (
    <style href="asta-aui196" precedence="asta">
      {CSS}
    </style>
  );

  if (phase === "granted" || phase === "denied") {
    const d = DURATIONS.find((x) => x.id === duration)!;
    return (
      <section aria-label="Access" className={shell} style={{ animation: `aui196-in .35s ${EASE} both` }}>
        {style}
        <div className="flex items-start gap-3 p-4">
          <span className={cx("mt-0.5 grid size-7 shrink-0 place-items-center rounded-full", phase === "granted" ? "bg-brand text-on-brand" : "bg-paper-2 text-ink")}>
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={phase === "granted" ? "m3.5 8.4 2.8 2.8 6.2-6.4" : "m4.5 4.5 7 7M11.5 4.5l-7 7"} />
            </svg>
          </span>
          <div className="min-w-0 flex-1" role="status">
            <p className="text-[13.5px] font-medium text-ink">{phase === "granted" ? `Allowed ${count} ${count === 1 ? "tool" : "tools"} · ${d.label}` : "Access not given"}</p>
            <p className="mt-0.5 text-[12.5px] text-mute">
              {phase === "granted"
                ? scopes
                    .filter((s) => on.has(s.id))
                    .map((s) => s.label)
                    .join(" · ")
                : `${agent} won't use these apps for this task.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (phase === "granted") onRevoke?.();
              setPhase("ask");
            }}
            className={cx("h-8 shrink-0 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 hover:bg-paper-2 hover:text-ink", FOCUS)}
          >
            {phase === "granted" ? "Revoke" : "Change"}
          </button>
        </div>
      </section>
    );
  }

  const saving = phase === "saving";
  return (
    <section aria-labelledby={`${id}-t`} className={shell}>
      {style}
      <header className="px-5 pb-3 pt-5">
        <p id={`${id}-t`} className="text-[15px] font-medium tracking-[-0.01em] text-ink">
          Let {agent} use these tools?
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{reason}</p>
      </header>

      <div className="px-3">
        {apps.map((app) => (
          <fieldset key={app} className="mb-1 rounded-[10px] bg-paper-2/60 p-1">
            <legend className="sr-only">{app}</legend>
            <p aria-hidden className="flex items-center gap-2 px-2.5 pb-1 pt-1.5 text-[12px] font-medium text-mute">
              {appIcons?.[app]}
              {app}
            </p>
            {scopes
              .filter((s) => s.app === app)
              .map((s) => {
                const checked = on.has(s.id);
                return (
                  <div key={s.id} className="flex items-center gap-3 rounded-[8px] px-2.5 py-2">
                    <div className="min-w-0 flex-1">
                      <label htmlFor={`${id}-${s.id}`} className={cx("block text-[13.5px] text-ink", !s.required && "cursor-pointer")}>
                        {s.label}
                      </label>
                      <p className="mt-0.5 text-[11.5px] text-mute">
                        <span className={cx(s.level === "send" && "font-medium text-ink")}>{LEVEL[s.level]}</span>
                        {s.required && " · Needed for this task"}
                      </p>
                    </div>
                    <button
                      id={`${id}-${s.id}`}
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      aria-disabled={s.required || saving || undefined}
                      onClick={() => toggle(s)}
                      className={cx(
                        "relative h-6 w-10 shrink-0 rounded-full transition-[background-color,opacity] duration-200",
                        checked ? "bg-ink" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,var(--color-paper))]",
                        s.required && "cursor-not-allowed opacity-60",
                        FOCUS,
                      )}
                    >
                      <span
                        aria-hidden
                        className={cx("absolute left-0.5 top-0.5 grid size-5 place-items-center rounded-full bg-paper text-ink shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-[transform] duration-300", checked && "translate-x-4")}
                        style={{ transitionTimingFunction: EASE }}
                      >
                        {s.required && (
                          <svg viewBox="0 0 16 16" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 7V5.5a3 3 0 0 1 6 0V7M4.5 7h7v6h-7z" />
                          </svg>
                        )}
                      </span>
                    </button>
                  </div>
                );
              })}
          </fieldset>
        ))}
      </div>

      <fieldset className="px-5 pt-3">
        <legend className="text-[12.5px] font-medium text-ink">For how long</legend>
        <div className="mt-2 grid grid-cols-3 gap-1.5 max-[400px]:grid-cols-1">
          {DURATIONS.map((d) => (
            <label
              key={d.id}
              className={cx(
                "relative flex cursor-pointer flex-col rounded-[9px] px-2.5 py-2 text-[12.5px] transition-[box-shadow,background-color] duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                duration === d.id ? "bg-paper shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:bg-paper-2",
              )}
            >
              <input type="radio" name={`${id}-dur`} value={d.id} checked={duration === d.id} onChange={() => setDuration(d.id)} disabled={saving} className="sr-only" />
              <span className="font-medium text-ink">{d.label}</span>
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-[12px] text-mute">{DURATIONS.find((d) => d.id === duration)!.hint}</p>
      </fieldset>

      {error && (
        <p role="alert" className="mx-5 mt-3 text-[12.5px] text-ink">
          {error}
        </p>
      )}

      <footer className="mt-4 flex items-center justify-end gap-2 border-t border-line px-5 py-3.5">
        <button
          type="button"
          disabled={saving}
          onClick={() => {
            setPhase("denied");
            onDeny?.();
          }}
          className={cx("h-9 rounded-[8px] px-3.5 text-[13px] font-medium text-ink-2 hover:bg-paper-2 hover:text-ink disabled:opacity-45", FOCUS)}
        >
          Not now
        </button>
        <button type="button" onClick={allow} disabled={saving || !count} aria-busy={saving || undefined} className={cx("relative h-9 rounded-[8px] bg-ink px-3.5 text-[13px] font-medium text-paper transition-[opacity,transform] duration-150 active:scale-[.97] disabled:opacity-70", FOCUS)}>
          <span className={cx(saving && "opacity-0")}>
            Allow {count} {count === 1 ? "tool" : "tools"}
          </span>
          {saving && (
            <span className="absolute inset-0 grid place-items-center">
              <Spinner />
              <span className="sr-only">Saving</span>
            </span>
          )}
        </button>
      </footer>
    </section>
  );
}

export default ToolScopeRequest;
