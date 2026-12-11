"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const SPRING = "ease-[linear(0,.009,.035_2.1%,.141_4.4%,.723_12.9%,.938,1.077_20.4%,1.121_22.5%,1.149_25.5%,1.163,1.154_34.6%,1.017_52.2%,.993_62.5%,.998_85%,1)]";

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
 * easing the row from 0fr to 1fr, so nothing is measured. The plus springs into a minus and the answer rises in.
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
              "group/acc rounded-xl transition-[background-color,box-shadow] duration-300",
              on
                ? "bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]"
                : "bg-paper-2 hover:bg-[color-mix(in_srgb,var(--color-ink)_4%,var(--color-paper-2))]",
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
                className="group flex min-h-13 w-full items-center justify-between gap-4 rounded-xl px-4 py-3 text-left text-[14.5px] font-medium tracking-[-0.01em] text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                {it.title}
                <span
                  aria-hidden
                  className={cx(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-[background-color,color,box-shadow,scale] duration-200 group-active:scale-90",
                    on
                      ? "bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] text-brand"
                      : "bg-paper text-mute shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent),0_1px_2px_rgb(0_0_0/0.08)] group-hover:text-ink",
                  )}
                >
                  {/* Both bars turn on a small spring. The upright lands on the level one, so plus becomes minus. */}
                  <span className={cx("relative h-2.5 w-2.5 transition-transform duration-600 motion-reduce:transition-none", SPRING, on && "rotate-90")}>
                    <span className={cx("absolute left-0 top-1/2 h-[1.75px] w-full -translate-y-1/2 rounded-full bg-current transition-transform duration-600 motion-reduce:transition-none", SPRING, on && "rotate-90")} />
                    <span className="absolute left-1/2 top-0 h-full w-[1.75px] -translate-x-1/2 rounded-full bg-current" />
                  </span>
                </span>
              </button>
            </h3>
            <div
              id={p}
              role="region"
              aria-labelledby={t}
              inert={!on}
              // perf-ok: an accordion panel. The row eases from 0fr to 1fr, so nothing is measured.
              className={cx("grid transition-[grid-template-rows] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none", on ? "duration-[450ms]" : "duration-300")}
              style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
            >
              <div className="min-h-0 overflow-hidden">
                <div
                  className={cx(
                    "px-4 pb-4 pr-12 text-[14px] leading-relaxed text-ink-2 transition-[opacity,translate] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transform-none motion-reduce:transition-none",
                    on ? "delay-75 duration-500" : "translate-y-2 opacity-0 duration-150",
                  )}
                >
                  {it.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Accordion;
