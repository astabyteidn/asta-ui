"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface DocHeader {
  title: string;
  description: string;
}

export interface InlineTitleEditorProps {
  defaultValue?: DocHeader;
  /** Persist both fields. Runs after typing pauses. Reject to show a retry. */
  onSave?: (value: DocHeader) => Promise<void> | void;
  /** Pause in ms before an autosave. */
  delay?: number;
  /** A line above the title, e.g. the project path. */
  eyebrow?: string;
  titleMaxLength?: number;
  descriptionMaxLength?: number;
  className?: string;
}

type Status = "idle" | "pending" | "saving" | "saved" | "error";

const CSS = `
@keyframes aui124-in { from { opacity: 0; transform: translateY(2px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui124 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";
const FIELD =
  "block rounded-[8px] bg-transparent px-2 -mx-2 text-ink outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-mute hover:bg-paper-2 focus:bg-paper focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]";

/**
 * aui-124 · A page title and description that save themselves. Type, pause, and it saves, with the state in words
 * next to it. Esc puts a field back, an empty title keeps the old one, a failed save offers a retry and the last
 * save can be undone.
 */
export function InlineTitleEditor({
  defaultValue = { title: "Q1 launch plan", description: "Everything we ship for the Astabyte Studio relaunch, owners and dates." },
  onSave,
  delay = 900,
  eyebrow = "Marketing / Plans",
  titleMaxLength = 80,
  descriptionMaxLength = 280,
  className,
}: InlineTitleEditorProps) {
  const uid = useId();
  const [draft, setDraft] = useState(defaultValue);
  const [status, setStatus] = useState<Status>("idle");
  const [note, setNote] = useState("");
  // The last value the server has, and the one before it for undo.
  const saved = useRef(defaultValue);
  const [previous, setPrevious] = useState<DocHeader | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seq = useRef(0);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const persist = async (next: DocHeader, undo = false) => {
    if (timer.current) clearTimeout(timer.current);
    const before = saved.current;
    if (next.title === before.title && next.description === before.description) {
      setStatus((s) => (s === "pending" ? "idle" : s));
      return;
    }
    const n = ++seq.current;
    setStatus("saving");
    try {
      await onSave?.(next);
      if (n !== seq.current) return;
      saved.current = next;
      setPrevious(undo ? null : before);
      setStatus("saved");
      setNote(undo ? "Change undone." : "");
    } catch {
      if (n === seq.current) setStatus("error");
    }
  };

  const change = (patch: Partial<DocHeader>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    setNote("");
    setStatus("pending");
    if (timer.current) clearTimeout(timer.current);
    // An empty title isn't saved while typing. Blur decides what happens to it.
    if (!next.title.trim()) return;
    timer.current = setTimeout(() => persist({ title: next.title.trim(), description: next.description.trim() }), delay);
  };

  const blur = () => {
    if (!draft.title.trim()) {
      if (timer.current) clearTimeout(timer.current);
      const keep = { ...draft, title: saved.current.title };
      setDraft(keep);
      setNote("A page needs a title, so the old one is back.");
      persist({ title: keep.title, description: keep.description.trim() });
      return;
    }
    if (status === "pending") persist({ title: draft.title.trim(), description: draft.description.trim() });
  };

  const keys = (field: keyof DocHeader, e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (timer.current) clearTimeout(timer.current);
      const back = { ...draft, [field]: saved.current[field] };
      setDraft(back);
      setStatus("idle");
      setNote(field === "title" ? "Title put back." : "Description put back.");
      (e.target as HTMLElement).blur();
    }
    if (e.key === "Enter" && field === "title") {
      e.preventDefault();
      (e.target as HTMLElement).blur();
    }
  };

  const undo = () => {
    if (!previous) return;
    setDraft(previous);
    persist(previous, true);
  };

  const label: Record<Status, string> = {
    idle: "All changes saved",
    pending: "Unsaved changes",
    saving: "Saving…",
    saved: "Saved",
    error: "Couldn't save",
  };

  return (
    <header className={cx("aui124 w-full rounded-[14px] bg-paper px-5 py-5 sm:px-7 sm:py-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]", className)}>
      <style href="asta-inline-edit-aui-124" precedence="asta">
        {CSS}
      </style>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-[12.5px] text-mute">{eyebrow}</p>
        <div className="flex min-h-7 items-center gap-2 text-[12.5px]" role="status" aria-live="polite">
          <span key={status} className={cx("inline-flex items-center gap-1.5", status === "error" ? "font-medium text-ink" : "text-mute")} style={{ animation: `aui124-in .25s ${EASE} both` }}>
            {status === "saving" ? (
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" fill="none" aria-hidden>
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
                <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : status === "pending" ? (
              <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden />
            ) : status === "error" ? (
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                <circle cx="8" cy="8" r="6" />
                <path d="M8 5v3.5M8 11h.01" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
            )}
            {label[status]}
          </span>
          {status === "error" && (
            <button
              type="button"
              onClick={() => persist({ title: draft.title.trim() || saved.current.title, description: draft.description.trim() })}
              className="h-7 rounded-[6px] px-2 font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Retry
            </button>
          )}
          {status === "saved" && previous && (
            <button type="button" onClick={undo} className="h-7 rounded-[6px] px-2 font-medium text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
              Undo
            </button>
          )}
        </div>
      </div>

      <label htmlFor={`${uid}-t`} className="sr-only">
        Page title
      </label>
      <input
        id={`${uid}-t`}
        name="title"
        autoComplete="off"
        value={draft.title}
        maxLength={titleMaxLength}
        onChange={(e) => change({ title: e.target.value })}
        onBlur={blur}
        onKeyDown={(e) => keys("title", e)}
        placeholder="Untitled page"
        className={cx(FIELD, "mt-2 h-12 w-[calc(100%+16px)] text-[26px] font-normal tracking-[-0.025em] sm:text-[30px]")}
      />
      <label htmlFor={`${uid}-d`} className="sr-only">
        Description
      </label>
      <textarea
        id={`${uid}-d`}
        name="description"
        rows={2}
        value={draft.description}
        maxLength={descriptionMaxLength}
        onChange={(e) => change({ description: e.target.value })}
        onBlur={blur}
        onKeyDown={(e) => keys("description", e)}
        placeholder="Add a short description"
        className={cx(FIELD, "mt-1 min-h-[52px] w-[calc(100%+16px)] resize-none py-1.5 text-[16px] leading-relaxed text-ink-2 [field-sizing:content] sm:text-[14.5px]")}
      />
      <div className="mt-1.5 flex min-h-5 justify-between gap-3 text-[12px] text-mute">
        <span aria-live="polite">{note || "Changes save as you type. Esc puts a field back."}</span>
        <span className="tabular-nums">
          {draft.description.length}/{descriptionMaxLength}
        </span>
      </div>
    </header>
  );
}

export default InlineTitleEditor;
