"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui173-done { 0% { transform: scale(.9); opacity: 0 } 100% { transform: none; opacity: 1 } }
@media (prefers-reduced-motion: reduce) { .aui173 * { animation: none !important; transition-duration: 0s !important } }`;

export type AttachmentKind = "pdf" | "sheet" | "doc" | "image" | "zip" | "video" | "other";

export interface AttachmentFileProps {
  name: string;
  /** Size in bytes. */
  size: number;
  /** Picks the tile label. Guessed from the name when left out. */
  kind?: AttachmentKind;
  /** A short line after the size, e.g. "12 pages" or "Shared by Dimas". */
  detail?: string;
  /**
   * Download the file and report progress (0–1). Throw to fail. The signal aborts on cancel.
   * Without it the row has no download button.
   */
  onDownload?: (setProgress: (p: number) => void, signal: AbortSignal) => Promise<void>;
  /** Opens a preview. Makes the name a button. */
  onOpen?: () => void;
  className?: string;
}

const LABEL: Record<AttachmentKind, string> = { pdf: "PDF", sheet: "XLS", doc: "DOC", image: "IMG", zip: "ZIP", video: "MP4", other: "FILE" };

const guess = (name: string): AttachmentKind => {
  const e = name.split(".").pop()?.toLowerCase() ?? "";
  if (e === "pdf") return "pdf";
  if (["xls", "xlsx", "csv", "numbers"].includes(e)) return "sheet";
  if (["doc", "docx", "txt", "md", "pages"].includes(e)) return "doc";
  if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(e)) return "image";
  if (["zip", "rar", "7z", "tar", "gz"].includes(e)) return "zip";
  if (["mp4", "mov", "webm"].includes(e)) return "video";
  return "other";
};

const bytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${Math.round(n / 1024)} KB` : n < 1024 ** 3 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${(n / 1024 ** 3).toFixed(2)} GB`);

/**
 * aui-173 · A file attached to a message or a ticket. A folded-corner tile says the kind, the row shows size
 * and detail, and the download button turns into a progress ring you can cancel, then a check.
 */
export function AttachmentFile({ name, size, kind, detail, onDownload, onOpen, className }: AttachmentFileProps) {
  const k = kind ?? guess(name);
  const ctrl = useRef<AbortController | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [progress, setProgress] = useState(0);

  useEffect(() => () => ctrl.current?.abort(), []);

  const start = async () => {
    if (!onDownload) return;
    const c = new AbortController();
    ctrl.current = c;
    setProgress(0);
    setState("loading");
    try {
      await onDownload((p) => setProgress(Math.min(1, Math.max(0, p))), c.signal);
      if (!c.signal.aborted) setState("done");
    } catch {
      if (!c.signal.aborted) setState("error");
    }
  };

  const cancel = () => {
    ctrl.current?.abort();
    setState("idle");
  };

  const line = state === "loading" ? `${bytes(Math.round(size * progress))} of ${bytes(size)}` : state === "error" ? "Download failed" : state === "done" ? `${bytes(size)} · Downloaded` : [bytes(size), detail].filter(Boolean).join(" · ");

  return (
    <div
      className={cx(
        "aui173 flex min-h-[60px] w-full min-w-0 items-center gap-3 rounded-[12px] bg-paper py-2.5 pl-2.5 pr-2 transition-[box-shadow,background-color] duration-150",
        state === "error"
          ? "shadow-[inset_0_0_0_1.5px_var(--color-ink),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
          : "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-paper-2)_40%,var(--color-paper))]",
        className,
      )}
    >
      <style href="asta-aui173" precedence="asta">{CSS}</style>
      {/* A page with a folded corner, the kind printed on it. */}
      <span aria-hidden className="relative h-11 w-9 shrink-0">
        <svg viewBox="0 0 36 44" className="absolute inset-0 h-full w-full">
          <path d="M3 1.5h21L34.5 12v28.5a2 2 0 0 1-2 2h-29.5a2 2 0 0 1-2-2v-37a2 2 0 0 1 2-2Z" className="fill-paper stroke-[color-mix(in_srgb,var(--color-ink)_16%,transparent)]" strokeWidth="1" />
          <path d="M24 1.5V10a2 2 0 0 0 2 2h8.5" className="fill-paper-2 stroke-[color-mix(in_srgb,var(--color-ink)_16%,transparent)]" strokeWidth="1" strokeLinejoin="round" />
        </svg>
        <span className={cx("absolute bottom-1.5 left-[3px] right-[5px] rounded-[3px] text-center text-[8px] font-semibold leading-[13px] tracking-[0.04em]", k === "pdf" ? "bg-ink text-paper" : k === "sheet" || k === "image" ? "bg-brand text-on-brand" : "bg-paper-2 text-ink-2")}>{LABEL[k]}</span>
      </span>

      <span className="min-w-0 flex-1">
        {onOpen ? (
          <button type="button" onClick={onOpen} className="block max-w-full truncate rounded-[4px] text-left text-[13.5px] font-medium tracking-[-0.005em] text-ink outline-none hover:underline hover:underline-offset-2 focus-visible:ring-2 focus-visible:ring-brand/50">
            {name}
          </button>
        ) : (
          <span className="block truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{name}</span>
        )}
        <span className={cx("mt-0.5 block truncate text-[12px] tabular-nums", state === "error" ? "font-medium text-ink" : "text-mute")} aria-live="polite">
          {state === "error" && "! "}
          {line}
        </span>
      </span>

      {onDownload && (
        <span className="flex shrink-0 items-center gap-1">
          {state === "error" && (
            <Button variant="outline" size="xs" onClick={start}>
              Try again
            </Button>
          )}
          <button
            type="button"
            onClick={state === "loading" ? cancel : state === "done" ? undefined : start}
            aria-disabled={state === "done" || undefined}
            aria-label={state === "loading" ? `Cancel download of ${name}` : state === "done" ? `${name} downloaded` : `Download ${name}`}
            className={cx(
              "relative grid h-9 w-9 place-items-center rounded-full outline-none transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
              state === "done" ? "cursor-default bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "text-mute hover:bg-paper-2 hover:text-ink active:scale-[0.94]",
              state === "error" && "hidden",
            )}
          >
            {state === "loading" ? (
              <>
                <svg viewBox="0 0 36 36" className="absolute inset-0.5 -rotate-90" aria-hidden>
                  <circle cx="18" cy="18" r="15" fill="none" strokeWidth="2.5" className="stroke-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]" />
                  <circle cx="18" cy="18" r="15" fill="none" strokeWidth="2.5" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - progress * 100} className="stroke-brand transition-[stroke-dashoffset] duration-300 ease-[cubic-bezier(.16,1,.3,1)]" />
                </svg>
                <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden>
                  <rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor" />
                </svg>
              </>
            ) : state === "done" ? (
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ animation: "aui173-done .35s cubic-bezier(.16,1,.3,1) both" }}>
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 3.5V15" />
                <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
                <path d="M5 20.5h14" />
              </svg>
            )}
          </button>
        </span>
      )}
    </div>
  );
}

export default AttachmentFile;
