"use client";

import { useEffect, useId, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui153-chip { from { opacity: 0; transform: translateY(4px) scale(.96) } }
@keyframes aui153-drop { from { opacity: 0; transform: scale(.98) } }
@media (prefers-reduced-motion: reduce) { .aui153 * { animation: none !important; transition-duration: 0s !important } }`;

export interface ComposerFile {
  id: string;
  file: File;
  progress: number;
  status: "uploading" | "done" | "error";
  /** Why it failed, in plain words. */
  reason?: string;
}

export interface AttachComposerProps {
  /** Upload one file and report progress (0–1). Throw to fail it. The signal aborts when it's removed. */
  onUpload?: (file: File, setProgress: (p: number) => void, signal: AbortSignal) => Promise<void>;
  /** Called with the message and the uploaded files. */
  onSend?: (text: string, files: File[]) => Promise<void> | void;
  /** Same format as the input's `accept`. */
  accept?: string;
  /** Largest file in bytes. Default 10 MB. */
  maxSize?: number;
  maxFiles?: number;
  placeholder?: string;
  /** Visible label for the message box. */
  label?: string;
  disabled?: boolean;
  className?: string;
}

const size = (n: number) => (n < 1024 ** 2 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`);
const ext = (name: string) => (name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "FILE");
let seq = 0;

/**
 * aui-153 · Attachments inside a message box. Drop, paste or pick files and they sit above the text as chips,
 * each with its own progress ring. Send waits until every file is up.
 */
export function AttachComposer({ onUpload, onSend, accept, maxSize = 10 * 1024 * 1024, maxFiles = 6, placeholder = "Write a reply…", label = "Message", disabled, className }: AttachComposerProps) {
  const uid = useId();
  const picker = useRef<HTMLInputElement>(null);
  const aborts = useRef(new Map<string, AbortController>());
  const [items, setItems] = useState<ComposerFile[]>([]);
  const [text, setText] = useState("");
  const [over, setOver] = useState(false);
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const map = aborts.current;
    return () => map.forEach((a) => a.abort());
  }, []);

  const patch = (id: string, p: Partial<ComposerFile>) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...p } : it)));

  const run = async (it: ComposerFile) => {
    const ctrl = new AbortController();
    aborts.current.set(it.id, ctrl);
    try {
      await onUpload?.(it.file, (p) => patch(it.id, { progress: Math.min(1, Math.max(0, p)) }), ctrl.signal);
      if (!ctrl.signal.aborted) patch(it.id, { status: "done", progress: 1 });
    } catch {
      if (!ctrl.signal.aborted) patch(it.id, { status: "error", reason: "Upload failed" });
    } finally {
      aborts.current.delete(it.id);
    }
  };

  const add = (files: File[]) => {
    if (disabled || !files.length) return;
    const room = maxFiles - items.length;
    const fresh: ComposerFile[] = [];
    let skipped = "";
    for (const file of files) {
      if (fresh.length >= room) {
        skipped = `Only ${maxFiles} files per message.`;
        break;
      }
      if (file.size > maxSize) {
        skipped = `${file.name} is ${size(file.size)}. The limit is ${size(maxSize)}.`;
        continue;
      }
      fresh.push({ id: `f${++seq}`, file, progress: 0, status: onUpload ? "uploading" : "done" });
    }
    setNotice(skipped);
    if (!fresh.length) return;
    setItems((list) => [...list, ...fresh]);
    if (onUpload) fresh.forEach(run);
  };

  const remove = (id: string) => {
    aborts.current.get(id)?.abort();
    setItems((list) => list.filter((it) => it.id !== id));
    setNotice("");
  };

  const retry = (it: ComposerFile) => {
    const next = { ...it, status: "uploading" as const, progress: 0, reason: undefined };
    patch(it.id, next);
    run(next);
  };

  const busy = items.some((it) => it.status === "uploading");
  const failed = items.some((it) => it.status === "error");
  const canSend = !disabled && !sending && !busy && !failed && (text.trim().length > 0 || items.length > 0);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    setSending(true);
    try {
      await onSend?.(text.trim(), items.map((it) => it.file));
      setText("");
      setItems([]);
      setNotice("");
    } catch {
      setNotice("Couldn't send. Your message is still here.");
    } finally {
      setSending(false);
    }
  };

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    add(Array.from(e.dataTransfer.files));
  };

  const paste = (e: ClipboardEvent) => {
    const files = Array.from(e.clipboardData.files);
    if (files.length) {
      e.preventDefault();
      add(files);
    }
  };

  return (
    <form
      onSubmit={submit}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled && e.dataTransfer.types.includes("Files")) setOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false);
      }}
      onDrop={drop}
      className={cx(
        "aui153 relative w-full rounded-[12px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_6px_20px_-12px_rgb(0_0_0/0.25)] has-[textarea:focus-visible]:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_6px_20px_-12px_rgb(0_0_0/0.25)]",
        disabled && "opacity-50",
        className,
      )}
    >
      <style href="asta-aui153" precedence="asta">{CSS}</style>

      {items.length > 0 && (
        <ul aria-label="Attachments" className="flex flex-wrap gap-1.5 px-2.5 pt-2.5">
          {items.map((it) => {
            const err = it.status === "error";
            const up = it.status === "uploading";
            return (
              <li
                key={it.id}
                className={cx("flex h-11 max-w-full items-center gap-2 rounded-[9px] py-1 pl-1 pr-1.5 sm:max-w-[240px]", err ? "bg-paper shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "bg-paper-2")}
                style={{ animation: "aui153-chip .3s cubic-bezier(.16,1,.3,1) both" }}
              >
                <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-[7px] bg-paper text-[9.5px] font-semibold tracking-[0.02em] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
                  {up ? (
                    <svg viewBox="0 0 36 36" className="h-7 w-7 -rotate-90" aria-hidden>
                      <circle cx="18" cy="18" r="14" fill="none" strokeWidth="3" className="stroke-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]" />
                      <circle cx="18" cy="18" r="14" fill="none" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - it.progress * 100} className="stroke-brand transition-[stroke-dashoffset] duration-300 ease-[cubic-bezier(.16,1,.3,1)]" />
                    </svg>
                  ) : (
                    <span aria-hidden>{err ? "!" : ext(it.file.name)}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-medium text-ink">{it.file.name}</span>
                  <span className="block truncate text-[11.5px] text-mute">
                    {up ? `Uploading ${Math.round(it.progress * 100)}%` : err ? it.reason : size(it.file.size)}
                  </span>
                </span>
                {err && (
                  <button type="button" onClick={() => retry(it)} className="h-7 shrink-0 rounded-[6px] px-2 text-[12px] font-medium text-brand outline-none hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50">
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(it.id)}
                  aria-label={up ? `Cancel ${it.file.name}` : `Remove ${it.file.name}`}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-[6px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)] hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
                    <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <label htmlFor={`${uid}-m`} className="sr-only">
        {label}
      </label>
      <textarea
        id={`${uid}-m`}
        name="message"
        rows={2}
        value={text}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onPaste={paste}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
        }}
        placeholder={placeholder}
        className="block w-full resize-none bg-transparent px-3.5 pt-3 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-mute sm:text-[14px]"
      />

      <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            disabled={disabled || items.length >= maxFiles}
            onClick={() => picker.current?.click()}
            aria-label="Attach files"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-40"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m13 7.5-5.3 5.3a3.2 3.2 0 0 1-4.5-4.5l5.6-5.6a2.1 2.1 0 0 1 3 3L6.3 11.2a1.1 1.1 0 0 1-1.5-1.5l5-5" />
            </svg>
          </button>
          <span className="truncate text-[12px] text-mute" aria-live="polite">
            {notice ? <span className="font-medium text-ink">! {notice}</span> : failed ? "Retry or remove the failed file to send." : busy ? "Uploading…" : items.length ? `${items.length} of ${maxFiles} files` : "Drop or paste files"}
          </span>
        </div>
        <button
          type="submit"
          disabled={!canSend}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[7px] bg-ink px-3 text-[13px] font-medium text-paper outline-none transition-[opacity,transform] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[.97] disabled:opacity-35"
        >
          {sending ? "Sending…" : "Send reply"}
          <kbd className="hidden font-sans text-[11px] text-[color-mix(in_srgb,var(--color-paper)_65%,transparent)] sm:inline">⌘↵</kbd>
        </button>
      </div>

      <input
        ref={picker}
        type="file"
        multiple
        accept={accept}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={(e) => {
          add(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />

      {over && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 grid place-items-center rounded-[12px] bg-[color-mix(in_srgb,var(--color-paper)_88%,transparent)] shadow-[inset_0_0_0_2px_var(--color-brand)]"
          style={{ animation: "aui153-drop .2s cubic-bezier(.16,1,.3,1) both" }}
        >
          <span className="text-[13.5px] font-medium text-brand">Drop to attach</span>
        </div>
      )}
    </form>
  );
}

export default AttachComposer;
