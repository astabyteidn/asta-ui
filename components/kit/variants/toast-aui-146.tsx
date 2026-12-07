"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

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
      className="relative overflow-hidden rounded-[12px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)] transition-[transform,opacity] duration-200"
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
            "relative grid h-8 w-8 shrink-0 place-items-center rounded-[8px] transition-[background-color,color,box-shadow] duration-300",
            t.phase === "success" && "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]",
            t.phase === "error" && "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]",
            t.phase === "loading" && "bg-paper-2 text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
          )}
        >
          {t.phase === "loading" ? (
            <svg viewBox="0 0 16 16" className="h-4 w-4 animate-spin motion-reduce:animate-none" fill="none" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="8" cy="8" r="6.2" style={{ stroke: "color-mix(in srgb, var(--color-ink) 10%, transparent)" }} />
              <path d="M8 1.8a6.2 6.2 0 0 1 6.2 6.2" stroke="currentColor" />
            </svg>
          ) : (
            <svg key={t.phase} viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ animation: `aui146-icon .4s ${EASE} both` }}>
              <path d={ICON[t.phase]} />
            </svg>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="pt-[7px] text-pretty text-[13.5px] font-medium leading-[18px] tracking-[-0.01em] text-ink">
            <span className="sr-only">{t.phase === "loading" ? "In progress: " : t.phase === "success" ? "Done: " : "Failed: "}</span>
            {t.title}
          </p>
          {t.description && <p className="mt-1 text-pretty text-[12.5px] leading-snug text-mute">{t.description}</p>}
          {(t.retry || t.action) && (
            <div className="mt-2.5 flex gap-1.5">
              {t.retry && (
                <Button variant="solid" size="xs" onClick={t.retry}>
                  Try again
                </Button>
              )}
              {t.action && (
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    t.action!.onClick();
                    onDismiss();
                  }}
                >
                  {t.action.label}
                </Button>
              )}
            </div>
          )}
        </div>
        {t.phase !== "loading" && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-[7px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="m5 5 14 14" />
              <path d="M19 5 5 19" />
            </svg>
          </button>
        )}
      </div>
      {t.phase === "loading" && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 block h-[2px] overflow-hidden bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <span className="block h-full w-1/3 rounded-full bg-brand motion-reduce:hidden" style={{ animation: `aui146-sweep 1.3s ${EASE} infinite` }} />
        </span>
      )}
    </li>
  );
}

export default TaskToaster;
