"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** `single` keeps at most one open; `multiple` lets several stay open. */
  type?: "single" | "multiple";
  defaultOpen?: string[];
  className?: string;
}

/**
 * Questions that open one at a time (or several, with `type="multiple"`). Plain buttons and regions, no
 * library: arrows, Home and End move between questions, and closed panels are `inert`. Panels open by
 * easing the row from 0fr to 1fr, so nothing is measured, and the plus turns into a minus.
 */
export function Accordion({ items, type = "single", defaultOpen = [], className }: AccordionProps) {
  const [open, setOpen] = useState<string[]>(() => (type === "single" ? defaultOpen.slice(0, 1) : defaultOpen));
  const uid = useId();
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : type === "single" ? [id] : [...o, id]));
  const move = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!step && e.key !== "Home" && e.key !== "End") return;
    const root = e.currentTarget.closest("[data-kit-accordion]");
    if (!root) return;
    const all = [...root.querySelectorAll<HTMLButtonElement>("[data-kit-acc-trigger]")].filter((b) => b.closest("[data-kit-accordion]") === root);
    const i = all.indexOf(e.currentTarget);
    const n = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : (i + step + all.length) % all.length;
    e.preventDefault();
    all[n]?.focus();
  };

  return (
    <div data-kit-accordion className={cx("flex w-full flex-col gap-1.5", className)}>
      {items.map((it) => {
        const on = open.includes(it.id);
        const t = `${uid}-${it.id}-t`;
        const p = `${uid}-${it.id}-p`;
        return (
          <div
            key={it.id}
            data-state={on ? "open" : "closed"}
            className={cx(
              "group/acc rounded-xl bg-paper-2 transition-[background-color,box-shadow] duration-300",
              "data-[state=open]:bg-paper data-[state=open]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_8px_24px_-14px_rgb(0_0_0/0.25)]",
            )}
          >
            <h3>
              <button
                id={t}
                type="button"
                data-kit-acc-trigger
                aria-expanded={on}
                aria-controls={p}
                onClick={() => toggle(it.id)}
                onKeyDown={move}
                className="group flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3.5 text-left text-[14.5px] font-medium tracking-[-0.01em] text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                {it.title}
                <span
                  aria-hidden
                  className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper text-ink-2 transition-colors duration-300 group-hover:text-ink group-data-[state=open]/acc:bg-ink group-data-[state=open]/acc:text-paper"
                >
                  <span className="absolute h-[1.5px] w-2.5 rounded-full bg-current" />
                  <span className="absolute h-2.5 w-[1.5px] rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-data-[state=open]/acc:rotate-90 group-data-[state=open]/acc:scale-y-0 motion-reduce:transition-none" />
                </span>
              </button>
            </h3>
            <div
              id={p}
              role="region"
              aria-labelledby={t}
              inert={!on}
              // perf-ok: an accordion panel. The row eases from 0fr to 1fr, so nothing is measured.
              className="grid transition-[grid-template-rows] duration-[450ms] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
              style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
            >
              <div className="min-h-0 overflow-hidden">
                <div className={cx("px-4 pb-4 text-[14px] leading-relaxed text-ink-2 transition-opacity duration-300", on ? "opacity-100" : "opacity-0")}>{it.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Accordion;
