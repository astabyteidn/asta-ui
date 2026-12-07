"use client";

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "cubic-bezier(.16,1,.3,1)";

export interface SettingsNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  /** A short tag on the right, e.g. "New" or a count. */
  tag?: string;
  /** Extra words the search should match, e.g. "password 2fa" for Security. */
  keywords?: string;
  disabled?: boolean;
}

export interface SettingsNavGroup {
  label: string;
  items: SettingsNavItem[];
}

export interface SettingsSidebarProps {
  groups: SettingsNavGroup[];
  /** Controlled current section. */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Heading above the search. */
  title?: string;
  /** Shows a "Back" button above the title. */
  onBack?: () => void;
  backLabel?: string;
  /** Hide the search field for short lists. */
  searchable?: boolean;
  /** Pinned under the list, e.g. a sign-out or a delete link. */
  footer?: ReactNode;
  className?: string;
}

/**
 * The left column of a settings page: grouped sections with a search that matches labels and keywords, and a
 * thin blue bar that slides to the current section. On a phone it turns into one labelled select, so the
 * settings content gets the full width.
 */
export function SettingsSidebar({ groups, value, defaultValue, onChange, title = "Settings", onBack, backLabel = "Back to app", searchable = true, footer, className }: SettingsSidebarProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue ?? groups[0]?.items[0]?.id ?? "");
  const current = value ?? inner;
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  const q = query.trim().toLowerCase();
  const shown = groups.map((g) => ({ ...g, items: g.items.filter((it) => !q || `${it.label} ${it.keywords ?? ""} ${g.label}`.toLowerCase().includes(q)) })).filter((g) => g.items.length);
  const count = shown.reduce((a, g) => a + g.items.length, 0);

  const pick = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };

  // Slide the bar to the current row. It measures once per change, never per frame.
  useLayoutEffect(() => {
    const b = bar.current;
    const row = list.current?.querySelector<HTMLElement>(`[data-ss="${CSS.escape(current)}"]`);
    if (!b) return;
    if (!row) {
      b.style.opacity = "0";
      return;
    }
    const first = !placed.current;
    placed.current = true;
    b.style.transition = first || matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : `transform 380ms ${EASE}, opacity 200ms ${EASE}`;
    b.style.transform = `translateY(${row.offsetTop + 8}px)`;
    b.style.opacity = "1";
  }, [current, q]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    const rows = Array.from(list.current?.querySelectorAll<HTMLButtonElement>("button[data-ss]:not(:disabled)") ?? []);
    if (!rows.length) return;
    const i = rows.indexOf(document.activeElement as HTMLButtonElement);
    const n = e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : e.key === "ArrowDown" ? (i + 1) % rows.length : (i - 1 + rows.length) % rows.length;
    e.preventDefault();
    rows[n]?.focus();
  };

  const backBtn = onBack && (
    <button
      type="button"
      onClick={onBack}
      className="-ml-1.5 inline-flex h-8 items-center gap-1.5 rounded-md px-1.5 text-[13px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="m15 6-6 6 6 6" />
      </svg>
      {backLabel}
    </button>
  );

  return (
    <>
      {/* Phone: one select. */}
      <div className={cx("flex flex-col gap-2 sm:hidden", className)}>
        {backBtn}
        <label htmlFor={`${uid}-select`} className="text-[13px] font-medium text-ink">
          {title} section
        </label>
        <div className="relative">
          <select
            id={`${uid}-select`}
            value={current}
            onChange={(e) => pick(e.target.value)}
            className="h-11 w-full appearance-none rounded-[9px] bg-paper pl-3 pr-9 text-[16px] text-ink outline-none shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow] duration-150 focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
          >
            {groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.items.map((it) => (
                  <option key={it.id} value={it.id} disabled={it.disabled}>
                    {it.label}
                    {it.tag ? ` (${it.tag})` : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      {/* Tablet and up: the column. */}
      <nav aria-label={title} className={cx("hidden w-full flex-col gap-3 sm:flex", className)}>
        <div className="flex flex-col gap-2 px-1">
          {backBtn}
          <p className="text-balance text-[18px] font-normal tracking-[-0.025em] text-ink">{title}</p>
        </div>
        {searchable && (
          <div className="relative px-1">
            <label htmlFor={`${uid}-q`} className="sr-only">
              Search {title.toLowerCase()}
            </label>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="10.75" cy="10.75" r="6.75" />
              <path d="m15.75 15.75 4.75 4.75" />
            </svg>
            <input
              id={`${uid}-q`}
              type="search"
              autoComplete="off"
              placeholder="Search, e.g. password"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  setQuery("");
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  list.current?.querySelector<HTMLButtonElement>("button[data-ss]:not(:disabled)")?.focus();
                } else if (e.key === "Enter" && count) {
                  const first = shown[0].items.find((it) => !it.disabled);
                  if (first) pick(first.id);
                }
              }}
              className="h-9 w-full rounded-[9px] bg-[color-mix(in_srgb,var(--color-ink)_4%,transparent)] pl-8 pr-2.5 text-[13.5px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow,background-color] duration-150 placeholder:text-mute hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent)] focus-visible:bg-paper focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
        )}
        <div ref={list} onKeyDown={onKey} className="relative flex flex-col gap-4">
          <span ref={bar} aria-hidden className="absolute left-0 top-0 z-[1] h-5 w-[3px] rounded-full bg-brand opacity-0 shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]" />
          {count === 0 && (
            <p className="px-3 py-4 text-[13px] text-mute" role="status">
              No settings match “{query.trim()}”.{" "}
              <button type="button" onClick={() => setQuery("")} className="font-medium text-ink underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
                Clear search
              </button>
            </p>
          )}
          {shown.map((g, gi) => (
            <div key={g.label} role="group" aria-labelledby={`${uid}-g${gi}`}>
              <p id={`${uid}-g${gi}`} className="px-3 pb-1.5 text-[12px] text-mute">
                {g.label}
              </p>
              <ul className="flex flex-col">
                {g.items.map((it) => {
                  const on = it.id === current;
                  return (
                    <li key={it.id}>
                      <button
                        type="button"
                        data-ss={it.id}
                        aria-current={on ? "page" : undefined}
                        disabled={it.disabled}
                        onClick={() => pick(it.id)}
                        className={cx(
                          "flex h-9 w-full items-center gap-2.5 rounded-[8px] pl-3 pr-2 text-left text-[13.5px] tracking-[-0.005em] outline-none transition-[background-color,color,box-shadow] duration-150 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 disabled:cursor-not-allowed disabled:text-mute [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0",
                          on ? "bg-paper font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-ink-2 hover:bg-[color-mix(in_srgb,var(--color-ink)_5%,transparent)] hover:text-ink",
                        )}
                      >
                        {it.icon && <span className={cx("flex", on ? "text-ink" : "text-mute")}>{it.icon}</span>}
                        <span className="flex-1 truncate">{it.label}</span>
                        {it.tag && (
                          <span className={cx("rounded-[6px] px-1.5 py-0.5 text-[11px] font-medium leading-none tabular-nums", it.tag === "New" ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]")}>
                            {it.tag}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        {footer && <div className="mt-1 border-t border-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] px-1 pt-3">{footer}</div>}
      </nav>
    </>
  );
}

export default SettingsSidebar;
