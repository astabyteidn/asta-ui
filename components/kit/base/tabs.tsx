"use client";

import { Tabs as T } from "@base-ui/react/tabs";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface Tab {
  value: string;
  label: ReactNode;
  content: ReactNode;
  count?: number;
}

export interface TabsProps {
  tabs: Tab[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** `underline` (default): a bar that stretches between tabs. `pill`: a soft slab behind the active tab. */
  variant?: "underline" | "pill";
  label?: string;
  className?: string;
}

/**
 * Tabs on Base UI Tabs (roving focus, arrows, Home/End, ARIA wiring). The indicator stretches across the gap
 * before snapping to the new tab (the leading edge moves first, the trailing edge follows), and the panel slides in the same way.
 */
export function Tabs({ tabs, value, defaultValue, onChange, variant = "underline", label, className }: TabsProps) {
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.value);
  const current = value ?? inner;
  const index = Math.max(0, tabs.findIndex((t) => t.value === current));
  const refs = useRef<(HTMLElement | null)[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ l: number; r: number } | null>(null);
  // Which way the last change went (0 until there is one), so the bar and the panel move the same way.
  const [seen, setSeen] = useState({ index, dir: 0 });
  if (seen.index !== index) setSeen({ index, dir: index > seen.index ? 1 : -1 });

  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[index];
      const box = list.current;
      if (!el || !box) return;
      setBar({ l: el.offsetLeft, r: box.scrollWidth - el.offsetLeft - el.offsetWidth });
    };
    // ResizeObserver reports once right after layout, so there is no layout read while the page mounts.
    const ro = new ResizeObserver(measure);
    if (list.current) ro.observe(list.current);
    return () => ro.disconnect();
  }, [index]);

  // The edge in the direction of travel moves fast, the other one lags: the bar stretches, then catches up.
  const fast = "cubic-bezier(.16,1,.3,1) 0.28s";
  const slow = "cubic-bezier(.16,1,.3,1) 0.7s";
  const pill = variant === "pill";

  return (
    <T.Root
      value={current}
      onValueChange={(v) => {
        const next = String(v);
        if (value === undefined) setInner(next);
        onChange?.(next);
      }}
      className={className}
    >
      <T.List
        ref={list}
        aria-label={label}
        activateOnFocus
        className={cx("relative flex overflow-x-auto [scrollbar-width:none]", pill ? "w-fit max-w-full gap-1 rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" : "-mx-2 gap-5 px-2 sm:gap-6")}
      >
        {!pill && <span aria-hidden className="absolute inset-x-2 bottom-0 h-px bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]" />}
        {bar && (
          <span
            aria-hidden
            className={cx(
              "absolute motion-reduce:!transition-none",
              pill ? "top-1 bottom-1 rounded-[7px] bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.08),0_3px_10px_-4px_rgb(0_0_0/0.18),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]" : "bottom-0 h-0.5 rounded-full bg-brand",
            )}
            // perf-ok: a 2px indicator bar; left/right animate so its ends move at different speeds, once per change.
            style={{ left: bar.l, right: bar.r, transition: `left ${seen.dir === 1 ? slow : fast}, right ${seen.dir === 1 ? fast : slow}` }}
          />
        )}
        {tabs.map((t, i) => (
          <T.Tab
            key={t.value}
            value={t.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={cx(
              "group/tab relative z-10 inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] text-mute outline-none transition-colors duration-300 hover:text-ink data-[active]:text-ink",
              pill
                ? "h-8 rounded-[7px] px-3.5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50"
                : "h-11 before:absolute before:-inset-x-2 before:inset-y-1.5 before:-z-10 before:rounded-md before:transition-colors before:duration-200 hover:before:bg-ink/4 focus-visible:before:ring-2 focus-visible:before:ring-inset focus-visible:before:ring-brand/60",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span className="rounded-[5px] bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)] px-1.5 text-[11px] leading-[18px] tabular-nums text-mute transition-colors duration-300 group-data-[active]/tab:bg-brand group-data-[active]/tab:text-on-brand">
                {t.count}
              </span>
            )}
          </T.Tab>
        ))}
      </T.List>
      <style href="asta-base-tabs" precedence="asta">{`@keyframes kit-tab-in { from { opacity: 0; transform: translateX(var(--kit-tab-x, 0)) } }`}</style>
      {tabs.map((t) => (
        <T.Panel key={t.value} value={t.value} style={{ ["--kit-tab-x" as string]: `${seen.dir * 20}px` }} className="pt-5 outline-none animate-[kit-tab-in_.4s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:!animate-none">
          {t.content}
        </T.Panel>
      ))}
    </T.Root>
  );
}

export default Tabs;
