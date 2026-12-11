"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Badge } from "@/components/kit/badge";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface ModelOption {
  value: string;
  label: string;
  /** Family heading the model sits under, e.g. "Astra 2". Models keep their order inside a group. */
  group?: string;
  /** One line about what it is good at. */
  hint?: string;
  /** Short tag next to the name in the trigger, e.g. "Pro" or "Fast". */
  tag?: string;
  /** 1 to 5. */
  speed: number;
  /** 1 to 5. */
  intelligence: number;
  /** Context window label, e.g. "200K". */
  context?: string;
  isNew?: boolean;
  disabled?: boolean;
  /** Why it is disabled, shown instead of the hint. */
  disabledReason?: string;
}

export interface ModelPickerProps {
  models: ModelOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Accessible name of the trigger and the list. */
  label?: string;
  /** Show a search field at the top of the list. Default true. */
  searchable?: boolean;
  /** `field` is a bordered select, `chip` a quiet trigger for toolbars (e.g. inside a prompt composer). */
  variant?: "field" | "chip";
  /** Where the list opens. Default bottom. */
  side?: "bottom" | "top";
  align?: "start" | "end";
  /** Form field name, submitted as a hidden input. */
  name?: string;
  disabled?: boolean;
  className?: string;
}

const KEYFRAMES = `@keyframes asta-mp-in { from { opacity: 0; transform: translateY(var(--asta-mp-y, -4px)) scale(.95) } }
@keyframes asta-mp-rise { from { opacity: 0; transform: translateY(100%) } }
@keyframes asta-mp-leave { to { opacity: 0; transform: translateY(-100%) } }
@keyframes asta-mp-tick { from { stroke-dashoffset: 1 } }
@media (prefers-reduced-motion: reduce) { .asta-mp, .asta-mp * { animation: none !important; transition-duration: 0s !important } }`;

const ROW = 56;

const icon = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const SPEED = "M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6Z";
const SMART = "M12 3.5c.7 4.6 2.4 6.3 7 7-4.6.7-6.3 2.4-7 7-.7-4.6-2.4-6.3-7-7 4.6-.7 6.3-2.4 7-7ZM19 16.5c.25 1.6.9 2.25 2.5 2.5-1.6.25-2.25.9-2.5 2.5-.25-1.6-.9-2.25-2.5-2.5 1.6-.25 2.25-.9 2.5-2.5Z";

function Dots({ n, label }: { n: number; label: string }) {
  const v = Math.max(0, Math.min(5, Math.round(n)));
  return (
    <span className="flex items-center gap-[3px]">
      <span className="sr-only">{`${label} ${v} of 5.`}</span>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} aria-hidden className={cx("h-[5px] w-[5px] rounded-full", i < v ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)]")} />
      ))}
    </span>
  );
}

/** The model's name and tag in the trigger. */
const Face = ({ m, className }: { m?: ModelOption; className?: string }) => (
  <span className={cx("flex min-w-0 items-center gap-2", className)}>
    <span className="min-w-0 truncate font-medium">{m?.label ?? "Choose a model"}</span>
    {m?.tag && (
      <Badge size="sm" className="shrink-0">
        {m.tag}
      </Badge>
    )}
  </span>
);

/**
 * A select for AI models. The list is grouped by family and every row shows a one-line hint, speed and
 * intelligence dots, the context size and a New badge. Search filters as you type. Arrows, Home/End,
 * Enter and Escape work, and without search, typing jumps to a model. The check draws as the
 * list opens, and the name in the trigger rolls over when you pick another model.
 */
export function ModelPicker({
  models,
  value,
  defaultValue,
  onChange,
  label = "Model",
  searchable = true,
  variant = "field",
  side = "bottom",
  align = "start",
  name,
  disabled,
  className,
}: ModelPickerProps) {
  const [inner, setInner] = useState(defaultValue ?? models.find((m) => !m.disabled)?.value ?? "");
  const current = value ?? inner;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const uid = useId();

  const selected = models.find((m) => m.value === current);
  // The model that just left the trigger, so its name can roll out while the new one rolls in.
  const [face, setFace] = useState<{ value: string; from?: ModelOption }>({ value: current });
  if (face.value !== current) setFace({ value: current, from: models.find((m) => m.value === face.value) });
  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () => (q ? models.filter((m) => `${m.label} ${m.group ?? ""} ${m.hint ?? ""} ${m.tag ?? ""}`.toLowerCase().includes(q)) : models),
    [models, q],
  );
  // Groups in first-seen order, and the visual order of rows for keyboard movement.
  const groups = useMemo(() => {
    const out: { name: string; items: { m: ModelOption; i: number }[] }[] = [];
    shown.forEach((m, i) => {
      const g = m.group ?? "";
      let bucket = out.find((x) => x.name === g);
      if (!bucket) out.push((bucket = { name: g, items: [] }));
      bucket.items.push({ m, i });
    });
    return out;
  }, [shown]);
  const order = useMemo(() => groups.flatMap((g) => g.items.map((x) => x.i)), [groups]);
  const usable = order.filter((i) => !shown[i].disabled);
  // After filtering, fall back to the first enabled match.
  const act = usable.includes(active) ? active : (usable[0] ?? -1);

  const step = (dir: 1 | -1) => {
    if (!usable.length) return;
    const k = usable.indexOf(act);
    setActive(usable[(k + dir + usable.length) % usable.length]);
  };

  const show = (seed = "") => {
    if (disabled) return;
    setQuery(seed);
    setActive(seed ? -1 : models.findIndex((m) => m.value === current));
    setOpen(true);
  };
  const hide = (refocus = true) => {
    setOpen(false);
    setQuery("");
    if (refocus) trigger.current?.focus();
  };
  const pick = (m: ModelOption | undefined) => {
    if (!m || m.disabled) return;
    if (value === undefined) setInner(m.value);
    onChange?.(m.value);
    hide();
  };

  // Focus the search field (or the list) when the popup opens.
  useEffect(() => {
    if (open) (searchable ? search.current : list.current)?.focus({ preventScroll: true });
  }, [open, searchable]);

  // Keep the popup inside the viewport with a 16px gutter (narrow phones, or a chip near the edge).
  useLayoutEffect(() => {
    const el = pop.current;
    if (!open || !el) return;
    el.style.translate = "";
    // The entrance is still scaling it from the centre, so take the width from layout.
    const r = el.getBoundingClientRect();
    const left = r.left + (r.width - el.offsetWidth) / 2;
    const over = left + el.offsetWidth - (window.innerWidth - 16);
    const dx = left < 16 ? 16 - left : over > 0 ? -over : 0;
    if (dx) el.style.translate = `${Math.round(dx)}px 0`;
  }, [open]);

  // Keep the active row in view.
  useEffect(() => {
    if (open) list.current?.querySelector(`[data-i="${act}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, act]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const onListKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowDown") step(1);
    else if (e.key === "ArrowUp") step(-1);
    else if (e.key === "Home" && !searchable) setActive(usable[0] ?? -1);
    else if (e.key === "End" && !searchable) setActive(usable[usable.length - 1] ?? -1);
    else if (e.key === "Enter") pick(shown[act]);
    else if (e.key === "Escape") hide();
    else if (e.key === "Tab") return hide(false);
    else if (!searchable && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      // Typeahead: jump to the first model whose name starts with what was typed.
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const t = typed.current.text;
      const hit = usable.find((i) => shown[i].label.toLowerCase().startsWith(t)) ?? usable.find((i) => shown[i].label.toLowerCase().includes(t));
      if (hit !== undefined) setActive(hit);
    } else return;
    e.preventDefault();
  };

  const listId = `${uid}-list`;
  const activeId = open && act >= 0 ? `${uid}-o-${act}` : undefined;
  const chip = variant === "chip";

  return (
    <div ref={root} className={cx("asta-mp relative", chip ? "inline-flex" : "w-full", className)}>
      <style href="asta-model-picker" precedence="asta">{KEYFRAMES}</style>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${selected?.label ?? "none"}`}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(e) => {
          if (open) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          } else if (searchable && e.key.length === 1 && e.key !== " " && !e.metaKey && !e.ctrlKey && !e.altKey) {
            // Typing on the closed trigger opens the list and starts a search.
            e.preventDefault();
            show(e.key);
          }
        }}
        className={cx(
          "flex items-center gap-2 text-left outline-none transition-[background-color,box-shadow,color] duration-200",
          "focus-visible:ring-2 focus-visible:ring-brand/50 disabled:cursor-not-allowed disabled:opacity-45",
          chip
            ? "h-8 max-w-[220px] rounded-md px-2 text-[13px] text-ink-2 hover:bg-ink/6 hover:text-ink aria-expanded:bg-ink/6 aria-expanded:text-ink"
            : "h-10 w-full rounded-lg bg-paper px-3 text-[14px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_24%,transparent)] aria-expanded:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]",
        )}
      >
        <svg {...icon} className="h-3.5 w-3.5 shrink-0 text-brand" fill="currentColor" stroke="none">
          <path d="M12 3.5c.7 4.6 2.4 6.3 7 7-4.6.7-6.3 2.4-7 7-.7-4.6-2.4-6.3-7-7 4.6-.7 6.3-2.4 7-7Z" />
          <path d="M19 16.5c.25 1.6.9 2.25 2.5 2.5-1.6.25-2.25.9-2.5 2.5-.25-1.6-.9-2.25-2.5-2.5 1.6-.25 2.25-.9 2.5-2.5Z" />
        </svg>
        <span className="grid min-w-0 grid-cols-[minmax(0,auto)] overflow-hidden [&>*]:[grid-area:1/1]">
          {face.from && <Face key={`out-${face.value}`} m={face.from} className="animate-[asta-mp-leave_.22s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:hidden" />}
          <Face key={current} m={selected} className={face.from && "animate-[asta-mp-rise_.4s_cubic-bezier(.16,1,.3,1)_both]"} />
        </span>
        <svg {...icon} className={cx("ml-auto h-3.5 w-3.5 shrink-0 text-mute transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]", open && "rotate-180")}>
          <path d={side === "top" ? "M6 14.5l6-6 6 6" : "M6 9.5l6 6 6-6"} />
        </svg>
      </button>
      {name && <input type="hidden" name={name} value={current} />}

      {open && (
        <div
          ref={pop}
          className={cx(
            "absolute z-50 flex w-full min-w-[min(372px,calc(100vw-32px))] flex-col overflow-hidden rounded-xl bg-paper",
            "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_16px_40px_-14px_rgb(0_0_0/0.4),0_4px_10px_-6px_rgb(0_0_0/0.15)]",
            "animate-[asta-mp-in_.18s_cubic-bezier(.16,1,.3,1)_both]",
            side === "top" ? "bottom-full mb-1.5 origin-bottom [--asta-mp-y:4px]" : "top-full mt-1.5 origin-top",
            align === "end" ? "right-0" : "left-0",
          )}
        >
          {searchable && (
            <div className="flex items-center gap-2 px-3 pt-2.5 pb-1.5">
              <svg {...icon} className="h-4 w-4 shrink-0 text-mute">
                <circle cx="10.5" cy="10.5" r="6" />
                <path d="m15 15 5 5" />
              </svg>
              <input
                ref={search}
                type="search"
                role="combobox"
                aria-label={`Search ${label.toLowerCase()}s`}
                aria-expanded
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={activeId}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="go"
                placeholder="Search models…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onListKey}
                className="h-8 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-mute sm:text-[13.5px] [&::-webkit-search-cancel-button]:hidden"
              />
            </div>
          )}
          <div
            ref={list}
            id={listId}
            role="listbox"
            aria-label={label}
            tabIndex={searchable ? undefined : -1}
            aria-activedescendant={searchable ? undefined : activeId}
            onKeyDown={searchable ? undefined : onListKey}
            onPointerDown={(e) => searchable && e.preventDefault()}
            className="relative max-h-[min(360px,60vh)] overflow-y-auto overscroll-contain p-1.5 outline-none [scrollbar-width:thin]"
          >
            {groups.map((g) => (
              <div key={g.name || "_"} role="group" aria-labelledby={g.name ? `${uid}-g-${g.name}` : undefined} aria-label={g.name ? undefined : label}>
                {g.name && (
                  <p id={`${uid}-g-${g.name}`} className="px-2.5 pb-1 pt-2 text-[12px] font-medium text-mute">
                    {g.name}
                  </p>
                )}
                {g.items.map(({ m, i }) => {
                  const on = m.value === current;
                  return (
                    <div
                      key={m.value}
                      id={`${uid}-o-${i}`}
                      data-i={i}
                      role="option"
                      aria-selected={on}
                      aria-disabled={m.disabled || undefined}
                      onPointerMove={() => !m.disabled && act !== i && setActive(i)}
                      onClick={() => pick(m)}
                      className={cx(
                        "flex select-none items-center gap-3 rounded-lg px-2.5",
                        m.disabled ? "cursor-not-allowed" : "cursor-pointer",
                        on ? (act === i ? "bg-[color-mix(in_srgb,var(--color-brand)_16%,transparent)]" : "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)]") : act === i && "bg-ink/8",
                      )}
                      style={{ height: ROW }}
                    >
                      <span className={cx("min-w-0 flex-1", m.disabled && "opacity-55")}>
                        <span className="flex items-center gap-1.5">
                          <span className={cx("truncate text-[14px] font-medium", on ? "text-brand" : "text-ink")}>{m.label}</span>
                          {m.isNew && (
                            <Badge size="sm" tone="accent" className="shrink-0">
                              New
                            </Badge>
                          )}
                        </span>
                        <span className="mt-0.5 block truncate text-[12.5px] text-mute">{m.disabled ? (m.disabledReason ?? "Not available") : m.hint}</span>
                      </span>
                      <span className={cx("flex shrink-0 flex-col items-end gap-1.5", m.disabled && "opacity-55")}>
                        <span className="flex items-center gap-1.5" title="Speed">
                          <svg {...icon} className="h-3 w-3 text-mute">
                            <path d={SPEED} />
                          </svg>
                          <Dots n={m.speed} label="Speed" />
                        </span>
                        <span className="flex items-center gap-1.5" title="Intelligence">
                          <svg {...icon} className="h-3 w-3 text-mute">
                            <path d={SMART} />
                          </svg>
                          <Dots n={m.intelligence} label="Intelligence" />
                        </span>
                      </span>
                      <span className={cx("w-9 shrink-0 text-right text-[12px] tabular-nums text-mute", m.disabled && "opacity-55")} title="Context window">
                        {m.context && <span className="sr-only">Context window </span>}
                        {m.context}
                      </span>
                      <svg {...icon} strokeWidth={2.25} className="h-4 w-4 shrink-0 text-brand">
                        {on && <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} className="animate-[asta-mp-tick_.3s_cubic-bezier(.16,1,.3,1)_.1s_both] [stroke-dasharray:1]" />}
                      </svg>
                    </div>
                  );
                })}
              </div>
            ))}
            {shown.length === 0 && (
              <div role="presentation" className="flex flex-col items-center gap-1 px-3 py-8 text-center">
                <span className="text-[13px] font-medium text-ink-2">No models found</span>
                <span className="text-[12px] text-mute">Nothing matches “{query.trim()}”. Try a family name.</span>
              </div>
            )}
          </div>
          <div className="hidden items-center gap-3 px-4 py-2.5 text-[12px] text-mute shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] sm:flex">
            <span className="flex items-center gap-1.5">
              <svg {...icon} className="h-3 w-3">
                <path d={SPEED} />
              </svg>
              Speed
            </span>
            <span className="flex items-center gap-1.5">
              <svg {...icon} className="h-3 w-3">
                <path d={SMART} />
              </svg>
              Intelligence
            </span>
            <span className="ml-auto">↑↓ to move · Enter to pick</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default ModelPicker;
