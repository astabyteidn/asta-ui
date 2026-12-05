"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui146-in { from { opacity: 0; transform: translateY(10px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes aui146-sweep { from { transform: translateX(-100%) } to { transform: translateX(300%) } }
@keyframes aui146-icon { from { opacity: 0; transform: scale(.9) rotate(-20deg) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui146 * { animation: none !important; transition: opacity .15s linear !important; transform: none !important } }`;

type Msg<T> = string | ((v: T) => string);

export interface TaskOptions<T> {
  /** While the task runs, e.g. "Exporting 1,204 rows". */
  loading: string;
  /** When it resolves. A function gets the result. */
  success: Msg<T>;
  /** When it rejects. A function gets the error. */
  error: Msg<unknown>;
  /** A second line under the title while it runs. */
  description?: string;
  /** An action on the success toast, e.g. "Open file". */
  action?: { label: string; onClick: (v: T) => void };
}

type Phase = "loading" | "success" | "error";

interface Item {
  id: number;
  phase: Phase;
  title: string;
  description?: string;
  leaving?: boolean;
  action?: { label: string; onClick: () => void };
  retry?: () => void;
}

interface Ctx {
  /** Runs the task and tracks it in one toast that changes from loading to success or error. */
  run: <T>(task: () => Promise<T>, options: TaskOptions<T>) => Promise<T>;
}

const TaskCtx = createContext<Ctx | null>(null);

/** `const { run } = useTaskToast(); run(() => api.export(), { loading: "Exporting", success: "Exported", error: "Export failed" })`. */
export function useTaskToast() {
  const ctx = useContext(TaskCtx);
  if (!ctx) throw new Error("useTaskToast must be used inside <TaskToaster>");
  return ctx;
}

export interface TaskToasterProps {
  children: ReactNode;
  /** Milliseconds a success stays. Errors stay until dismissed. Default 4000. */
  successDuration?: number;
  /** Most toasts shown at once. The oldest finished one leaves first. */
  max?: number;
  /** Position inside the nearest positioned parent instead of the viewport. */
  contained?: boolean;
}

const pick = <T,>(m: Msg<T>, v: T) => (typeof m === "function" ? m(v) : m);

/**
 * aui-146 · Toasts for background work: exports, imports, publishing. Each task gets one toast that morphs from
 * a spinner to a tick or an alert. A success leaves on its own, an error stays with a retry button.
 */
export function TaskToaster({ children, successDuration = 4000, max = 4, contained = false }: TaskToasterProps) {
  const [items, setItems] = useState<Item[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Map<number, number>());

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((id) => window.clearTimeout(id));
  }, []);

  const later = useCallback((key: number, fn: () => void, ms: number) => {
    window.clearTimeout(timers.current.get(key));
    timers.current.set(
      key,
      window.setTimeout(() => {
        timers.current.delete(key);
        fn();
      }, ms),
    );
  }, []);

  const dismiss = useCallback(
    (id: number) => {
      setItems((l) => l.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
      later(-id, () => setItems((l) => l.filter((t) => t.id !== id)), 220);
    },
    [later],
  );

  const patch = useCallback((id: number, p: Partial<Item>) => setItems((l) => l.map((t) => (t.id === id ? { ...t, ...p } : t))), []);

  const run = useCallback(
    <T,>(task: () => Promise<T>, o: TaskOptions<T>): Promise<T> => {
      seq.current += 1;
      const id = seq.current;
      const start = (): Promise<T> => {
        window.clearTimeout(timers.current.get(id));
        patch(id, { phase: "loading", title: o.loading, description: o.description, action: undefined, retry: undefined });
        return task().then(
          (v) => {
            patch(id, { phase: "success", title: pick(o.success, v), description: undefined, action: o.action && { label: o.action.label, onClick: () => o.action!.onClick(v) } });
            later(id, () => dismiss(id), successDuration);
            return v;
          },
          (e: unknown) => {
            patch(id, { phase: "error", title: pick(o.error, e), description: undefined, retry: () => void start().catch(() => {}) });
            throw e;
          },
        );
      };
      setItems((l) => {
        const next = [...l, { id, phase: "loading" as const, title: o.loading, description: o.description }];
        // Over the limit: drop the oldest toast that isn't still running.
        const live = next.filter((t) => !t.leaving);
        if (live.length > max) {
          const old = live.find((t) => t.phase !== "loading");
          if (old) return next.filter((t) => t !== old);
        }
        return next;
      });
      return start();
    },
    [patch, later, dismiss, successDuration, max],
  );

  const ctx = useMemo(() => ({ run }), [run]);
  const running = items.filter((t) => t.phase === "loading" && !t.leaving).length;

  return (
    <TaskCtx.Provider value={ctx}>
      {children}
      <section aria-label="Background tasks" className={cx("aui146 bottom-4 right-4 z-40 w-[min(360px,calc(100%-32px))]", contained ? "absolute" : "fixed")}>
        <style href="asta-aui146" precedence="asta">{CSS}</style>
        <p className="sr-only" aria-live="polite">
          {running > 0 ? `${running} ${running === 1 ? "task" : "tasks"} running` : ""}
        </p>
        <ol className="flex flex-col gap-2">
          {items.map((t) => (
            <TaskToast key={t.id} item={t} onDismiss={() => dismiss(t.id)} />
          ))}
        </ol>
      </section>
    </TaskCtx.Provider>
  );
}

const ICON: Record<Exclude<Phase, "loading">, string> = { success: "m4.5 8.5 2.5 2.5 4.5-5", error: "M8 4.5v4M8 11.2h.01" };

function TaskToast({ item: t, onDismiss }: { item: Item; onDismiss: () => void }) {
  return (
    <li
      role={t.phase === "error" ? "alert" : "status"}
      className="overflow-hidden rounded-[12px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_12px_30px_-14px_rgb(0_0_0/0.35)] transition-[transform,opacity] duration-200"
      style={{
        animation: `aui146-in .4s ${EASE} both`,
        opacity: t.leaving ? 0 : 1,
        transform: t.leaving ? "translateX(24px)" : undefined,
        transitionTimingFunction: EASE,
      }}
    >
      <div className="flex items-start gap-3 p-3.5 pr-2.5">
        <span
          aria-hidden
          className={cx(
            "relative mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full transition-[background-color,color] duration-300",
            t.phase === "success" && "bg-brand text-on-brand",
            t.phase === "error" && "bg-ink text-paper",
            t.phase === "loading" && "text-brand",
          )}
        >
          {t.phase === "loading" ? (
            <svg viewBox="0 0 16 16" className="h-5 w-5 animate-spin motion-reduce:animate-none" fill="none" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="8" cy="8" r="6.2" style={{ stroke: "color-mix(in srgb, var(--color-ink) 10%, transparent)" }} />
              <path d="M8 1.8a6.2 6.2 0 0 1 6.2 6.2" stroke="currentColor" />
            </svg>
          ) : (
            <svg key={t.phase} viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ animation: `aui146-icon .4s ${EASE} both` }}>
              <path d={ICON[t.phase]} />
            </svg>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-medium leading-5 tracking-[-0.01em] text-ink">
            <span className="sr-only">{t.phase === "loading" ? "In progress: " : t.phase === "success" ? "Done: " : "Failed: "}</span>
            {t.title}
          </p>
          {t.description && <p className="mt-0.5 text-[12.5px] leading-snug text-mute">{t.description}</p>}
          {(t.retry || t.action) && (
            <div className="mt-2 flex gap-1.5">
              {t.retry && (
                <button type="button" onClick={t.retry} className="h-7 rounded-[7px] bg-ink px-2.5 text-[12px] font-medium text-paper outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand/50">
                  Try again
                </button>
              )}
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    t.action!.onClick();
                    onDismiss();
                  }}
                  className="h-7 rounded-[7px] px-2.5 text-[12px] font-medium text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-colors hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  {t.action.label}
                </button>
              )}
            </div>
          )}
        </div>
        {t.phase !== "loading" && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-[7px] text-mute outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
              <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
            </svg>
          </button>
        )}
      </div>
      {t.phase === "loading" && (
        <span aria-hidden className="block h-[2px] overflow-hidden bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <span className="block h-full w-1/3 bg-brand motion-reduce:hidden" style={{ animation: `aui146-sweep 1.3s ${EASE} infinite` }} />
        </span>
      )}
    </li>
  );
}

export default TaskToaster;
