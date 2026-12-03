"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Ways to install, as tabs instead of a long list of steps. Every panel is rendered on the server and stays in the
 * DOM, so the page is static and anchors like #cli still open the right tab.
 */
export default function InstallTabs({ items }: { items: { id: string; label: string; body: ReactNode }[] }) {
  const [tab, setTab] = useState(items[0].id);
  // A link to #cli, #package… opens that tab.
  const ids = items.map((i) => i.id).join(" ");
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.slice(1);
      if (ids.split(" ").includes(h)) setTab(h);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [ids]);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className="overflow-hidden rounded-[14px] bg-paper shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_1px_2px_rgb(0_0_0/0.04)]">
      <div role="tablist" aria-label="Ways to install" className="flex gap-1 overflow-x-auto border-b border-line px-2.5 pt-2 [scrollbar-width:none]">
        {items.map((it, j) => (
          <button
            key={it.id}
            ref={(el) => {
              refs.current[j] = el;
            }}
            id={`tab-${it.id}`}
            type="button"
            role="tab"
            aria-selected={tab === it.id}
            aria-controls={it.id}
            tabIndex={tab === it.id ? 0 : -1}
            onClick={() => setTab(it.id)}
            onKeyDown={(e) => {
              if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
              e.preventDefault();
              const n = (j + (e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length;
              setTab(items[n].id);
              refs.current[n]?.focus();
            }}
            className={`relative h-9 shrink-0 whitespace-nowrap rounded-t-[7px] px-3 text-[13.5px] font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent/40 ${
              tab === it.id ? "text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-ink" : "text-mute hover:text-ink"
            }`}
          >
            {it.label}
          </button>
        ))}
      </div>
      {items.map((it) => (
        <div key={it.id} id={it.id} role="tabpanel" aria-labelledby={`tab-${it.id}`} hidden={tab !== it.id} className="scroll-mt-28 p-4 sm:p-5">
          {it.body}
        </div>
      ))}
    </div>
  );
}
