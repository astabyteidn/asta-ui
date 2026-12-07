"use client";

import { useId, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "cubic-bezier(.16,1,.3,1)";

const KEYFRAMES = `@keyframes aui108-in { from { opacity: 0; transform: translateY(-4px) } }
@media (prefers-reduced-motion: reduce) { .aui108, .aui108 * { animation: none !important; transition-duration: 1ms !important } }`;

export type DetailsAlertTone = "warning" | "info" | "success";

export interface DetailsAlertItem {
  /** One line, e.g. "Image hero.png is 2.4 MB". */
  title: ReactNode;
  /** A muted second line with the fix or the source. */
  detail?: ReactNode;
  /** Something short on the right, e.g. a file and line, or "2 min ago". */
  meta?: ReactNode;
}

export interface DetailsAlertProps {
  tone?: DetailsAlertTone;
  /** The one-line summary that is always visible. */
  title: ReactNode;
  /** The rows that open under the summary. Their count shows next to the title. */
  items: DetailsAlertItem[];
  /** Buttons shown at the bottom of the open panel. */
  actions?: ReactNode;
  /** Label of the toggle when closed. Default "Show details". */
  showLabel?: string;
  /** Label of the toggle when open. Default "Hide details". */
  hideLabel?: string;
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shows a close button. */
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

const WORD: Record<DetailsAlertTone, string> = { warning: "Warning", info: "Note", success: "Done" };

function Icon({ tone }: { tone: DetailsAlertTone }) {
  if (tone === "warning")
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" aria-hidden>
        <path d="M10 2.8c.5 0 .9.25 1.15.68l6.3 11.1c.5.9-.14 2-1.15 2H3.7c-1 0-1.65-1.1-1.15-2l6.3-11.1c.25-.43.65-.68 1.15-.68z" className="fill-ink" />
        <path d="M10 7.4v4" className="stroke-paper" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="10" cy="14" r="1" className="fill-paper" />
      </svg>
    );
  if (tone === "success")
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" aria-hidden>
        <circle cx="10" cy="10" r="8" className="fill-brand" />
        <path d="m6.6 10.2 2.3 2.3 4.5-5" fill="none" stroke="var(--color-on-brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return (
    <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="7.6" strokeWidth="1.6" className="stroke-brand" />
      <path d="M10 9v4.4" strokeWidth="1.7" strokeLinecap="round" className="stroke-brand" />
      <circle cx="10" cy="6.4" r="1" className="fill-brand" />
    </svg>
  );
}

/**
 * A one-line alert that opens into its details. The summary and a count stay visible, and the rows unfold
 * underneath with the actions that fix them. Good for build warnings, sync conflicts or skipped imports.
 */
export function DetailsAlert({
  tone = "warning",
  title,
  items,
  actions,
  showLabel = "Show details",
  hideLabel = "Hide details",
  defaultOpen = false,
  open,
  onOpenChange,
  dismissible,
  onDismiss,
  className,
}: DetailsAlertProps) {
  const [inner, setInner] = useState(defaultOpen);
  const [gone, setGone] = useState(false);
  const isOpen = open ?? inner;
  const panel = useId();

  if (gone) return null;

  const toggle = () => {
    if (open === undefined) setInner(!isOpen);
    onOpenChange?.(!isOpen);
  };

  return (
    <div
      role={tone === "warning" ? "alert" : "status"}
      className={cx(
        "aui108 overflow-hidden rounded-[12px] animate-[aui108-in_.36s_cubic-bezier(.16,1,.3,1)_both]",
        tone === "info"
          ? "bg-[color-mix(in_srgb,var(--color-brand)_5%,var(--color-paper))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]"
          : tone === "warning"
            ? "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]"
            : "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui108" precedence="asta">{KEYFRAMES}</style>
      <div className="flex items-center gap-3 px-4 py-3">
        <span className="flex shrink-0">
          <Icon tone={tone} />
        </span>
        <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink">
          <span className="sr-only">{WORD[tone]}: </span>
          <span className="font-medium tracking-[-0.01em]">{title}</span>
          {items.length > 0 && (
            <span className="ml-2 inline-flex h-5 min-w-5 translate-y-[-1px] items-center justify-center rounded-full bg-paper px-1.5 align-middle text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
              {items.length}
            </span>
          )}
        </p>
        {items.length > 0 && (
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={panel}
            onClick={toggle}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[7px] px-2 text-[12.5px] font-medium text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)] hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <span className="max-[420px]:sr-only">{isOpen ? hideLabel : showLabel}</span>
            <svg viewBox="0 0 24 24" className={cx("h-4 w-4 transition-transform duration-300", isOpen && "rotate-180")} style={{ transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        )}
        {dismissible && (
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => {
              setGone(true);
              onDismiss?.();
            }}
            className="-mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)] hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="m5 5 14 14" />
              <path d="M19 5 5 19" />
            </svg>
          </button>
        )}
      </div>

      {/* perf-ok: the panel height opens with grid rows, once per click, not per frame. */}
      <div id={panel} className="grid transition-[grid-template-rows] duration-300" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", transitionTimingFunction: EASE }} inert={!isOpen}>
        <div className="min-h-0 overflow-hidden">
          <div className={cx("transition-[opacity,transform] duration-300", isOpen ? "opacity-100" : "-translate-y-1 opacity-0")} style={{ transitionTimingFunction: EASE }}>
            <ul className="mx-2 flex flex-col divide-y divide-line rounded-[10px] bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">
              {items.map((it, i) => (
                <li key={i} className="flex items-start gap-3 px-3.5 py-3">
                  <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_45%,transparent)]" />
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-[13px] font-medium leading-snug tracking-[-0.005em] text-ink">{it.title}</p>
                    {it.detail && <p className="mt-0.5 break-words text-[12.5px] leading-snug text-mute">{it.detail}</p>}
                  </div>
                  {it.meta && <span className="shrink-0 rounded-[5px] bg-paper-2 px-1.5 py-0.5 font-mono text-[11px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] max-sm:hidden">{it.meta}</span>}
                </li>
              ))}
            </ul>
            {actions ? <div className="flex flex-wrap items-center gap-2 px-4 pb-3.5 pt-3">{actions}</div> : <div className="h-2" />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DetailsAlert;
