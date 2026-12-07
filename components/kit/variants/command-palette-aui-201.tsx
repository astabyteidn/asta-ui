"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui201-in { from { opacity: 0; transform: translateY(-4px) scale(.98) } }
@media (prefers-reduced-motion: reduce) { .aui201 * { animation: none !important; transition-duration: 0s !important } }`;

export interface SearchScope {
  id: string;
  /** Typed first to narrow the search, e.g. "@". */
  prefix: string;
  /** Plural label, e.g. "People". */
  label: string;
}

export interface SearchItem {
  id: string;
  label: string;
  /** A `SearchScope` id. */
  scope: string;
  /** Muted text on the right, e.g. a team or a shortcut. */
  hint?: string;
  /** Extra words that should match, e.g. "invoice bill". */
  keywords?: string;
  icon?: ReactNode;
}

export interface ScopedSearchProps {
  items: SearchItem[];
  scopes?: SearchScope[];
  onSelect?: (item: SearchItem) => void;
  /** Recent searches shown when the field is empty. Kept up to date as people pick results. */
  defaultRecent?: string[];
  placeholder?: string;
  /** Focus the field from anywhere with "/". */
  slashToFocus?: boolean;
  /** Most results shown per scope. */
  perScope?: number;
  className?: string;
}

const SCOPES: SearchScope[] = [
  { id: "command", prefix: ">", label: "Commands" },
  { id: "person", prefix: "@", label: "People" },
  { id: "project", prefix: "#", label: "Projects" },
];

/** Splits `text` around the first case-insensitive match of `q` so it can be marked. */
function Mark({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-brand/12 text-ink">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/**
 * A search field that lives in the header, not a modal. Results drop down under it, grouped by kind. Start with a
 * prefix to search one kind only ("@" people, "#" projects, ">" commands), or click a scope chip. Empty, it shows
 * recent searches. "/" focuses it from anywhere, arrows move, Enter picks, Escape clears and then closes.
 */
export function ScopedSearch({ items, scopes = SCOPES, onSelect, defaultRecent = [], placeholder = "Search or type / to jump", slashToFocus = true, perScope = 4, className }: ScopedSearchProps) {
  const uid = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState(defaultRecent);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!slashToFocus) return;
    const key = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault();
      input.current?.focus();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [slashToFocus]);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const scope = scopes.find((s) => q.startsWith(s.prefix));
  const needle = (scope ? q.slice(scope.prefix.length) : q).trim();
  const lower = needle.toLowerCase();

  const groups = (scope ? [scope] : [{ id: "*", prefix: "", label: "" }, ...scopes])
    .map((s) => {
      const hits = items.filter((it) => (s.id === "*" ? !scopes.some((x) => x.id === it.scope) : it.scope === s.id) && (!lower || `${it.label} ${it.keywords ?? ""}`.toLowerCase().includes(lower)));
      return { scope: s, hits: scope ? hits : hits.slice(0, perScope), total: hits.length };
    })
    .filter((g) => g.hits.length);
  const flat = groups.flatMap((g) => g.hits);
  const showRecent = !q && recent.length > 0;
  const cur = Math.min(active, Math.max(0, (showRecent ? recent.length : flat.length) - 1));

  const pick = (it: SearchItem) => {
    if (needle) setRecent((r) => [needle, ...r.filter((x) => x !== needle)].slice(0, 5));
    onSelect?.(it);
    setQ("");
    setOpen(false);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const len = showRecent ? recent.length : flat.length;
    if (e.key === "ArrowDown") {
      setOpen(true);
      setActive(len ? (cur + 1) % len : 0);
    } else if (e.key === "ArrowUp") setActive(len ? (cur - 1 + len) % len : 0);
    else if (e.key === "Enter") {
      if (showRecent && recent[cur]) setQ(recent[cur]);
      else if (flat[cur]) pick(flat[cur]);
      else return;
    } else if (e.key === "Escape") {
      if (q) setQ("");
      else {
        setOpen(false);
        input.current?.blur();
      }
    } else if (e.key === "Backspace" && scope && q === scope.prefix) {
      setQ("");
    } else return;
    e.preventDefault();
  };
  const setScope = (s: SearchScope | null) => {
    setQ(s ? s.prefix + needle : needle);
    setActive(0);
    input.current?.focus();
  };

  const optId = (i: number) => `${uid}-o${i}`;
  // Where each group starts in the flat list, for ids and the active row.
  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((n, g) => n + g.hits.length, 0));

  return (
    <div ref={root} className={cx("aui201 relative w-full max-w-[520px]", className)}>
      <style href="asta-command-palette-aui-201" precedence="asta">{CSS}</style>
      <div className="flex h-10 items-center gap-2 rounded-[10px] bg-paper-2 pl-3 pr-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color,box-shadow] duration-150 hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent)] focus-within:bg-paper focus-within:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] sm:h-9">
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="10.75" cy="10.75" r="6.75" />
          <path d="m15.75 15.75 4.75 4.75" />
        </svg>
        {scope && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
            <span className="font-mono text-[10.5px] opacity-70">{scope.prefix}</span>
            {scope.label}
          </span>
        )}
        <input
          ref={input}
          type="search"
          name="q"
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${uid}-lb`}
          aria-autocomplete="list"
          aria-activedescendant={open && (showRecent ? recent.length : flat.length) ? optId(cur) : undefined}
          aria-label={scope ? `Search ${scope.label.toLowerCase()}` : "Search"}
          value={scope ? q.slice(scope.prefix.length) : q}
          onChange={(e) => {
            setQ((scope ? scope.prefix : "") + e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder={scope ? `Search ${scope.label.toLowerCase()}` : placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-mute sm:text-[13.5px] [&::-webkit-search-cancel-button]:hidden"
        />
        {!open && slashToFocus && (
          <kbd aria-hidden className="grid h-5 min-w-5 shrink-0 place-items-center rounded-[5px] bg-paper px-1 font-sans text-[11px] text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] max-sm:hidden">
            /
          </kbd>
        )}
      </div>

      {open && (
        <div
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-[12px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_20px_44px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]"
          style={{ animation: "aui201-in .18s cubic-bezier(.16,1,.3,1) both", transformOrigin: "top" }}
        >
          <div className="px-2 pt-2">
          <div className="flex flex-wrap gap-0.5 rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" role="group" aria-label="Search in">
            <button type="button" aria-pressed={!scope} onClick={() => setScope(null)} onPointerDown={(e) => e.preventDefault()} className="h-7 flex-1 rounded-[7px] px-2.5 text-[12px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] sm:flex-none">
              All
            </button>
            {scopes.map((s) => (
              <button key={s.id} type="button" aria-pressed={scope?.id === s.id} onClick={() => setScope(s)} onPointerDown={(e) => e.preventDefault()} className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-[7px] px-2.5 text-[12px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] sm:flex-none">
                <span className="font-mono text-[11px] opacity-60">{s.prefix}</span>
                {s.label}
              </button>
            ))}
          </div>
          </div>
          <div id={`${uid}-lb`} role="listbox" aria-label="Results" className="max-h-[300px] overflow-y-auto overscroll-contain p-1.5">
            {showRecent ? (
              <div role="group" aria-label="Recent">
                <p className="px-2 pb-1.5 pt-1 text-[12px] text-mute">Recent</p>
                {recent.map((r, i) => (
                  <div key={r} id={optId(i)} role="option" aria-selected={i === cur} onPointerDown={(e) => e.preventDefault()} onClick={() => setQ(r)} onPointerMove={() => setActive(i)} className={cx("flex h-9 cursor-pointer items-center gap-2.5 rounded-[8px] px-2 text-[13.5px] text-ink-2 transition-[background-color,color] duration-150", i === cur && "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
                    <svg viewBox="0 0 16 16" className="h-4 w-4 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.5v2.5H5M8 5.5V8l1.8 1.2" />
                    </svg>
                    {r}
                  </div>
                ))}
              </div>
            ) : flat.length === 0 ? (
              <p className="text-pretty px-3 py-10 text-center text-[13px] text-mute">{needle ? <>Nothing matches “{needle}”{scope ? ` in ${scope.label.toLowerCase()}` : ""}.</> : "Type to search."}</p>
            ) : (
              groups.map((g, gi) => (
                <div key={g.scope.id} role="group" aria-label={g.scope.label || "Pages"}>
                  <p className="flex items-baseline justify-between gap-3 px-2 pb-1.5 pt-3 text-[12px] text-mute first:pt-1">
                    {g.scope.label || "Pages"}
                    {g.total > g.hits.length && g.scope.prefix && (
                      <span className="text-[11.5px] tabular-nums max-sm:hidden">
                        {g.hits.length} of {g.total}, type {g.scope.prefix} for all
                      </span>
                    )}
                  </p>
                  {g.hits.map((it, k) => {
                    const i = starts[gi] + k;
                    return (
                      <div key={it.id} id={optId(i)} role="option" aria-selected={i === cur} onPointerDown={(e) => e.preventDefault()} onClick={() => pick(it)} onPointerMove={() => setActive(i)} className={cx("group flex h-10 cursor-pointer items-center gap-2.5 rounded-[8px] px-2 text-[13.5px] text-ink transition-[background-color] duration-150", i === cur && "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
                        {it.icon && <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-[7px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color,color] duration-150 [&_svg]:h-4 [&_svg]:w-4", i === cur ? "bg-paper text-ink" : "text-mute")}>{it.icon}</span>}
                        <span className="min-w-0 flex-1 truncate">
                          <Mark text={it.label} q={needle} />
                        </span>
                        {it.hint && <span className="shrink-0 text-[12px] tabular-nums text-mute">{it.hint}</span>}
                        <svg viewBox="0 0 16 16" className={cx("h-4 w-4 shrink-0 text-mute transition-opacity duration-150", i === cur ? "opacity-100" : "opacity-0")} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M12.5 4v3.5a2 2 0 0 1-2 2H4M6.5 7 4 9.5 6.5 12" />
                        </svg>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
          <p className="flex items-center gap-4 border-t border-line bg-paper-2/60 px-3 py-2 text-[11.5px] text-mute max-sm:hidden">
            {[["↑↓", "Move"], ["↵", "Open"], ["Esc", "Clear"]].map(([k, l]) => (
              <span key={l} className="inline-flex items-center gap-1.5">
                <kbd className="grid h-[18px] min-w-[18px] place-items-center rounded-[4px] bg-paper px-1 font-sans text-[10.5px] text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">{k}</kbd>
                {l}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}

export default ScopedSearch;
