"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-path-in { from { opacity: 0; transform: translateY(3px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-path * { animation: none !important } }
`;

export interface EditablePathProps {
  /** The current path, slash separated, e.g. "/projects/asta-ui/components". */
  path?: string;
  /** Called with a cleaned path ("/a/b") when a crumb is clicked or a typed path is accepted. */
  onNavigate?: (path: string) => void;
  /** Return false for paths that don't exist, so the field can say so. Defaults to allowing everything. */
  exists?: (path: string) => boolean;
  /** Name shown for "/". */
  rootLabel?: string;
  className?: string;
}

const clean = (p: string) => "/" + p.split("/").map((s) => s.trim()).filter(Boolean).join("/");

/**
 * aui-110 · A file path you can read as crumbs or type into. Click the empty end of the bar, press the edit
 * button or "/" to swap the crumbs for a text field holding the full path. Enter goes there, Escape puts the
 * crumbs back, and an unknown path gets a plain error. A copy button sits on the end.
 */
export function EditablePath({ path = "/projects/asta-ui/components", onNavigate, exists = () => true, rootLabel = "Files", className }: EditablePathProps) {
  const uid = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(path);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const edit = useRef<HTMLButtonElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const parts = clean(path).split("/").filter(Boolean);

  const refocus = useRef(false);
  useEffect(() => {
    if (!editing) {
      if (refocus.current) edit.current?.focus();
      refocus.current = false;
      return;
    }
    const f = field.current;
    f?.focus();
    f?.select();
  }, [editing]);
  useEffect(() => () => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
  }, []);

  const start = () => {
    setDraft(clean(path));
    setError("");
    setEditing(true);
  };
  const stop = (back = true) => {
    refocus.current = back;
    setEditing(false);
    setError("");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = clean(draft);
    if (!exists(next)) {
      setError(`There's no folder at ${next}. Check the spelling or pick a crumb.`);
      field.current?.focus();
      return;
    }
    onNavigate?.(next);
    stop();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(clean(path));
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const crumbBtn = "h-7 max-w-[160px] truncate rounded-[6px] px-1.5 text-[13.5px] tracking-[-0.005em] outline-none transition-[background-color,color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50";
  const iconBtn = "flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <div
      className={cx("asta-path w-full min-w-0", className)}
      onKeyDown={(e) => {
        if (!editing && e.key === "/") {
          e.preventDefault();
          start();
        }
      }}
    >
      <style href="asta-editable-path" precedence="asta">
        {CSS}
      </style>
      <div
        className={cx(
          "@container flex h-11 min-w-0 items-center gap-1 rounded-[10px] pl-1.5 pr-1 transition-[box-shadow,background-color] duration-150",
          editing
            ? error
              ? "bg-paper shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
              : "bg-paper shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
            : "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
        )}
      >
        <span aria-hidden className="ml-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-[7px] bg-paper text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">
          <svg strokeLinecap="round" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
            <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.4a2 2 0 0 1 1.6.8l1.2 1.6a2 2 0 0 0 1.6.8h5.2A2.5 2.5 0 0 1 21 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
          </svg>
        </span>

        {editing ? (
          <form onSubmit={submit} className="flex min-w-0 flex-1 items-center animate-[asta-path-in_.16s_cubic-bezier(.16,1,.3,1)]">
            <label htmlFor={`${uid}-f`} className="sr-only">
              Go to path
            </label>
            <input
              ref={field}
              id={`${uid}-f`}
              name="path"
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={draft}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? `${uid}-e` : `${uid}-h`}
              onChange={(e) => {
                setDraft(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  stop();
                }
              }}
              onBlur={(e) => {
                if (!e.currentTarget.form?.contains(e.relatedTarget as Node)) stop(false);
              }}
              className="h-8 min-w-0 flex-1 bg-transparent px-1.5 font-mono text-[16px] text-ink outline-none sm:text-[13px]"
            />
            <Button type="submit" size="xs" variant="solid">
              Go
            </Button>
          </form>
        ) : (
          <>
            <nav aria-label="Path" className="min-w-0 flex-[0_1_auto]">
              <ol className="flex min-w-0 items-center overflow-hidden">
                <li className="shrink-0">
                  <button type="button" onClick={() => onNavigate?.("/")} className={cx(crumbBtn, parts.length ? "text-ink-2 hover:text-ink" : "font-medium text-ink")} aria-current={parts.length ? undefined : "page"}>
                    {rootLabel}
                  </button>
                </li>
                {parts.length > 1 && (
                  // In a narrow bar the middle crumbs fold into one button that opens the full path.
                  <li className="flex shrink-0 items-center @[340px]:hidden">
                    <span aria-hidden className="px-0.5 text-[13px] text-[color-mix(in_srgb,var(--color-ink)_25%,transparent)]">
                      /
                    </span>
                    <button type="button" onClick={start} aria-label="Show the full path" className={cx(crumbBtn, "text-ink-2 hover:text-ink")}>
                      …
                    </button>
                  </li>
                )}
                {parts.map((p, i) => {
                  const last = i === parts.length - 1;
                  // Middle crumbs shrink first, and fold into "…" when the bar is narrow. The current folder keeps its name.
                  return (
                    <li key={i} className={cx("min-w-0 items-center", last ? "flex shrink" : "hidden shrink-[2] @[340px]:flex")}>
                      <span aria-hidden className="px-0.5 text-[13px] text-[color-mix(in_srgb,var(--color-ink)_25%,transparent)]">
                        /
                      </span>
                      <button
                        type="button"
                        aria-current={last ? "page" : undefined}
                        onClick={() => onNavigate?.("/" + parts.slice(0, i + 1).join("/"))}
                        className={cx(crumbBtn, "min-w-[2.5em]", last ? "font-medium text-ink" : "text-ink-2 hover:text-ink")}
                      >
                        {p}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
            {/* The empty end of the bar opens the field too, like a file manager. */}
            <button type="button" tabIndex={-1} aria-hidden onClick={start} className="h-8 min-w-2 flex-1 cursor-text" />
            <button
              ref={edit}
              type="button"
              aria-label="Type a path"
              aria-keyshortcuts="/"
              onClick={start}
              className={iconBtn}
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m10.5 2.75 2.75 2.75-7.5 7.5H3v-2.75l7.5-7.5Z" />
              </svg>
            </button>
            <button type="button" aria-label={copied ? "Path copied" : "Copy path"} onClick={copy} className={iconBtn}>
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {copied ? <path d="m3.5 8.5 3 3 6-7" /> : <path d="M5.5 5.5V3.25c0-.4.35-.75.75-.75h6.5c.4 0 .75.35.75.75v6.5c0 .4-.35.75-.75.75H10.5M3.25 5.5h6.5c.4 0 .75.35.75.75v6.5c0 .4-.35.75-.75.75h-6.5c-.4 0-.75-.35-.75-.75v-6.5c0-.4.35-.75.75-.75Z" />}
              </svg>
            </button>
          </>
        )}
      </div>
      <p id={editing && error ? `${uid}-e` : `${uid}-h`} role={error ? "alert" : undefined} className={cx("mt-2 min-h-[18px] text-[12px]", error ? "text-ink" : "text-mute")}>
        {error ? (
          <>
            <span className="font-medium">Not found. </span>
            {error}
          </>
        ) : editing ? (
          "Enter to go, Esc to cancel."
        ) : copied ? (
          "Copied to the clipboard."
        ) : (
          ""
        )}
      </p>
    </div>
  );
}

export default EditablePath;
