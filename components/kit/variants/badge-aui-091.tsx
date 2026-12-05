"use client";

import type { HTMLAttributes } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type ServiceStatus = "operational" | "degraded" | "outage" | "maintenance" | "unknown";

const WORD: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  outage: "Outage",
  maintenance: "Maintenance",
  unknown: "No data",
};

const CSS = `
@keyframes aui091-ping { 0% { transform: scale(1); opacity: .55 } 100% { transform: scale(2.6); opacity: 0 } }
.aui091-ping { animation: aui091-ping 1.8s cubic-bezier(.16,1,.3,1) infinite }
@media (prefers-reduced-motion: reduce) { .aui091-ping { animation: none; opacity: 0 } }
`;

export interface StatusDotProps {
  status: ServiceStatus;
  /** A soft ring breathes out of the dot, for states that are live right now. */
  live?: boolean;
  className?: string;
}

/**
 * The dot on its own. Each state has its own shape as well as its own shade, so it reads without colour:
 * a full dot, a half dot, a square, a ring and a dashed ring.
 */
export function StatusDot({ status, live, className }: StatusDotProps) {
  return (
    <span aria-hidden className={cx("relative grid h-2.5 w-2.5 shrink-0 place-items-center", className)}>
      {live && (status === "operational" || status === "outage") && (
        <span className={cx("aui091-ping absolute inset-0 rounded-full", status === "operational" ? "bg-brand" : "bg-ink")} />
      )}
      <svg viewBox="0 0 10 10" className="relative h-2.5 w-2.5">
        {status === "operational" && <circle cx="5" cy="5" r="4.2" fill="var(--color-brand)" />}
        {status === "degraded" && (
          <>
            <circle cx="5" cy="5" r="3.6" fill="none" stroke="var(--color-ink-2)" strokeWidth="1.4" />
            <path d="M5 1.4a3.6 3.6 0 0 1 0 7.2Z" fill="var(--color-ink-2)" />
          </>
        )}
        {status === "outage" && <rect x="1.2" y="1.2" width="7.6" height="7.6" rx="1.6" fill="var(--color-ink)" />}
        {status === "maintenance" && <circle cx="5" cy="5" r="3.6" fill="none" stroke="var(--color-ink-2)" strokeWidth="1.6" />}
        {status === "unknown" && <circle cx="5" cy="5" r="3.6" fill="none" stroke="var(--color-mute)" strokeWidth="1.4" strokeDasharray="2 1.8" />}
      </svg>
    </span>
  );
}

export interface StatusDotBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  status?: ServiceStatus;
  /** Replaces the default word, e.g. "Partial outage". */
  label?: string;
  /** A short fact after the word, e.g. "99.98%" or "since 14:20". */
  detail?: string;
  /** Breathes the dot for live states. */
  live?: boolean;
  /** `plain` is just the dot and the words; `chip` sits on a soft fill. */
  appearance?: "plain" | "chip";
  size?: "sm" | "md";
}

/**
 * A dot and a word for a service state. Built for status pages, server lists and deploy rows, where the word
 * carries the meaning and the dot lets you scan a long column fast.
 */
export function StatusDotBadge({
  status = "operational",
  label,
  detail,
  live,
  appearance = "chip",
  size = "md",
  className,
  ...rest
}: StatusDotBadgeProps) {
  const word = label ?? WORD[status];
  return (
    <span
      {...rest}
      data-status={status}
      className={cx(
        "inline-flex shrink-0 items-center whitespace-nowrap font-medium tracking-[-0.005em]",
        size === "sm" ? "gap-1.5 text-[11.5px]" : "gap-2 text-[12.5px]",
        appearance === "chip" && cx("rounded-[6px]", size === "sm" ? "h-[22px] px-1.5" : "h-[26px] px-2"),
        appearance === "chip" &&
          (status === "operational"
            ? "bg-[color-mix(in_srgb,var(--color-brand)_9%,transparent)] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
            : status === "outage"
              ? "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_color-mix(in_srgb,var(--color-ink)_18%,transparent)]"
              : "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"),
        appearance === "plain" && "text-ink",
        className,
      )}
    >
      <style href="asta-aui091" precedence="asta">
        {CSS}
      </style>
      {status === "outage" && appearance === "chip" ? (
        <span aria-hidden className="relative grid h-2.5 w-2.5 shrink-0 place-items-center">
          {live && <span className="aui091-ping absolute inset-0 rounded-full bg-paper" />}
          <span className="relative h-[7.6px] w-[7.6px] rounded-[1.6px] bg-paper" />
        </span>
      ) : (
        <StatusDot status={status} live={live} />
      )}
      <span>{word}</span>
      {detail && (
        <span className={cx("tabular-nums", status === "outage" && appearance === "chip" ? "text-paper/80" : "text-mute")}>
          <span aria-hidden>· </span>
          {detail}
        </span>
      )}
    </span>
  );
}

export default StatusDotBadge;
