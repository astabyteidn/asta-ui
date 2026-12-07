"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui105-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui105-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui105 * { animation: none !important; transition: none !important } }`;

export type UploadStatus = "queued" | "uploading" | "paused" | "done" | "error";

export interface UploadItem {
  id: string;
  name: string;
  /** File size in bytes. */
  size: number;
  /** 0 to 100. */
  progress: number;
  status: UploadStatus;
  /** What went wrong, shown when the status is "error". */
  error?: string;
}

export interface UploadQueueProgressProps {
  files?: UploadItem[];
  /** Heading of the panel. */
  title?: string;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onCancel?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** Removes finished rows. Shown once something is done. */
  onClearDone?: () => void;
  /** Start with the list folded. */
  defaultCollapsed?: boolean;
  className?: string;
}

const SAMPLE: UploadItem[] = [
  { id: "1", name: "astabyte-brand-kit.zip", size: 48_200_000, progress: 100, status: "done" },
  { id: "2", name: "launch-video-final.mp4", size: 182_400_000, progress: 46, status: "uploading" },
  { id: "3", name: "pricing-hero@2x.webp", size: 2_100_000, progress: 61, status: "error", error: "The connection dropped" },
  { id: "4", name: "q4-report.pdf", size: 6_800_000, progress: 0, status: "queued" },
];

const mb = (b: number) => (b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

const Icon = ({ d, className = "h-3.5 w-3.5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const P = {
  pause: "M5.5 4v8M10.5 4v8",
  play: "M5 3.5v9l7-4.5z",
  x: "m4.5 4.5 7 7M11.5 4.5l-7 7",
  retry: "M3 8a5 5 0 1 0 1.5-3.6M3 3v2.5h2.5",
  check: "m3.5 8.5 3 3 6-6.5",
  chevron: "m4 6 4 4 4-4",
};

const iconBtn =
  "grid h-8 w-8 shrink-0 place-items-center rounded-[7px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50";

function statusText(f: UploadItem) {
  if (f.status === "done") return `${mb(f.size)} · Uploaded`;
  if (f.status === "error") return `Failed · ${f.error ?? "Try again"}`;
  if (f.status === "queued") return `${mb(f.size)} · Waiting`;
  const sent = `${mb((f.size * f.progress) / 100)} of ${mb(f.size)}`;
  return f.status === "paused" ? `${sent} · Paused` : `${sent} · ${Math.round(f.progress)}%`;
}

/**
 * aui-105 · An upload queue. Each file gets its own bar with pause, cancel and retry, and the header sums
 * them into one bar. The list folds away so it can sit in a corner while people keep working.
 */
export function UploadQueueProgress({
  files = SAMPLE,
  title = "Uploads",
  onPause,
  onResume,
  onCancel,
  onRetry,
  onClearDone,
  defaultCollapsed = false,
  className,
}: UploadQueueProgressProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const total = files.reduce((a, f) => a + f.size, 0);
  const sent = files.reduce((a, f) => a + (f.size * (f.status === "done" ? 100 : f.progress)) / 100, 0);
  const pct = total ? (sent / total) * 100 : 0;
  const done = files.filter((f) => f.status === "done").length;
  const failed = files.filter((f) => f.status === "error").length;
  const active = files.length - done - failed;
  const summary =
    files.length === 0
      ? "Nothing to upload"
      : active > 0
        ? `Uploading ${active} ${active === 1 ? "file" : "files"} · ${Math.round(pct)}%`
        : failed > 0
          ? `${failed} failed, ${done} uploaded`
          : `${done} ${done === 1 ? "file" : "files"} uploaded`;
  const listId = "aui105-list";

  return (
    <section
      aria-label={title}
      className={cx(
        "aui105 w-full overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui105" precedence="asta">{CSS}</style>
      <div className="flex items-center gap-2 px-5 pb-3 pt-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">{title}</h3>
          <p className="mt-0.5 text-[12.5px] tabular-nums text-mute" aria-live="polite">
            {summary}
          </p>
        </div>
        {onClearDone && done > 0 && (
          <Button size="sm" variant="ghost" onClick={onClearDone}>
            Clear done
          </Button>
        )}
        <button type="button" aria-expanded={!collapsed} aria-controls={listId} aria-label={collapsed ? "Show files" : "Hide files"} onClick={() => setCollapsed((c) => !c)} className={iconBtn}>
          <Icon d={P.chevron} className={cx("h-4 w-4 transition-transform duration-300", collapsed && "-rotate-90")} />
        </button>
      </div>
      <div
        role="progressbar"
        aria-label="All uploads"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        className="relative mx-5 mb-4 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]"
      >
        <span className="absolute inset-0 rounded-full bg-brand transition-transform duration-700" style={{ transform: `translateX(${pct - 100}%)`, transitionTimingFunction: EASE }} />
      </div>

      {!collapsed && (
        <ul id={listId} className="border-t border-line p-2">
          {files.length === 0 && <li className="px-4 py-8 text-center text-[13px] text-mute">Drop files anywhere to start an upload.</li>}
          {files.map((f, i) => {
            const ext = f.name.split(".").pop()?.slice(0, 4).toUpperCase() ?? "FILE";
            const fill = f.status === "done" ? 100 : f.progress;
            return (
              <li key={f.id} className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 transition-[background-color] duration-150 hover:bg-paper-2/70" style={{ animation: `aui105-in .45s ${EASE} ${i * 40}ms both` }}>
                <span
                  className={cx(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-[9px] font-mono text-[9.5px] font-medium tracking-wide",
                    f.status === "done"
                      ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]"
                      : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
                  )}
                  aria-hidden
                >
                  {f.status === "done" ? <Icon d={P.check} className="h-4 w-4 [animation:aui105-pop_.35s_cubic-bezier(.16,1,.3,1)_both]" /> : ext}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink" title={f.name}>
                      {f.name}
                    </p>
                  </div>
                  <p className={cx("mt-0.5 truncate text-[12px] tabular-nums", f.status === "error" ? "font-medium text-ink" : "text-mute")}>
                    {f.status === "error" && <span aria-hidden>! </span>}
                    {statusText(f)}
                  </p>
                  {f.status !== "done" && (
                    <div
                      role="progressbar"
                      aria-label={f.name}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(fill)}
                      className="relative mt-2 h-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)]"
                    >
                      <span
                        className={cx(
                          "absolute inset-0 rounded-full transition-transform duration-500",
                          f.status === "error" || f.status === "paused" ? "bg-[color-mix(in_srgb,var(--color-ink)_40%,transparent)]" : "bg-brand",
                        )}
                        style={{ transform: `translateX(${fill - 100}%)`, transitionTimingFunction: EASE }}
                      />
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 items-center">
                  {f.status === "uploading" && onPause && (
                    <button type="button" aria-label={`Pause ${f.name}`} onClick={() => onPause(f.id)} className={iconBtn}>
                      <Icon d={P.pause} />
                    </button>
                  )}
                  {f.status === "paused" && onResume && (
                    <button type="button" aria-label={`Resume ${f.name}`} onClick={() => onResume(f.id)} className={iconBtn}>
                      <Icon d={P.play} />
                    </button>
                  )}
                  {f.status === "error" && onRetry && (
                    <button type="button" aria-label={`Retry ${f.name}`} onClick={() => onRetry(f.id)} className={iconBtn}>
                      <Icon d={P.retry} />
                    </button>
                  )}
                  {f.status !== "done" && onCancel && (
                    <button type="button" aria-label={`Cancel ${f.name}`} onClick={() => onCancel(f.id)} className={iconBtn}>
                      <Icon d={P.x} />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default UploadQueueProgress;
