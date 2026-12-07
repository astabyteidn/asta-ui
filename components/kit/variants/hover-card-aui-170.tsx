"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-ip-in { from { opacity: 0; transform: translateY(var(--asta-ip-y, 6px)) scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-ip-card { animation: none !important } }
`;
const PAD = 12;
const WIDTH = 300;

export type IssueStatus = "backlog" | "todo" | "in-progress" | "in-review" | "done";
export type IssuePriority = "urgent" | "high" | "medium" | "low";

export interface IssueSummary {
  /** Key shown on the chip, e.g. "AST-482". */
  key: string;
  title: string;
  status: IssueStatus;
  priority?: IssuePriority;
  assignee?: { name: string; initials?: string };
  labels?: string[];
  /** e.g. "Updated 2h ago". */
  updated?: string;
  href?: string;
}

export interface IssuePeekProps {
  issue?: IssueSummary;
  /** Shows "Assign to me" when given. */
  onAssignToMe?: (key: string) => void;
  openDelay?: number;
  closeDelay?: number;
  className?: string;
}

const STATUS: Record<IssueStatus, { word: string; fill: number }> = {
  backlog: { word: "Backlog", fill: 0 },
  todo: { word: "To do", fill: 0 },
  "in-progress": { word: "In progress", fill: 0.5 },
  "in-review": { word: "In review", fill: 0.75 },
  done: { word: "Done", fill: 1 },
};
const PRIORITY: Record<IssuePriority, { word: string; bars: number }> = { urgent: { word: "Urgent", bars: 4 }, high: { word: "High", bars: 3 }, medium: { word: "Medium", bars: 2 }, low: { word: "Low", bars: 1 } };

/** A ring that fills with progress, plus a dashed ring for the backlog. Always paired with the word. */
function StatusIcon({ status }: { status: IssueStatus }) {
  const f = STATUS[status].fill;
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="6" fill="none" stroke={status === "done" ? "var(--color-brand)" : "currentColor"} strokeWidth="1.6" strokeDasharray={status === "backlog" ? "2 2.2" : undefined} />
      {f > 0 && f < 1 && <path d={`M8 8V4.5A3.5 3.5 0 ${f > 0.5 ? 1 : 0} 1 ${8 + 3.5 * Math.sin(f * 2 * Math.PI)} ${8 - 3.5 * Math.cos(f * 2 * Math.PI)}Z`} fill="currentColor" />}
      {f === 1 && (
        <>
          <circle cx="8" cy="8" r="6" fill="var(--color-brand)" />
          <path d="m5.5 8.2 1.8 1.8 3.3-3.6" fill="none" stroke="var(--color-paper)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

const ISSUE: IssueSummary = {
  key: "AST-482",
  title: "Export dialog freezes on Safari when the canvas has video layers",
  status: "in-progress",
  priority: "high",
  assignee: { name: "Rani Putri", initials: "RP" },
  labels: ["Bug", "Canvas", "Safari"],
  updated: "Updated 2h ago",
  href: "#AST-482",
};

/**
 * aui-170 · An issue reference that peeks on hover and pins on click. Hover or focus shows status, priority,
 * assignee and labels; a click or tap pins the card open with actions (copy link, assign to me, open) until
 * Escape, the close button or a click elsewhere. Works on touch, where there is no hover.
 */
export function IssuePeek({ issue = ISSUE, onAssignToMe, openDelay = 400, closeDelay = 220, className }: IssuePeekProps) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const chip = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const status = STATUS[issue.status];
  const prio = issue.priority ? PRIORITY[issue.priority] : null;

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
  };
  const later = (next: boolean) => {
    if (pinned) return;
    clear();
    timer.current = setTimeout(() => setOpen(next), next ? openDelay : closeDelay);
  };
  const shut = (refocus: boolean) => {
    clear();
    setOpen(false);
    setPinned(false);
    if (refocus) chip.current?.focus();
  };
  useEffect(
    () => () => {
      clear();
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    [],
  );

  // While pinned, a press outside closes it.
  useEffect(() => {
    if (!pinned) return;
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) {
        setPinned(false);
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [pinned]);

  // Place once per open, before paint.
  useLayoutEffect(() => {
    const el = card.current;
    const w = wrap.current;
    if (!open || !el || !w) return;
    const a = w.getBoundingClientRect();
    const h = el.offsetHeight;
    const width = Math.min(WIDTH, window.innerWidth - PAD * 2);
    const above = window.innerHeight - a.bottom < h + PAD && a.top > h + PAD;
    const left = Math.min(Math.max(PAD, a.left), window.innerWidth - width - PAD) - a.left;
    el.style.width = `${width}px`;
    el.style.left = `${Math.round(left)}px`;
    el.style.top = above ? "auto" : "100%";
    el.style.bottom = above ? "100%" : "auto";
    el.style.paddingTop = above ? "0" : "8px";
    el.style.paddingBottom = above ? "8px" : "0";
    el.style.setProperty("--asta-ip-y", above ? "-6px" : "6px");
    el.style.transformOrigin = `${Math.max(16, -left + 24)}px ${above ? "100%" : "0"}`;
  }, [open]);

  const copy = async () => {
    try {
      const url = issue.href ? new URL(issue.href, window.location.href).toString() : issue.key;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <span
      ref={wrap}
      className={cx("relative inline-block align-baseline", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && later(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && later(false)}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node)) {
          clear();
          setOpen(false);
          setPinned(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          shut(true);
        }
      }}
    >
      <style href="asta-issue-peek" precedence="asta">
        {CSS}
      </style>
      <button
        ref={chip}
        type="button"
        aria-expanded={open}
        aria-controls={open ? `${uid}-c` : undefined}
        aria-label={`${issue.key}: ${issue.title}. ${status.word}.${pinned ? " Pinned." : ""}`}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && later(true)}
        onClick={() => {
          clear();
          if (pinned) shut(false);
          else {
            setOpen(true);
            setPinned(true);
          }
        }}
        className={cx(
          "inline-flex h-[22px] translate-y-[-1px] items-center gap-1 rounded-[6px] px-1.5 align-middle font-mono text-[12px] font-medium text-ink outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
          pinned ? "bg-paper shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]" : "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] hover:bg-paper-2",
        )}
      >
        <StatusIcon status={issue.status} />
        {issue.key}
      </button>

      {open && (
        <span ref={card} id={`${uid}-c`} role="dialog" aria-label={`${issue.key} details`} className="asta-ip-card absolute z-40 block animate-[asta-ip-in_.22s_cubic-bezier(.16,1,.3,1)]" style={{ top: "100%", paddingTop: 8, width: WIDTH }}>
          <span className="block rounded-[12px] bg-paper p-4 text-left font-sans shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_20px_44px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]">
            <span className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11.5px] text-mute">{issue.key}</span>
              {pinned ? (
                <button type="button" aria-label="Close details" onClick={() => shut(true)} className="-mr-1.5 -mt-1 flex h-7 w-7 items-center justify-center rounded-full text-mute outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
                    <path d="m5 5 14 14" />
                    <path d="M19 5 5 19" />
                  </svg>
                </button>
              ) : (
                <span className="rounded-[5px] bg-paper-2 px-1.5 text-[11px] leading-[18px] text-mute">Click to pin</span>
              )}
            </span>
            <span className="mt-1.5 line-clamp-2 block text-balance text-[14px] font-medium leading-snug tracking-[-0.01em] text-ink">{issue.title}</span>

            <span className="mt-3.5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-3 gap-y-2.5 rounded-[10px] bg-paper-2 p-3 text-[12.5px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <span className="flex items-center gap-1.5 text-ink">
                <StatusIcon status={issue.status} />
                {status.word}
              </span>
              {prio && (
                <span className="flex items-center gap-1.5 text-ink">
                  <span aria-hidden className="flex h-3 items-end gap-[2px]">
                    {[1, 2, 3, 4].map((b) => (
                      <span key={b} className={cx("w-[3px] rounded-[1px]", b <= prio.bars ? "bg-ink" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,transparent)]")} style={{ height: `${b * 3}px` }} />
                    ))}
                  </span>
                  {prio.word}
                </span>
              )}
              <span className="col-span-2 flex items-center gap-1.5 text-ink-2">
                <span aria-hidden className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-paper text-[9px] font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">
                  {issue.assignee?.initials ?? issue.assignee?.name.charAt(0) ?? "?"}
                </span>
                <span className="truncate">{issue.assignee ? issue.assignee.name : "No one assigned"}</span>
                {issue.updated && <span className="ml-auto shrink-0 text-[11.5px] text-mute">{issue.updated}</span>}
              </span>
            </span>

            {issue.labels && issue.labels.length > 0 && (
              <span className="mt-3 flex flex-wrap gap-1">
                {issue.labels.map((l) => (
                  <span key={l} className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                    {l}
                  </span>
                ))}
              </span>
            )}

            {/* Actions: Tab reaches them from the chip, or pin the card first with a click or tap. */}
            <span className="mt-3.5 flex flex-wrap gap-1.5">
              {issue.href && (
                <Button href={issue.href} variant="solid" size="sm">
                  Open issue
                </Button>
              )}
              {onAssignToMe && (
                <Button variant="outline" size="sm" onClick={() => onAssignToMe(issue.key)}>
                  Assign to me
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={copy}>
                {copied ? "Link copied ✓" : "Copy link"}
              </Button>
            </span>
          </span>
        </span>
      )}
    </span>
  );
}

export default IssuePeek;
