"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type UiItem } from "@/lib/ui-catalog";

import Icon from "@/components/icons/Icon";
import type { CoreIconName } from "@/components/icons/core";
import { LAYERS } from "@/lib/kit";
import { KINDS } from "@/lib/lab";

export const GUIDES: { href: string; title: string; icon: CoreIconName }[] = [
  { href: "/introduction", title: "Introduction", icon: "book" },
  { href: "/installation", title: "Installation", icon: "download" },
  { href: "/skill", title: "AI agents", icon: "sparkle" },
  { href: "/css", title: "HTML + CSS", icon: "code" },
  { href: "/prompts", title: "Prompts", icon: "message" },
  { href: "/changelog", title: "Changelog", icon: "clock" },
];

type Item = { href: string; title: string };
type Sub = { key: string; n: number; label: string; items: Item[] };
type Tree = { key: string; label: string; icon: CoreIconName; subs: Sub[] };

const ROW = "flex w-full items-center rounded-[9px] text-left outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-accent)]";
const EASE = "ease-[cubic-bezier(.16,1,.3,1)]";

/** Opens and closes with the grid-rows trick, so nothing is measured. Closed content leaves the tab order. */
function Fold({ id, open, children }: { id: string; open: boolean; children: React.ReactNode }) {
  return (
    // perf-ok: a folding nav group, the one place a height change is the point.
    <div id={id} inert={!open} className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${EASE} ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

const Chevron = ({ open }: { open: boolean }) => (
  <Icon name="chevron-right" className={`ml-auto h-4 w-4 text-mute transition-transform duration-300 motion-reduce:transition-none ${EASE} ${open ? "rotate-90" : ""}`} />
);

/**
 * Docs index as a tree: guides with icons, then Kit and Motion lab, each folding into numbered groups and then
 * components. The branch with the current page starts open. Filtering opens every branch that has a match. In the
 * filter, ↑ ↓ pick a result, Enter opens it and Esc clears.
 */
export function Index({ items, onNavigate }: { items: UiItem[]; onNavigate?: () => void }) {
  const path = usePathname();
  const router = useRouter();
  const nav = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  // What the reader opened or closed by hand. Anything untouched follows the current page.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  const term = q.trim().toLowerCase();
  const match = (t: string) => !term || t.toLowerCase().includes(term);
  const pick = (group: string) => items.filter((b) => b.group === group && match(b.title)).map((b) => ({ href: `/${b.slug}`, title: b.title }));

  const guides = GUIDES.filter((g) => match(g.title));
  const trees = (
    [
    { key: "kit", label: "Kit", icon: "layers", subs: LAYERS.map((l, i) => ({ key: `kit/${l}`, n: i + 1, label: l, items: pick(l) })) },
    { key: "motion", label: "Motion lab", icon: "wave", subs: KINDS.map((k, i) => ({ key: `motion/${k}`, n: i + 1, label: k, items: pick(`Motion · ${k}`) })) },
    ] as Tree[]
  )
    .map((t) => ({ ...t, subs: t.subs.filter((s) => s.items.length) }))
    .filter((t) => t.subs.length);

  const flat: Item[] = [...guides, ...trees.flatMap((t) => t.subs.flatMap((s) => s.items))];
  const picked = term && flat.length ? flat[Math.min(cursor, flat.length - 1)].href : null;

  const hasPage = (list: Item[]) => list.some((it) => it.href === path);
  const isOpen = (key: string, list: Item[]) => (term ? true : (toggled[key] ?? hasPage(list)));
  const toggle = (key: string, list: Item[]) => setToggled((t) => ({ ...t, [key]: !isOpen(key, list) }));

  const filter = (v: string) => {
    setQ(v);
    setCursor(0);
    nav.current?.closest<HTMLElement>("[data-scroll]")?.scrollTo({ top: 0 });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (q) filter("");
      else input.current?.blur();
    } else if (term && flat.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const next = (Math.min(cursor, flat.length - 1) + (e.key === "ArrowDown" ? 1 : -1) + flat.length) % flat.length;
      setCursor(next);
      nav.current?.querySelector(`[href="${CSS.escape(flat[next].href)}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && picked) {
      e.preventDefault();
      router.push(picked);
      filter("");
      input.current?.blur();
      onNavigate?.();
    }
  };

  // "/" focuses the filter (unless typing somewhere else).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA/.test(t.tagName) && !t.isContentEditable && input.current?.offsetParent) {
        e.preventDefault();
        input.current.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const link = (it: Item, className: string, children: React.ReactNode) => {
    const on = it.href === path;
    const hit = it.href === picked;
    return (
      <Link
        href={it.href}
        id={`docs-${it.href.slice(1)}`}
        onClick={() => {
          if (term) filter("");
          onNavigate?.();
        }}
        aria-current={on ? "page" : undefined}
        className={`${ROW} ${className} ${on ? "ui-key font-medium text-ink" : hit ? "ui-key text-ink" : "text-ink-2 hover:bg-[color-mix(in_srgb,var(--color-ink)_4.5%,transparent)] hover:text-ink"}`}
      >
        {children}
      </Link>
    );
  };

  const label = "px-2.5 pb-1.5 pt-1 text-[12.5px] font-medium text-mute";

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-1.5 bg-[var(--color-chrome)] px-1.5 pb-3 pt-4">
        <label className="flex h-8 items-center gap-2 rounded-lg bg-paper px-2.5 text-[13px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)] focus-within:shadow-[inset_0_0_0_1px_var(--color-accent),0_0_0_3px_color-mix(in_srgb,var(--color-accent)_15%,transparent)]">
          <Icon name="search" className="h-3.5 w-3.5" />
          <input
            ref={input}
            value={q}
            onChange={(e) => filter(e.target.value)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={!!term}
            aria-controls="docs-index"
            aria-activedescendant={picked ? `docs-${picked.slice(1)}` : undefined}
            placeholder="Filter"
            aria-label="Filter components"
            className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-mute"
          />
          {q ? (
            <button type="button" onClick={() => filter("")} className="text-mute hover:text-ink" aria-label="Clear filter">
              <Icon name="x" className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="kbd max-lg:hidden">/</span>
          )}
        </label>
      </div>

      <nav ref={nav} id="docs-index" aria-label="Docs">
        {guides.length > 0 && (
          <section className="pb-5">
            <h2 className={label}>Get started</h2>
            <ul className="space-y-0.5">
              {guides.map((g) => (
                <li key={g.href}>
                  {link(
                    g,
                    "h-8 gap-2.5 px-2.5 text-[13.5px]",
                    <>
                      <Icon name={g.icon} className="h-[18px] w-[18px] text-mute" />
                      {g.title}
                    </>,
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {trees.length > 0 && (
          <section className="pb-4">
            <h2 className={label}>Components</h2>
            <ul className="space-y-0.5">
              {trees.map((t) => {
                const all = t.subs.flatMap((s) => s.items);
                const open = isOpen(t.key, all);
                const id = `docs-tree-${t.key}`;
                return (
                  <li key={t.key}>
                    <button type="button" onClick={() => toggle(t.key, all)} aria-expanded={open} aria-controls={id} className={`${ROW} h-8 gap-2.5 px-2.5 text-[13.5px] ${hasPage(all) ? "text-ink" : "text-ink-2 hover:bg-[color-mix(in_srgb,var(--color-ink)_4.5%,transparent)] hover:text-ink"}`}>
                      <Icon name={t.icon} className={`h-[18px] w-[18px] ${hasPage(all) ? "text-ink" : "text-mute"}`} />
                      {t.label}
                      <Chevron open={open} />
                    </button>
                    <Fold id={id} open={open}>
                      <ul className="space-y-0.5 pb-1 pt-0.5">
                        {t.subs.map((s) => {
                          const subOpen = isOpen(s.key, s.items);
                          const subId = `docs-tree-${s.key}`;
                          return (
                            <li key={s.key}>
                              <button
                                type="button"
                                onClick={() => toggle(s.key, s.items)}
                                aria-expanded={subOpen}
                                aria-controls={subId}
                                className={`${ROW} h-8 gap-2.5 pl-4 pr-2.5 text-[13.5px] ${hasPage(s.items) ? "text-ink" : "text-ink-2 hover:bg-[color-mix(in_srgb,var(--color-ink)_4.5%,transparent)] hover:text-ink"}`}
                              >
                                <span className="w-3 font-mono text-[12px] tabular-nums text-mute">{s.n}</span>
                                {s.label}
                                <Chevron open={subOpen} />
                              </button>
                              <Fold id={subId} open={subOpen}>
                                <ul className="ml-[1.625rem] space-y-px border-l border-ink/10 py-1 pl-2">
                                  {s.items.map((it) => (
                                    <li key={it.href}>{link(it, "h-[30px] truncate px-2.5 text-[13px]", it.title)}</li>
                                  ))}
                                </ul>
                              </Fold>
                            </li>
                          );
                        })}
                      </ul>
                    </Fold>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {guides.length === 0 && trees.length === 0 && <p className="px-3 text-[14px] text-mute">Nothing called that.</p>}
      </nav>
    </div>
  );
}

/** Desktop only: a sticky column. On smaller screens the same index opens as a sheet from the panel bar (PanelBar) and sits in the header menu (MobileMenu). */
export default function Sidebar({ items }: { items: UiItem[] }) {
  const path = usePathname();
  const aside = useRef<HTMLElement>(null);

  // Keep the current page in view inside the sticky column: placed at once on first load, eased after that.
  const placed = useRef(false);
  useEffect(() => {
    const box = aside.current;
    const el = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !el) return;
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (top < 110 || top > box.clientHeight - 60) box.scrollTo({ top: box.scrollTop + top - box.clientHeight / 3, behavior: placed.current ? "smooth" : "instant" });
    placed.current = true;
  }, [path]);

  return (
    <aside ref={aside} className="sticky top-14 hidden h-[calc(100svh-3.5rem)] -ml-1.5 w-[14.25rem] shrink-0 overflow-y-auto overscroll-contain px-1.5 pb-12 [scrollbar-color:transparent_transparent] [scrollbar-width:thin] hover:[scrollbar-color:color-mix(in_srgb,var(--color-ink)_18%,transparent)_transparent] lg:block" data-lenis-prevent data-scroll>
      <Index items={items} />
      <a href="https://astabyte.com/contact?utm_source=ui&utm_campaign=sidebar" className="ui-panel group mt-10 block rounded-[12px] p-4">
        <span className="label text-accent">Astabyte studio</span>
        <span className="mt-2 block text-[15px] leading-snug text-ink">Need a product that feels like this?</span>
        <span className="mt-3 flex items-center gap-2 text-[14px] text-mute transition-colors group-hover:text-ink">
          Work with us <span className="btn-arrow" />
        </span>
      </a>
    </aside>
  );
}
