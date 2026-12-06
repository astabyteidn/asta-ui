"use client";

import { Button } from "@/components/kit/button";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui138-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@keyframes aui138-bar { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui138 * { animation: none !important } }
`;

export interface FileTab {
  id: string;
  /** File name, e.g. "billing.ts". */
  title: string;
  /** A 14px icon before the name. */
  icon?: ReactNode;
  /** Has unsaved changes: shows a dot and asks before closing. */
  dirty?: boolean;
}

export interface FileTabsProps {
  tabs: FileTab[];
  activeId?: string;
  onSelect: (id: string) => void;
  /** Called once the tab may close (after the discard prompt for unsaved files). */
  onClose: (id: string) => void;
  /** Shows a + button at the end of the strip. */
  onAdd?: () => void;
  /** The editor for the active tab. */
  renderPanel?: (tab: FileTab) => ReactNode;
  /** Shown when every tab is closed. */
  empty?: ReactNode;
  /** Accessible name of the strip. Default "Open files". */
  label?: string;
  className?: string;
}

/**
 * aui-138 · Editor tabs for open files. Unsaved files show a dot and the word "unsaved" for screen readers, and
 * closing one asks first. Close with the × on hover, a middle click, or Delete on a focused tab. ← → move,
 * Home and End jump, and the active tab scrolls into view when the strip overflows.
 */
export function FileTabs({ tabs, activeId, onSelect, onClose, onAdd, renderPanel, empty, label = "Open files", className }: FileTabsProps) {
  const uid = useId();
  const [asking, setAsking] = useState<string | null>(null);
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const keepRef = useRef<HTMLSpanElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];
  const askingTab = tabs.find((t) => t.id === asking);

  const activeKey = active?.id;
  useEffect(() => {
    // Scroll the strip only, never the page.
    const el = activeKey ? refs.current.get(activeKey)?.parentElement : null;
    const strip = stripRef.current;
    if (!el || !strip) return;
    if (el.offsetLeft < strip.scrollLeft) strip.scrollLeft = el.offsetLeft;
    else if (el.offsetLeft + el.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = el.offsetLeft + el.offsetWidth - strip.clientWidth;
  }, [activeKey]);
  useEffect(() => {
    if (askingTab) keepRef.current?.querySelector("button")?.focus();
  }, [askingTab]);

  const close = (t: FileTab) => {
    if (t.dirty) return setAsking(t.id);
    const i = tabs.findIndex((x) => x.id === t.id);
    const next = tabs[i + 1] ?? tabs[i - 1];
    if (t.id === active?.id && next) {
      onSelect(next.id);
      refs.current.get(next.id)?.focus();
    }
    onClose(t.id);
  };

  const discard = () => {
    const t = askingTab;
    setAsking(null);
    if (!t) return;
    const i = tabs.findIndex((x) => x.id === t.id);
    const next = tabs[i + 1] ?? tabs[i - 1];
    if (next) {
      onSelect(next.id);
      setTimeout(() => refs.current.get(next.id)?.focus(), 0);
    }
    onClose(t.id);
  };

  const keep = () => {
    const id = asking;
    setAsking(null);
    if (id) refs.current.get(id)?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!active) return;
    const i = tabs.findIndex((t) => t.id === active.id);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    else if (e.key === "Delete") {
      e.preventDefault();
      return close(active);
    }
    if (n < 0) return;
    e.preventDefault();
    onSelect(tabs[n].id);
    refs.current.get(tabs[n].id)?.focus();
  };

  return (
    <div className={cx("aui138 flex w-full flex-col", className)}>
      <style href="asta-aui138" precedence="asta">{CSS}</style>
      <div className="flex items-stretch border-b border-line bg-paper-2 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_4%,transparent)]">
        <div ref={stripRef} role="tablist" aria-label={label} onKeyDown={onKey} className="relative flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
          {tabs.map((t) => {
            const on = t.id === active?.id;
            return (
              <div
                key={t.id}
                role="presentation"
                onAuxClick={(e) => {
                  if (e.button === 1) {
                    e.preventDefault();
                    close(t);
                  }
                }}
                className={cx(
                  "group/ft relative flex h-10 shrink-0 items-center border-r border-line animate-[aui138-in_.3s_cubic-bezier(.16,1,.3,1)_both]",
                  on ? "bg-paper" : "hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,transparent)]",
                )}
              >
                {on && <span aria-hidden className="absolute inset-x-2 top-0 h-[2px] rounded-b-full bg-brand animate-[aui138-bar_.3s_cubic-bezier(.16,1,.3,1)_both]" />}
                {on && <span aria-hidden className="absolute inset-x-0 -bottom-px h-px bg-paper" />}
                <button
                  ref={(el) => {
                    if (el) refs.current.set(t.id, el);
                    else refs.current.delete(t.id);
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-t-${t.id}`}
                  aria-selected={on}
                  aria-controls={`${uid}-panel`}
                  aria-keyshortcuts="Delete"
                  tabIndex={on ? 0 : -1}
                  onClick={() => onSelect(t.id)}
                  className={cx(
                    "flex h-full items-center gap-2 pl-3.5 pr-8 font-mono text-[12.5px] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 [&_svg]:size-3.5",
                    on ? "text-ink" : "text-mute hover:text-ink-2",
                  )}
                >
                  {t.icon && <span className={cx("flex shrink-0", on ? "text-brand" : "text-mute")}>{t.icon}</span>}
                  <span className={cx(t.dirty && "italic")}>{t.title}</span>
                  {t.dirty && <span className="sr-only">, unsaved</span>}
                </button>
                {/* The dot and the × share one spot: the dot gives way to the × on hover. */}
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Close ${t.title}`}
                  onClick={() => close(t)}
                  className="absolute right-1.5 flex size-5 items-center justify-center rounded-[5px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] hover:text-ink"
                >
                  {t.dirty && <span aria-hidden className="size-[7px] rounded-full bg-ink-2 transition-opacity duration-150 group-hover/ft:opacity-0" />}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    aria-hidden
                    className={cx("absolute size-3 transition-opacity duration-150", t.dirty ? "opacity-0 group-hover/ft:opacity-100" : on ? "opacity-100" : "opacity-0 group-hover/ft:opacity-100")}
                  >
                    <path d="m5 5 14 14" />
                    <path d="M19 5 5 19" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            aria-label="New file"
            className="flex w-10 shrink-0 items-center justify-center border-l border-line text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper hover:text-ink focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="size-3.5">
              <path d="M12 4v16" />
              <path d="M4 12h16" />
            </svg>
          </button>
        )}
      </div>

      {askingTab && (
        <div
          role="alertdialog"
          aria-labelledby={`${uid}-ask`}
          onKeyDown={(e) => e.key === "Escape" && keep()}
          className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper-2 px-3 py-2.5 animate-[aui138-bar_.3s_cubic-bezier(.16,1,.3,1)_both]"
        >
          <p id={`${uid}-ask`} className="flex items-center gap-2 text-[13px] text-ink">
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
            <span>
            Discard unsaved changes to <span className="font-mono text-[12.5px]">{askingTab.title}</span>?
            </span>
          </p>
          <div className="flex gap-1.5">
            <span ref={keepRef} className="contents">
              <Button variant="ghost" size="sm" onClick={keep}>
                Keep editing
              </Button>
            </span>
            <Button variant="solid" size="sm" onClick={discard}>
              Discard changes
            </Button>
          </div>
        </div>
      )}

      {active ? (
        <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-t-${active.id}`} className="min-h-0 flex-1 bg-paper">
          {renderPanel?.(active)}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 bg-paper p-8 text-center">{empty ?? <p className="text-[13.5px] text-mute">No files open.</p>}</div>
      )}
    </div>
  );
}

export default FileTabs;
