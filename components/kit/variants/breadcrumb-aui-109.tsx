"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-switch-crumb-in { from { opacity: 0; transform: translateY(-4px) scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-switch-crumb-menu { animation: none !important } }
`;

export interface SwitcherOption {
  id: string;
  label: string;
  /** A short second line, e.g. "Pro plan" or "3 deploys today". */
  meta?: string;
}

export interface SwitcherCrumb {
  /** What the level is, e.g. "Team". Used in labels for screen readers. */
  kind: string;
  /** Id of the selected option. */
  value: string;
  options: SwitcherOption[];
  /** A leading mark, e.g. a logo or an initial. */
  icon?: ReactNode;
}

export interface SwitcherBreadcrumbProps {
  items?: SwitcherCrumb[];
  /** Called when a level switches. The index says which level. */
  onSwitch?: (index: number, id: string) => void;
  /** Shows a filter field once a menu has more options than this. */
  searchAfter?: number;
  className?: string;
}

const ITEMS: SwitcherCrumb[] = [
  { kind: "Team", value: "astabyte", options: [{ id: "astabyte", label: "Astabyte", meta: "Pro plan" }, { id: "studio", label: "Astabyte Studio", meta: "Free plan" }] },
  { kind: "Project", value: "web", options: [{ id: "web", label: "astabyte-web" }, { id: "api", label: "astabyte-api" }, { id: "design", label: "asta-design" }] },
  { kind: "Environment", value: "prod", options: [{ id: "prod", label: "Production" }, { id: "preview", label: "Preview" }] },
];

const Chevrons = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 6.5 3-3 3 3M5 9.5l3 3 3-3" />
  </svg>
);

function Level({ crumb, index, last, searchAfter, onSwitch }: { crumb: SwitcherCrumb; index: number; last: boolean; searchAfter: number; onSwitch: (i: number, id: string) => void }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [flip, setFlip] = useState(false);
  const root = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const current = crumb.options.find((o) => o.id === crumb.value) ?? crumb.options[0];
  const searchable = crumb.options.length > searchAfter;
  const shown = crumb.options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()));

  // Close on a press outside. Only listens while open.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    (searchable ? field.current : list.current)?.focus();
    return () => document.removeEventListener("pointerdown", away);
  }, [open, searchable]);

  const show = () => {
    setQ("");
    // Measured once on open: align to the right edge when the menu would run off the screen.
    const r = trigger.current?.getBoundingClientRect();
    setFlip(!!r && r.left + 248 > window.innerWidth);
    setActive(Math.max(0, crumb.options.findIndex((o) => o.id === crumb.value)));
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  const choose = (id: string) => {
    onSwitch(index, id);
    close();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!shown.length) return;
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setActive(e.key === "Home" ? 0 : shown.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (shown[active]) choose(shown[active].id);
    } else if (e.key === "Tab") close(false);
  };

  return (
    <li ref={root} className="relative flex min-w-0 items-center">
      {index > 0 && (
        <span aria-hidden className="mx-1 select-none text-[15px] text-[color-mix(in_srgb,var(--color-ink)_22%,transparent)] sm:mx-1.5">
          /
        </span>
      )}
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-l` : undefined}
        aria-label={`${crumb.kind}: ${current.label}. Switch ${crumb.kind.toLowerCase()}`}
        aria-current={last ? "page" : undefined}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            show();
          }
        }}
        className={cx(
          "group/sw flex h-8 min-w-0 items-center gap-1.5 rounded-[7px] pl-1.5 pr-1 text-[13.5px] outline-none transition-[background-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
          open ? "bg-paper-2 text-ink" : "hover:bg-paper-2",
          last ? "font-medium text-ink" : "text-ink-2 hover:text-ink",
        )}
      >
        {crumb.icon}
        <span className="truncate">{current.label}</span>
        <span className="text-mute transition-colors group-hover/sw:text-ink">
          <Chevrons />
        </span>
      </button>

      {open && (
        <div
          className={cx("asta-switch-crumb-menu absolute top-[calc(100%+6px)] z-30 w-[240px] max-w-[calc(100vw-32px)] rounded-[12px]", flip ? "right-0 origin-top-right" : "left-0 origin-top-left", "bg-paper p-1.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_16px_36px_-12px_rgb(0_0_0/0.28)] animate-[asta-switch-crumb-in_.18s_cubic-bezier(.16,1,.3,1)]")}
          onKeyDown={onKey}
        >
          <p className="px-2 pb-1 pt-1 text-[11.5px] font-medium text-mute">Switch {crumb.kind.toLowerCase()}</p>
          {searchable && (
            <>
              <label htmlFor={`${uid}-q`} className="sr-only">
                Find a {crumb.kind.toLowerCase()}
              </label>
              <input
                ref={field}
                id={`${uid}-q`}
                type="search"
                autoComplete="off"
                placeholder="Find…"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                role="combobox"
                aria-expanded="true"
                aria-controls={`${uid}-l`}
                aria-activedescendant={shown[active] ? `${uid}-${shown[active].id}` : undefined}
                className="mb-1 h-8 w-full rounded-[7px] bg-paper-2 px-2.5 text-[16px] text-ink outline-none placeholder:text-mute focus-visible:ring-2 focus-visible:ring-brand/50 sm:text-[13px]"
              />
            </>
          )}
          <ul
            ref={list}
            id={`${uid}-l`}
            role="listbox"
            tabIndex={searchable ? -1 : 0}
            aria-label={`${crumb.kind}s`}
            aria-activedescendant={!searchable && shown[active] ? `${uid}-${shown[active].id}` : undefined}
            className="max-h-[240px] overflow-y-auto overscroll-contain outline-none"
          >
            {shown.map((o, i) => {
              const sel = o.id === crumb.value;
              return (
                <li
                  key={o.id}
                  id={`${uid}-${o.id}`}
                  role="option"
                  aria-selected={sel}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(o.id)}
                  className={cx("flex cursor-pointer items-center gap-2.5 rounded-[7px] px-2 py-1.5", i === active && "bg-paper-2")}
                >
                  <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)] text-[11px] font-medium text-ink">
                    {o.label.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] text-ink">{o.label}</span>
                    {o.meta && <span className="block truncate text-[11.5px] text-mute">{o.meta}</span>}
                  </span>
                  {sel && (
                    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m3.5 8.5 3 3 6-7" />
                    </svg>
                  )}
                </li>
              );
            })}
            {shown.length === 0 && <li className="px-2 py-3 text-[13px] text-mute">No {crumb.kind.toLowerCase()} matches “{q}”.</li>}
          </ul>
        </div>
      )}
    </li>
  );
}

/**
 * aui-109 · A context switcher in breadcrumb form, like a console header: team / project / environment. Every
 * level opens a menu of its siblings, with a filter when the list is long, so you jump sideways without
 * going back up.
 */
export function SwitcherBreadcrumb({ items = ITEMS, onSwitch, searchAfter = 5, className }: SwitcherBreadcrumbProps) {
  const [inner, setInner] = useState(items);
  const levels = onSwitch ? items : inner;
  const handle = (i: number, id: string) => {
    if (onSwitch) onSwitch(i, id);
    else setInner((all) => all.map((c, k) => (k === i ? { ...c, value: id } : c)));
  };

  return (
    <nav aria-label="Context" className={cx("min-w-0", className)}>
      <style href="asta-switch-crumb" precedence="asta">
        {CSS}
      </style>
      <ol className="flex min-w-0 flex-wrap items-center gap-y-1">
        {levels.map((c, i) => (
          <Level key={c.kind} crumb={c} index={i} last={i === levels.length - 1} searchAfter={searchAfter} onSwitch={handle} />
        ))}
      </ol>
    </nav>
  );
}

export default SwitcherBreadcrumb;
