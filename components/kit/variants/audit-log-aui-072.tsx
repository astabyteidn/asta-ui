"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui072-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
.aui072-in { animation: aui072-in .4s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui072-in { animation: none } }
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
      <div className={cx("w-full rounded-[14px] bg-paper p-8 text-center text-[13.5px] text-mute shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
        No history yet. Changes show up here after the first save.
      </div>
    );

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "w-full overflow-hidden rounded-[14px] bg-paper",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui072" precedence="asta">
        {CSS}
      </style>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.03 14.9A8.49 8.49 0 1 0 6 6L3.5 8.5" /><path d="M3.5 4v4.5H8" /><path d="M12 7.5V12l3 2" /></svg>
          </span>
          <div className="min-w-0">
            <h3 id={`${uid}-t`} className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">
              {record}
            </h3>
            <p className="text-[13px] tabular-nums text-mute">{versions.length} versions · newest first</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[232px_minmax(0,1fr)]">
        <div role="listbox" aria-label="Versions" aria-orientation="vertical" onKeyDown={onKey} className="flex gap-1 overflow-x-auto overscroll-contain border-b border-line bg-[color-mix(in_srgb,var(--color-paper-2)_55%,var(--color-paper))] p-2 [scrollbar-width:none] sm:max-h-[380px] sm:flex-col sm:overflow-y-auto sm:border-b-0 sm:border-r">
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
                  "relative shrink-0 rounded-[9px] px-3 py-2.5 text-left outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 max-sm:w-[176px]",
                  on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper-2/70",
                )}
              >
                <span className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
                  {i === 0 && <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />}
                  <span className="truncate">{x.summary}</span>
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] tabular-nums text-mute">
                  {i === 0 ? "Live · " : ""}
                  {day.format(new Date(x.at))} · {x.author}
                </span>
              </button>
            );
          })}
        </div>

        <div key={v.id} className="aui072-in min-w-0 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{v.summary}</p>
              <p className="mt-0.5 text-[12px] tabular-nums text-mute">
                {v.author} · <time dateTime={v.at}>{fmt.format(new Date(v.at))}</time>
              </p>
            </div>
            {live && <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />Live version</span>}
          </div>

          <dl className="mt-5 space-y-2.5">
            {v.changes.map((c) => (
              <div key={c.field} className="rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <dt className="px-2.5 pb-1 pt-1.5 text-[12px] text-mute">{c.field}</dt>
                <dd className="space-y-1 font-mono text-[12.5px]">
                  {c.before !== undefined && c.before !== "" && (
                    <p className="flex gap-2 rounded-[7px] px-2.5 py-1.5 text-mute">
                      <span aria-hidden className="w-3 shrink-0 select-none text-center">−</span>
                      <span className="sr-only">Before: </span>
                      <span className="min-w-0 break-all line-through decoration-mute/70">{c.before}</span>
                    </p>
                  )}
                  {c.after !== undefined && c.after !== "" ? (
                    <p className="flex gap-2 rounded-[7px] bg-paper px-2.5 py-1.5 text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_2px_0_0_var(--color-brand)]">
                      <span aria-hidden className="w-3 shrink-0 select-none text-center text-brand">+</span>
                      <span className="sr-only">After: </span>
                      <span className="min-w-0 break-all">{c.after}</span>
                    </p>
                  ) : (
                    <p className="px-2.5 py-1.5 font-sans text-[12px] text-mute">Cleared</p>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          {!live && (
            <div className="mt-5 border-t border-line pt-4">
              {state === "done" ? (
                <p role="status" className="flex items-center gap-2 text-[13px] font-medium text-ink">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m4 12 5.5 5.5L20 7" /></svg>
                  Restored. It&apos;s now the live version, saved as a new entry.
                </p>
              ) : confirm || state === "saving" || state === "error" ? (
                <div className="aui072-in flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 flex-1 text-pretty text-[13px] text-ink-2">
                    {state === "error" ? "Couldn't restore. Check your connection and try again." : `Restore the version from ${day.format(new Date(v.at))}? The live one stays in history.`}
                  </p>
                  <div className="flex gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setConfirm(false);
                        setState("idle");
                      }}
                      disabled={state === "saving"}
                    >
                      Cancel
                    </Button>
                    <Button variant="solid" size="sm" autoFocus onClick={restore} loading={state === "saving"}>
                      {state === "error" ? "Try again" : "Restore version"}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirm(true)}
                  iconLeft={
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5v2.5h2.5" />
                    </svg>
                  }
                >
                  Restore this version
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default RecordHistory;
