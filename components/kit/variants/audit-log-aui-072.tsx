"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui072-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui072-spin { to { transform: rotate(360deg) } }
.aui072-in { animation: aui072-in .4s ${EASE} both }
.aui072-spin { animation: aui072-spin .8s linear infinite }
@media (prefers-reduced-motion: reduce) { .aui072-in { animation: none } .aui072-spin { animation-duration: 2.4s } }
`;

export interface VersionChange {
  field: string;
  /** Empty when the field was added. */
  before?: string;
  /** Empty when the field was cleared. */
  after?: string;
}

export interface RecordVersion {
  id: string;
  author: string;
  /** ISO date-time. */
  at: string;
  /** One line, e.g. "Raised the seat limit". */
  summary: string;
  changes: VersionChange[];
}

export interface RecordHistoryProps {
  /** What the history is for, e.g. "Billing settings". */
  record?: string;
  /** Newest first. The first one is the live version. */
  versions?: RecordVersion[];
  /** Called when a restore is confirmed. Return a promise to show progress; reject it to show an error. */
  onRestore?: (version: RecordVersion) => void | Promise<void>;
  /** IANA time zone for dates. Fixed so server and browser agree. */
  timeZone?: string;
  className?: string;
}

const VERSIONS: RecordVersion[] = [
  { id: "v14", author: "Rani Putri", at: "2026-12-04T09:12:00Z", summary: "Raised the seat limit", changes: [{ field: "Seat limit", before: "25", after: "50" }, { field: "Plan", before: "Starter", after: "Team" }] },
  { id: "v13", author: "Dimas Arya", at: "2026-11-28T03:40:00Z", summary: "New billing email", changes: [{ field: "Billing email", before: "finance@astabyte.com", after: "billing@astabyte.com" }] },
  { id: "v12", author: "Nadia Halim", at: "2026-11-15T07:05:00Z", summary: "Added a tax ID", changes: [{ field: "Tax ID (NPWP)", after: "01.234.567.8-901.000" }, { field: "Invoice note", before: "Thank you!", after: "" }] },
  { id: "v11", author: "Rani Putri", at: "2026-10-30T12:20:00Z", summary: "Workspace created", changes: [{ field: "Plan", after: "Starter" }, { field: "Seat limit", after: "25" }] },
];

/**
 * The version history of one record, like billing settings or a pricing page. Pick a version on the left to see
 * exactly what changed, field by field, with removed and added values marked by a sign and not only a colour.
 * Restore asks once, then makes a new version so nothing is lost.
 */
export function RecordHistory({ record = "Billing settings", versions = VERSIONS, onRestore, timeZone = "Asia/Jakarta", className }: RecordHistoryProps) {
  const uid = useId();
  const [picked, setPicked] = useState(versions[0]?.id);
  const [confirm, setConfirm] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(0, versions.findIndex((v) => v.id === picked));
  const v = versions[index];
  const live = index === 0;
  const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone });
  const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone });

  const choose = (i: number) => {
    const n = versions[Math.min(versions.length - 1, Math.max(0, i))];
    if (!n) return;
    setPicked(n.id);
    setConfirm(false);
    if (state !== "saving") setState("idle");
  };

  const onKey = (e: KeyboardEvent) => {
    const k = e.key === "ArrowDown" ? index + 1 : e.key === "ArrowUp" ? index - 1 : e.key === "Home" ? 0 : e.key === "End" ? versions.length - 1 : null;
    if (k === null) return;
    e.preventDefault();
    choose(k);
    items.current[Math.min(versions.length - 1, Math.max(0, k))]?.focus();
  };

  const restore = async () => {
    if (!v) return;
    setState("saving");
    try {
      await onRestore?.(v);
      setState("done");
      setConfirm(false);
    } catch {
      setState("error");
    }
  };

  if (!v)
    return (
      <div className={cx("w-full rounded-[14px] bg-paper p-8 text-center text-[13px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]", className)}>
        No history yet. Changes show up here after the first save.
      </div>
    );

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "w-full overflow-hidden rounded-[14px] bg-paper",
        "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-20px_rgb(0_0_0/0.25)]",
        className,
      )}
    >
      <style href="asta-aui072" precedence="asta">
        {CSS}
      </style>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <h3 id={`${uid}-t`} className="truncate text-[15px] font-medium tracking-[-0.01em] text-ink">
            {record}
          </h3>
          <p className="text-[12px] text-mute">{versions.length} versions</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-[220px_1fr]">
        <div role="listbox" aria-label="Versions" aria-orientation="vertical" onKeyDown={onKey} className="flex gap-1 overflow-x-auto border-b border-line p-2 sm:max-h-[340px] sm:flex-col sm:overflow-y-auto sm:border-b-0 sm:border-r">
          {versions.map((x, i) => {
            const on = i === index;
            return (
              <button
                key={x.id}
                ref={(el) => {
                  items.current[i] = el;
                }}
                type="button"
                role="option"
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                onClick={() => choose(i)}
                className={cx(
                  "relative shrink-0 rounded-[9px] px-3 py-2 text-left outline-none transition-[background-color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 max-sm:w-[170px]",
                  on ? "bg-paper-2" : "hover:bg-paper-2/70",
                )}
              >
                {on && <span aria-hidden className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-brand max-sm:hidden" />}
                <span className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
                  <span className="truncate">{x.summary}</span>
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] text-mute">
                  {i === 0 ? "Live · " : ""}
                  {day.format(new Date(x.at))} · {x.author}
                </span>
              </button>
            );
          })}
        </div>

        <div key={v.id} className="aui072-in min-w-0 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[14px] font-medium text-ink">{v.summary}</p>
              <p className="mt-0.5 text-[12px] text-mute">
                {v.author} · <time dateTime={v.at}>{fmt.format(new Date(v.at))}</time>
              </p>
            </div>
            {live && <span className="inline-flex h-6 items-center rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_11%,transparent)] px-2 text-[11.5px] font-medium text-brand">Live version</span>}
          </div>

          <dl className="mt-4 space-y-3">
            {v.changes.map((c) => (
              <div key={c.field} className="rounded-[10px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]">
                <dt className="border-b border-line px-3 py-1.5 text-[12px] font-medium text-ink-2">{c.field}</dt>
                <dd className="space-y-px p-1.5 font-mono text-[12.5px]">
                  {c.before !== undefined && c.before !== "" && (
                    <p className="flex gap-2 rounded-[6px] bg-paper-2 px-2 py-1 text-mute">
                      <span aria-hidden className="w-3 shrink-0 select-none text-center">−</span>
                      <span className="sr-only">Before: </span>
                      <span className="min-w-0 break-all line-through decoration-mute/70">{c.before}</span>
                    </p>
                  )}
                  {c.after !== undefined && c.after !== "" ? (
                    <p className="flex gap-2 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] px-2 py-1 text-ink">
                      <span aria-hidden className="w-3 shrink-0 select-none text-center text-brand">+</span>
                      <span className="sr-only">After: </span>
                      <span className="min-w-0 break-all">{c.after}</span>
                    </p>
                  ) : (
                    <p className="px-2 py-1 font-sans text-[12px] italic text-mute">Cleared</p>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          {!live && (
            <div className="mt-4 border-t border-line pt-3">
              {state === "done" ? (
                <p role="status" className="text-[12.5px] font-medium text-ink">
                  Restored. It&apos;s now the live version, saved as a new entry.
                </p>
              ) : confirm || state === "saving" || state === "error" ? (
                <div className="aui072-in flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[12.5px] text-ink">
                    {state === "error" ? "Couldn't restore. Check your connection and try again." : `Restore the version from ${day.format(new Date(v.at))}? The live one stays in history.`}
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirm(false);
                        setState("idle");
                      }}
                      disabled={state === "saving"}
                      className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none hover:bg-paper-2 hover:text-ink disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-brand/50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      autoFocus
                      onClick={restore}
                      disabled={state === "saving"}
                      className="inline-flex h-8 items-center gap-1.5 rounded-[7px] bg-ink px-3 text-[12.5px] font-medium text-paper outline-none transition-transform duration-150 active:scale-[0.96] disabled:cursor-wait focus-visible:ring-2 focus-visible:ring-brand/50"
                    >
                      {state === "saving" && <span aria-hidden className="aui072-spin h-3 w-3 rounded-full border-[1.5px] border-current border-t-transparent" />}
                      {state === "saving" ? "Restoring" : state === "error" ? "Try again" : "Restore version"}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirm(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-[background-color] hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5v2.5h2.5" />
                  </svg>
                  Restore this version
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default RecordHistory;
