"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { avatarFill, initials } from "@/components/kit/avatar";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui122-pop { from { opacity: 0; transform: translateY(-4px) scale(.97) } }
@keyframes aui122-face { from { opacity: 0; transform: translateX(-4px) scale(.92) } }
@media (prefers-reduced-motion: reduce) { .aui122 * { animation: none !important; transition-duration: 0s !important } }`;

export interface Assignee {
  id: string;
  name: string;
  src?: string;
  /** Muted second line in the picker, e.g. "Design". */
  team?: string;
}

export interface AssigneeStackProps {
  people?: Assignee[];
  /** Selected ids (controlled). */
  value?: string[];
  defaultValue?: string[];
  onChange?: (ids: string[]) => void;
  /** Faces shown on the trigger before "+N". */
  max?: number;
  /** The current person's id. Adds an "Assign to me" shortcut. */
  me?: string;
  /** What is being assigned, for screen readers, e.g. "Assignees". */
  label?: string;
  disabled?: boolean;
  /** Which edge of the trigger the picker lines up with. Use "end" when the stack sits at the right of a row. */
  align?: "start" | "end";
  className?: string;
}

const PEOPLE: Assignee[] = [
  { id: "rani", name: "Rani Putri", team: "Design" },
  { id: "dimas", name: "Dimas Arya", team: "Engineering" },
  { id: "nadia", name: "Nadia Halim", team: "Product" },
  { id: "bayu", name: "Bayu Pratama", team: "Engineering" },
  { id: "sekar", name: "Sekar Ayu", team: "Support" },
];

function Face({ p, size }: { p: Assignee; size: number }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className={cx("flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-medium", !(p.src && !broken) && avatarFill(p.name))} style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {p.src && !broken ? <img src={p.src} alt="" width={size} height={size} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover" /> : initials(p.name)}
    </span>
  );
}

/**
 * Who owns this task. The trigger is the stack of assigned faces (or a dashed "Assign" when nobody is). It opens
 * a picker with search, where Space or a click toggles a person and the stack updates in place. Arrow keys move,
 * Escape closes and gives focus back.
 */
export function AssigneeStack({ people = PEOPLE, value, defaultValue = [], onChange, max = 3, me, label = "Assignees", disabled, align = "start", className }: AssigneeStackProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue);
  const ids = value ?? inner;
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const set = (next: string[]) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const toggle = (id: string) => set(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);

  useEffect(() => {
    if (!open) return;
    input.current?.focus({ preventScroll: true });
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const chosen = ids.map((id) => people.find((p) => p.id === id)).filter((p): p is Assignee => !!p);
  const shown = chosen.length - max === 1 ? chosen : chosen.slice(0, max);
  const rest = chosen.length - shown.length;
  const needle = q.trim().toLowerCase();
  // Assigned people stay on top so you can see and remove them quickly.
  const list = people
    .filter((p) => !needle || p.name.toLowerCase().includes(needle) || p.team?.toLowerCase().includes(needle))
    .sort((a, b) => Number(ids.includes(b.id)) - Number(ids.includes(a.id)));
  const cur = Math.min(active, Math.max(0, list.length - 1));

  const close = () => {
    setOpen(false);
    setQ("");
    btn.current?.focus({ preventScroll: true });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive(Math.min(list.length - 1, cur + 1));
    else if (e.key === "ArrowUp") setActive(Math.max(0, cur - 1));
    else if (e.key === "Home" && !q) setActive(0);
    else if (e.key === "End" && !q) setActive(list.length - 1);
    else if (e.key === "Enter" || (e.key === " " && !q)) {
      if (list[cur]) toggle(list[cur].id);
    }
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") return setOpen(false);
    else return;
    e.preventDefault();
  };

  const summary = chosen.length ? `${label}: ${chosen.map((p) => p.name).join(", ")}` : `${label}: nobody. Assign someone`;

  return (
    <div ref={root} className={cx("aui122 relative inline-block", className)}>
      <style href="asta-avatar-group-aui-122" precedence="asta">{CSS}</style>
      <button
        ref={btn}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={summary}
        onClick={() => (open ? close() : (setActive(0), setOpen(true)))}
        className="group/as inline-flex h-10 items-center gap-2 rounded-[9px] px-1.5 text-[13px] font-medium tracking-[-0.01em] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45 aria-expanded:bg-paper-2"
      >
        {chosen.length ? (
          <span className="flex items-center">
            {shown.map((p, i) => (
              <span key={p.id} className={cx("rounded-full shadow-[0_0_0_2px_var(--color-paper)]", i > 0 && "-ml-1.5")} style={{ animation: "aui122-face .3s cubic-bezier(.16,1,.3,1) both" }}>
                <Face p={p} size={26} />
              </span>
            ))}
            {rest > 0 && <span className="-ml-1.5 grid h-[26px] min-w-[26px] place-items-center rounded-full bg-paper-2 px-1 text-[11px] font-medium tabular-nums text-ink-2 shadow-[0_0_0_2px_var(--color-paper),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">+{rest}</span>}
          </span>
        ) : (
          <>
            <span aria-hidden className="grid h-[26px] w-[26px] place-items-center rounded-full border-[1.5px] border-dashed border-[color-mix(in_srgb,var(--color-ink)_28%,transparent)] text-mute">
              <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round">
                <path d="M12 4v16" />
                <path d="M4 12h16" />
              </svg>
            </span>
            <span className="pr-1">Assign</span>
          </>
        )}
      </button>

      {open && (
        <div
          className={cx("absolute top-full z-30 mt-1.5 w-[min(280px,calc(100vw-40px))] rounded-[12px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]", align === "end" ? "right-0" : "left-0")}
          style={{ animation: "aui122-pop .2s cubic-bezier(.16,1,.3,1) both", transformOrigin: align === "end" ? "top right" : "top left" }}
          onKeyDown={(e) => e.key === "Escape" && e.target !== input.current && close()}
        >
          <div className="p-1.5 pb-0">
            <input
              ref={input}
              type="search"
              name="assignee-search"
              autoComplete="off"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKey}
              role="combobox"
              aria-expanded
              aria-controls={`${uid}-lb`}
              aria-activedescendant={list[cur] ? `${uid}-${list[cur].id}` : undefined}
              aria-label="Search people"
              placeholder="Search by name or team"
              className="h-9 w-full rounded-[8px] bg-paper-2 px-2.5 text-[16px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none transition-[box-shadow,background-color] duration-150 placeholder:text-mute focus:bg-paper focus:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)] sm:text-[13px]"
            />
          </div>
          <ul id={`${uid}-lb`} role="listbox" aria-multiselectable aria-label={label} className="max-h-[232px] overflow-y-auto overscroll-contain p-1.5">
            {list.length === 0 && <li className="px-2 py-6 text-center text-[12.5px] text-mute">Nobody matches “{q}”.</li>}
            {list.map((p, i) => {
              const on = ids.includes(p.id);
              return (
                <li
                  key={p.id}
                  id={`${uid}-${p.id}`}
                  role="option"
                  aria-selected={on}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => toggle(p.id)}
                  onPointerMove={() => setActive(i)}
                  className={cx("flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[8px] px-2 py-1.5 transition-[background-color] duration-100", i === cur && "bg-paper-2")}
                >
                  <Face p={p} size={28} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium tracking-[-0.01em] text-ink">
                      {p.name}
                      {p.id === me && <span className="font-normal text-mute"> (you)</span>}
                    </span>
                    {p.team && <span className="block truncate text-[11.5px] text-mute">{p.team}</span>}
                  </span>
                  <span aria-hidden className={cx("grid h-[18px] w-[18px] place-items-center rounded-[5px] transition-[background-color,box-shadow] duration-150", on ? "bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(0_0_0/0.12),0_1px_2px_color-mix(in_srgb,var(--color-brand)_30%,transparent)]" : "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_20%,transparent),0_1px_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
                    {on && (
                      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m4 12 5.5 5.5L20 7" />
                      </svg>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center justify-between gap-2 border-t border-line px-1.5 py-1.5 text-[12px]">
            {me && !ids.includes(me) ? (
              <Button variant="ghost" size="xs" onClick={() => toggle(me)} className="text-ink">
                Assign to me
              </Button>
            ) : (
              <span className="px-1.5 tabular-nums text-mute">{chosen.length} assigned</span>
            )}
            {chosen.length > 0 && (
              <Button variant="ghost" size="xs" onClick={() => set([])}>
                Clear all
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AssigneeStack;
