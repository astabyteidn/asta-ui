"use client";

import { useEffect, useId, useRef, useState, type DragEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui093-img { from { opacity: 0; transform: scale(1.06) } }
@keyframes aui093-msg { from { opacity: 0; transform: translateY(-3px) } }
@media (prefers-reduced-motion: reduce) { .aui093 * { animation: none !important; transition-duration: 0s !important } }`;

export interface AvatarUploaderProps {
  /** Used for the initials and the labels. */
  name: string;
  /** The current photo. */
  src?: string;
  /** Largest file in bytes. Default 2 MB. */
  maxSize?: number;
  /** Same format as the input's `accept`. */
  accept?: string;
  /** Upload the file and report progress (0–1). Return the new URL, or nothing to keep the local preview. Throw to fail. */
  onUpload?: (file: File, setProgress: (p: number) => void) => Promise<string | void>;
  onRemove?: () => void;
  /** Shape of the photo: a person or a workspace. */
  shape?: "circle" | "square";
  disabled?: boolean;
  className?: string;
}

const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(n % (1024 * 1024) ? 1 : 0)} MB`;

const accepts = (file: File, accept: string) =>
  accept
    .split(",")
    .map((a) => a.trim())
    .some((a) => (a.endsWith("/*") ? file.type.startsWith(a.slice(0, -1)) : a.startsWith(".") ? file.name.toLowerCase().endsWith(a) : file.type === a));

const R = 46;
const C = 2 * Math.PI * R;

/**
 * aui-093 · A profile photo you can replace. Drop an image on it or pick one, see it at once while a ring
 * fills with the upload, and get a plain reason when a file is too big or the wrong kind.
 */
export function AvatarUploader({ name, src, maxSize = 2 * 1024 * 1024, accept = "image/png,image/jpeg,image/webp", onUpload, onRemove, shape = "circle", disabled, className }: AvatarUploaderProps) {
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState(src);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const [note, setNote] = useState("");
  const local = useRef<string | null>(null);

  useEffect(() => () => {
    if (local.current) URL.revokeObjectURL(local.current);
  }, []);

  const swapLocal = (url: string | null) => {
    if (local.current) URL.revokeObjectURL(local.current);
    local.current = url;
  };

  const take = async (file?: File) => {
    if (!file || disabled) return;
    setNote("");
    if (!accepts(file, accept)) return setError(`That's a ${file.name.split(".").pop()?.toUpperCase() ?? "file"}. Use a PNG, JPG or WebP image.`);
    if (file.size > maxSize) return setError(`That image is ${mb(file.size)}. Pick one under ${mb(maxSize)}.`);
    setError("");
    const before = photo;
    const url = URL.createObjectURL(file);
    swapLocal(url);
    setPhoto(url);
    setProgress(0);
    try {
      const remote = await onUpload?.(file, (p) => setProgress(Math.max(0, Math.min(1, p))));
      if (remote) {
        setPhoto(remote);
        swapLocal(null);
      }
      setNote("Photo updated");
    } catch {
      swapLocal(null);
      setPhoto(before);
      setError("The upload didn't finish. Check your connection and try again.");
    } finally {
      setProgress(null);
    }
  };

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    take(e.dataTransfer.files[0]);
  };

  const busy = progress !== null;
  const round = shape === "circle" ? "rounded-full" : "rounded-[26%]";

  return (
    <div className={cx("aui093 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left", className)}>
      <style href="asta-aui093" precedence="asta">{CSS}</style>
      <button
        type="button"
        disabled={disabled || busy}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !busy) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        aria-label={photo ? `Change photo for ${name}` : `Add a photo for ${name}`}
        aria-describedby={`${uid}-hint`}
        className={cx("group/up relative h-24 w-24 shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-default", round)}
      >
        <span className={cx("absolute inset-[6px] overflow-hidden bg-paper-2 shadow-[0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_6px_16px_-8px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]", round)}>
          {photo ? (
            <img key={photo} src={photo} alt="" width={84} height={84} loading="lazy" className="h-full w-full object-cover" style={{ animation: "aui093-img .45s cubic-bezier(.16,1,.3,1) both" }} />
          ) : (
            <span aria-hidden className="grid h-full w-full place-items-center bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.12),transparent)] text-[26px] font-medium tracking-[-0.03em] text-paper">
              {initials(name)}
            </span>
          )}
          {/* Hover and drag cue, drawn over the photo. */}
          <span
            aria-hidden
            className={cx(
              "absolute inset-0 grid place-items-center bg-[color-mix(in_srgb,var(--color-ink)_55%,transparent)] text-paper transition-opacity duration-200",
              over ? "opacity-100" : "opacity-0 group-hover/up:opacity-100 group-focus-visible/up:opacity-100",
              (busy || disabled) && "!opacity-0",
            )}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3V18H4z" />
              <circle cx="12" cy="13" r="3.2" />
            </svg>
          </span>
        </span>
        {/* The ring: a hairline at rest, brand while dragging, and it fills as the upload goes. */}
        <svg viewBox="0 0 100 100" className={cx("pointer-events-none absolute inset-0 h-full w-full -rotate-90", shape === "square" && "hidden")} aria-hidden>
          <circle cx="50" cy="50" r={R} fill="none" strokeWidth="2.5" className={cx("transition-[stroke] duration-200", over ? "stroke-brand" : "stroke-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]")} strokeDasharray={over ? "6 5" : undefined} />
          {busy && (
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              className="stroke-brand transition-[stroke-dashoffset] duration-300 ease-[cubic-bezier(.16,1,.3,1)]"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - (progress ?? 0))}
            />
          )}
        </svg>
        {shape === "square" && <span aria-hidden className={cx("absolute inset-0 rounded-[26%] transition-[box-shadow] duration-200", over ? "shadow-[inset_0_0_0_2px_var(--color-brand)]" : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]")} />}
        {busy && (
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-ink px-2 py-0.5 text-[11px] font-medium tabular-nums text-paper shadow-[0_0_0_2px_var(--color-paper)]">
            {Math.round((progress ?? 0) * 100)}%
          </span>
        )}
      </button>

      <div className="min-w-0">
        <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">{shape === "circle" ? "Profile photo" : "Workspace logo"}</p>
        <p id={`${uid}-hint`} className="mt-0.5 text-pretty text-[13px] leading-relaxed text-mute">
          PNG, JPG or WebP, up to {mb(maxSize)}. Drop it on the photo or pick a file.
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <Button size="sm" variant="outline" disabled={disabled || busy} onClick={() => input.current?.click()}>
            {photo ? "Replace photo" : "Upload photo"}
          </Button>
          {photo && (
            <Button
              size="sm"
              variant="ghost"
              disabled={disabled || busy}
              onClick={() => {
                swapLocal(null);
                setPhoto(undefined);
                setError("");
                setNote("Photo removed");
                onRemove?.();
              }}
            >
              Remove photo
            </Button>
          )}
        </div>
        <p className="mt-2 min-h-[18px] text-[12.5px]" aria-live="polite">
          {error ? (
            <span className="font-medium text-ink" style={{ animation: "aui093-msg .3s cubic-bezier(.16,1,.3,1) both" }}>
              ! {error}
            </span>
          ) : busy ? (
            <span className="text-mute">Uploading…</span>
          ) : note ? (
            <span className="text-ink-2">✓ {note}</span>
          ) : null}
        </p>
        <input
          ref={input}
          type="file"
          name="avatar"
          accept={accept}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            take(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}

export default AvatarUploader;
