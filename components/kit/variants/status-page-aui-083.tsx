"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type WidgetStatus = "operational" | "degraded" | "outage" | "maintenance";

export interface WidgetService {
  name: string;
  status: WidgetStatus;
  /** One short line, e.g. "Slow builds in ap-southeast". */
  note?: string;
}

export interface StatusWidgetProps {
  services?: WidgetService[];
  /** When the services were last checked. */
  checkedAt?: Date;
  /** Fetch fresh states. Resolve with the new list, reject to show an error. */
  onRefresh?: () => Promise<WidgetService[]>;
  /** Link to the full status page. */
  href?: string;
  /** Open the panel above the pill, for footers. */
  side?: "top" | "bottom";
  className?: string;
}

const CSS = `
@keyframes aui083-in { from { opacity: 0; transform: translateY(var(--aui083-y, 4px)) scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui083, .aui083 * { animation: none !important; transition: none !important } }
`;

const META: Record<WidgetStatus, { word: string; banner: string; icon: string }> = {
  operational: { word: "Operational", banner: "All systems normal", icon: "M5 12.5l4.5 4.5L19 7.5" },
  maintenance: { word: "Maintenance", banner: "Maintenance in progress", icon: "M12 7v5l3 2" },
  degraded: { word: "Degraded", banner: "Some systems degraded", icon: "M6 12h12" },
  outage: { word: "Outage", banner: "Outage in progress", icon: "M7 7l10 10M17 7 7 17" },
};
const RANK: WidgetStatus[] = ["operational", "maintenance", "degraded", "outage"];

const SERVICES: WidgetService[] = [
  { name: "Dashboard", status: "operational" },
  { name: "REST API", status: "operational" },
  { name: "Builds", status: "degraded", note: "Queues run about 4 min slow in Jakarta." },
  { name: "Webhooks", status: "operational" },
  { name: "Email delivery", status: "operational" },
];

function Mark({ status, size = "sm" }: { status: WidgetStatus; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden
      className={cx(
        "grid shrink-0 place-items-center rounded-full",
        size === "md" ? "h-5 w-5" : "h-4 w-4",
        status === "operational"
          ? "bg-brand text-on-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
          : status === "outage"
            ? "bg-ink text-paper shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]"
            : "bg-paper text-ink shadow-[inset_0_0_0_1.5px_currentColor,0_0_0_3px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
      )}
    >
      <svg viewBox="0 0 24 24" className={size === "md" ? "h-3 w-3" : "h-2.5 w-2.5"} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={META[status].icon} />
      </svg>
    </span>
  );
}

function ago(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 10) return "just now";
  if (s < 60) return `${s} s ago`;
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
}

/**
 * aui-083 · A status pill for an app footer or a help menu. One word for the worst state, a small panel with
 * each service, when it was checked and a refresh, then a link out to the full status page.
 */
export function StatusWidget({ services = SERVICES, checkedAt, onRefresh, href = "#", side = "bottom", className }: StatusWidgetProps) {
  const uid = useId();
  const [list, setList] = useState(services);
  const [at, setAt] = useState<number | null>(checkedAt ? checkedAt.getTime() : null);
  const [now, setNow] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // A new `services` prop replaces the list (the "previous prop" pattern, no effect needed).
  const [source, setSource] = useState(services);
  if (source !== services) {
    setSource(services);
    setList(services);
  }

  // A clock for "checked 40 s ago". It ticks only while the panel is open and the tab is visible.
  useEffect(() => {
    if (!open) return;
    const tick = () => {
      if (!document.hidden) setNow(Date.now());
    };
    const id = setInterval(tick, 5000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const worst = list.reduce<WidgetStatus>((w, s) => (RANK.indexOf(s.status) > RANK.indexOf(w) ? s.status : w), "operational");
  const affected = list.filter((s) => s.status !== "operational").length;

  const refresh = async () => {
    if (!onRefresh || busy) return;
    setBusy(true);
    setError(false);
    try {
      const next = await onRefresh();
      setList(next);
      setAt(Date.now());
      setNow(Date.now());
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={root} className={cx("aui083 relative inline-block", className)}>
      <style href="asta-status-page-aui-083" precedence="asta">
        {CSS}
      </style>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={`${uid}-panel`}
        onClick={() => {
          const t = Date.now();
          setNow(t);
          if (at === null) setAt(t);
          setOpen(!open);
        }}
        className="inline-flex h-9 items-center gap-2.5 rounded-[8px] bg-paper pl-2.5 pr-2.5 text-[13px] font-medium tracking-[-0.005em] text-ink shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_4px_12px_-4px_color-mix(in_srgb,var(--color-ink)_9%,transparent)] outline-none transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand/50 aria-expanded:bg-paper-2"
      >
        <Mark status={worst} />
        {META[worst].banner}
        <svg viewBox="0 0 24 24" className={cx("h-3.5 w-3.5 text-mute transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)]", open && "rotate-180", side === "top" && "-scale-y-100")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          id={`${uid}-panel`}
          role="dialog"
          aria-label="Service status"
          style={{ animation: "aui083-in .22s cubic-bezier(.16,1,.3,1) both", ["--aui083-y" as string]: side === "top" ? "4px" : "-4px" }}
          className={cx(
            "absolute left-0 z-20 w-[min(340px,calc(100vw-32px))] overflow-hidden overscroll-contain rounded-[12px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_20px_44px_-16px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]",
            side === "top" ? "bottom-[calc(100%+8px)] origin-bottom-left" : "top-[calc(100%+8px)] origin-top-left",
          )}
        >
          <div className="flex items-start gap-3 px-4 pb-2 pt-4">
            <Mark status={worst} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">{META[worst].banner}</p>
              <p className="mt-0.5 text-[12px] tabular-nums text-mute" aria-live="polite">
                {affected ? `${affected} of ${list.length} services affected` : `${list.length} services checked`}
                {at !== null && now !== null && ` · ${ago(now - at)}`}
              </p>
            </div>
          </div>

          <ul className={cx("mx-2 my-2 rounded-[10px] p-1 transition-opacity duration-200", "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]", busy && "opacity-50")} aria-busy={busy}>
            {list.map((s) => (
              <li key={s.name} className={cx("flex items-start gap-2.5 rounded-[7px] px-2.5 py-2.5", s.status !== "operational" && "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]")}>
                <span className="mt-0.5">
                  <Mark status={s.status} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{s.name}</span>
                    <span className={cx("shrink-0 text-[12px]", s.status === "operational" ? "text-mute" : "rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>{META[s.status].word}</span>
                  </div>
                  {s.note && <p className="mt-1 text-pretty text-[12.5px] leading-snug text-ink-2">{s.note}</p>}
                </div>
              </li>
            ))}
          </ul>

          {error && (
            <p role="alert" className="mx-3 mb-2 flex items-start gap-2 text-pretty rounded-[8px] px-2 py-1 text-[12.5px] leading-snug text-ink">
              <svg viewBox="0 0 24 24" className="mt-px h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 8v5M12 16.5h.01M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z" />
              </svg>
              Couldn&apos;t reach the status service. Check your connection and refresh again.
            </p>
          )}

          <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-0.5">
            {onRefresh ? (
              <Button variant="ghost" size="sm" onClick={refresh} disabled={busy}>
                <svg viewBox="0 0 16 16" className={cx("h-3.5 w-3.5", busy && "animate-spin motion-reduce:animate-none")} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                  <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v2.8h-2.8" />
                </svg>
                {busy ? "Checking…" : "Refresh status"}
              </Button>
            ) : (
              <span />
            )}
            <a
              href={href}
              className="group/link inline-flex h-8 items-center gap-1 rounded-[7px] px-2.5 text-[13px] font-medium text-brand outline-none transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Open status page
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] group-hover/link:-translate-y-px group-hover/link:translate-x-px" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                <path d="M6 4h6v6M12 4 4.5 11.5" />
              </svg>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default StatusWidget;
