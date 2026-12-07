"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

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
  "block rounded-[8px] bg-transparent px-2 -mx-2 text-ink outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-mute hover:bg-paper-2/70 focus:bg-paper focus:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]";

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
    <header className={cx("aui124 w-full rounded-[14px] bg-paper px-5 py-5 sm:px-7 sm:py-6 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-inline-edit-aui-124" precedence="asta">
        {CSS}
      </style>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="flex min-w-0 items-center gap-1.5 text-[12px] text-mute">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 2.5h5L12.5 6v7.5H4z" />
            <path d="M9 2.5V6h3.5" />
          </svg>
          <span className="truncate">{eyebrow}</span>
        </p>
        <div className="flex min-h-7 items-center gap-1.5 text-[12px]" role="status" aria-live="polite">
          <span key={status} className={cx("inline-flex h-6 items-center gap-1.5 rounded-[6px] bg-paper-2 px-2 text-[11.5px] font-medium shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]", status === "error" ? "text-ink" : "text-ink-2")} style={{ animation: `aui124-in .25s ${EASE} both` }}>
            {status === "saving" ? (
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" fill="none" aria-hidden>
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
                <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : status === "pending" ? (
              <span className="h-1.5 w-1.5 rounded-full bg-ink shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]" aria-hidden />
            ) : status === "error" ? (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7.5v5" />
                <path d="M12 16.25h.01" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m4 12 5.5 5.5L20 7" />
              </svg>
            )}
            {label[status]}
          </span>
          {status === "error" && (
            <Button variant="outline" size="xs" onClick={() => persist({ title: draft.title.trim() || saved.current.title, description: draft.description.trim() })}>
              Retry save
            </Button>
          )}
          {status === "saved" && previous && (
            <Button variant="ghost" size="xs" onClick={undo}>
              Undo
            </Button>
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
        className={cx(FIELD, "mt-3 h-12 w-[calc(100%+16px)] text-[26px] font-medium tracking-[-0.03em] sm:text-[30px]")}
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
        className={cx(FIELD, "mt-1 min-h-[52px] w-[calc(100%+16px)] resize-none text-pretty py-1.5 text-[16px] leading-relaxed text-ink-2 [field-sizing:content] sm:text-[14px]")}
      />
      <div className="mt-3 flex min-h-5 justify-between gap-3 text-[12px] text-mute">
        <span aria-live="polite">{note || "Changes save as you type. Esc puts a field back."}</span>
        <span className="tabular-nums">
          {draft.description.length}/{descriptionMaxLength}
        </span>
      </div>
    </header>
  );
}

export default InlineTitleEditor;
