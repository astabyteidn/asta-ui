"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui094-pop { from { opacity: 0; transform: translateY(-4px) scale(.97) } }
@keyframes aui094-face { from { opacity: 0; transform: scale(.9) } }
@media (prefers-reduced-motion: reduce) { .aui094 * { animation: none !important; transition-duration: 0s !important } }`;

export interface AssigneePerson {
  id: string;
  name: string;
  /** Shown under the name in the list, e.g. a team or email. */
  detail?: string;
  src?: string;
}

export interface AssigneeAvatarProps {
  people?: AssigneePerson[];
  /** Controlled person id, or null for nobody. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (id: string | null) => void;
  /** What is being assigned, read out with the button, e.g. "Assignee" or "Reviewer". */
  label?: string;
  /** Shows the name next to the face. */
  showName?: boolean;
  size?: "sm" | "md";
  /** Which side the list opens towards. */
  align?: "start" | "end";
  disabled?: boolean;
  className?: string;
}

const PEOPLE: AssigneePerson[] = [
  { id: "nadia", name: "Nadia Rahma", detail: "Design" },
  { id: "dimas", name: "Dimas Arya", detail: "Engineering" },
  { id: "rani", name: "Rani Putri", detail: "Engineering" },
  { id: "sekar", name: "Sekar Ayu", detail: "Support" },
];

const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

const FILLS = ["bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.12),transparent)] text-paper", "bg-brand bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-on-brand", "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]", "bg-[color-mix(in_srgb,var(--color-brand)_14%,var(--color-paper))] text-brand"];
const fill = (n: string) => FILLS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % FILLS.length];

function Face({ person, box }: { person: AssigneePerson; box: string }) {
  return person.src ? (
    <img src={person.src} alt="" width={32} height={32} loading="lazy" className={cx("shrink-0 rounded-full object-cover", box)} />
  ) : (
    <span aria-hidden className={cx("grid shrink-0 place-items-center rounded-full font-medium tracking-[-0.02em]", box, fill(person.name))}>
      {initials(person.name)}
    </span>
  );
}

/**
 * aui-094 · An avatar that is also the picker. Empty it shows a dashed outline. Click it to search people,
 * move with the arrow keys, press Enter to assign, and pick "No one" to clear it.
 */
export function AssigneeAvatar({ people = PEOPLE, value, defaultValue = null, onChange, label = "Assignee", showName, size = "md", align = "start", disabled, className }: AssigneeAvatarProps) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [inner, setInner] = useState<string | null>(defaultValue);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const current = value !== undefined ? value : inner;
  const person = people.find((p) => p.id === current);

  // "No one" sits at index 0, then the matching people.
  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? people.filter((p) => `${p.name} ${p.detail ?? ""}`.toLowerCase().includes(q)) : people;
    return [null, ...list] as (AssigneePerson | null)[];
  }, [people, query]);

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const show = () => {
    setQuery("");
    setActive(Math.max(0, people.findIndex((p) => p.id === current) + 1));
    setOpen(true);
  };

  const pick = (p: AssigneePerson | null) => {
    const id = p?.id ?? null;
    if (value === undefined) setInner(id);
    onChange?.(id);
    setOpen(false);
    trigger.current?.focus();
  };

  const keys = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + options.length) % options.length);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setActive(e.key === "Home" ? 0 : options.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(options[active] ?? null);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    } else if (e.key === "Tab") setOpen(false);
  };

  const box = size === "md" ? "h-8 w-8 text-[12px]" : "h-6 w-6 text-[10px]";

  return (
    <div ref={root} className={cx("aui094 relative inline-flex", className)}>
      <style href="asta-aui094" precedence="asta">{CSS}</style>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${person ? person.name : "no one"}. Change`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            show();
          }
        }}
        className={cx(
          "group/as inline-flex items-center gap-2 rounded-full outline-none transition-[background-color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-45",
          showName && "py-0.5 pl-0.5 pr-2.5 hover:bg-paper-2",
        )}
      >
        {person ? (
          <span key={person.id} className="inline-flex" style={{ animation: "aui094-face .3s cubic-bezier(.16,1,.3,1) both" }}>
            <Face person={person} box={box} />
          </span>
        ) : (
          <span aria-hidden className={cx("grid shrink-0 place-items-center rounded-full text-mute transition-[color,border-color] duration-150 group-hover/as:text-ink", box, "border-[1.5px] border-dashed border-[color-mix(in_srgb,var(--color-ink)_30%,transparent)] group-hover/as:border-[color-mix(in_srgb,var(--color-ink)_55%,transparent)]")}>
            <svg viewBox="0 0 16 16" className="h-[55%] w-[55%]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <circle cx="8" cy="5.5" r="2.5" />
              <path d="M3.5 13.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5" />
            </svg>
          </span>
        )}
        {showName && <span className={cx("max-w-[140px] truncate text-[13px] font-medium", person ? "text-ink" : "text-mute")}>{person ? person.name : `No ${label.toLowerCase()}`}</span>}
      </button>

      {open && (
        <div
          className={cx(
            "absolute top-[calc(100%+6px)] z-30 w-[248px] max-w-[calc(100vw-32px)] overflow-hidden rounded-[12px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]",
            align === "end" ? "right-0 origin-top-right" : "left-0 origin-top-left",
          )}
          style={{ animation: "aui094-pop .2s cubic-bezier(.16,1,.3,1) both" }}
        >
          <label className="flex items-center gap-2 border-b border-line px-3 text-mute">
            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="10.75" cy="10.75" r="6.75" />
              <path d="m15.75 15.75 4.75 4.75" />
            </svg>
            <span className="sr-only">Search people</span>
            <input
              ref={search}
              type="text"
              name="assignee-search"
              autoComplete="off"
              role="combobox"
              aria-expanded
              aria-controls={`${uid}-list`}
              aria-activedescendant={`${uid}-o${active}`}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(e.target.value ? 1 : 0);
              }}
              onKeyDown={keys}
              placeholder={`Assign ${label.toLowerCase()}…`}
              className="h-11 w-full bg-transparent text-[16px] text-ink outline-none placeholder:text-mute sm:text-[13.5px]"
            />
          </label>
          <ul id={`${uid}-list`} role="listbox" aria-label={label} className="max-h-[240px] overflow-y-auto overscroll-contain p-1">
            {options.map((p, i) => {
              const selected = (p?.id ?? null) === current;
              return (
                <li
                  key={p?.id ?? "none"}
                  id={`${uid}-o${i}`}
                  role="option"
                  aria-selected={selected}
                  onPointerMove={() => setActive(i)}
                  onClick={() => pick(p)}
                  className={cx("flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-[8px] px-2 py-1.5 transition-[background-color] duration-150", i === active && "bg-paper-2")}
                >
                  {p ? (
                    <Face person={p} box="h-7 w-7 text-[11px]" />
                  ) : (
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-mute shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_18%,transparent)]">
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="m5 5 14 14" />
                        <path d="M19 5 5 19" />
                      </svg>
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium">{p ? p.name : "No one"}</span>
                    {p?.detail && <span className="block truncate text-[12px] text-mute">{p.detail}</span>}
                  </span>
                  {selected && (
                    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m3.5 8.5 3 3 6-7" />
                    </svg>
                  )}
                </li>
              );
            })}
            {options.length === 1 && <li className="px-2 py-3 text-center text-[13px] text-mute">No one matches “{query}”.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

export default AssigneeAvatar;
