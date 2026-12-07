"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface MegaLink {
  label: string;
  description?: string;
  href: string;
  /** A 16px icon. */
  icon?: ReactNode;
  /** A short tag after the label, e.g. "New". */
  tag?: string;
}

export interface MegaMenu {
  id: string;
  label: string;
  /** A plain link instead of a panel. */
  href?: string;
  sections?: { title: string; links: MegaLink[] }[];
  /** A card at the side of the panel. */
  feature?: { eyebrow: string; title: string; href: string; cta: string };
}

export interface MegaMenubarProps {
  menus?: MegaMenu[];
  /** Accessible name for the bar. */
  label?: string;
  /** Called when a link is picked. Call `preventDefault` on the event to route yourself. */
  onNavigate?: (href: string, e: MouseEvent) => void;
  /** "parent" drops the panel from the nearest positioned parent (e.g. a full-width header) instead of the bar. */
  anchor?: "bar" | "parent";
  className?: string;
}

const CSS = `
@keyframes aui183-in { from { opacity: 0; transform: translateY(-6px) scale(.98) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui183 * { animation: none !important; transition: none !important } }
`;

const i = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const MENUS: MegaMenu[] = [
  {
    id: "product",
    label: "Product",
    sections: [
      {
        title: "Build",
        links: [
          { label: "Sites", description: "Templates, previews and one-click deploys", href: "#sites", icon: i("M2.5 3.5h11v9h-11zM2.5 6h11") },
          { label: "CMS", description: "Content your editors can publish alone", href: "#cms", icon: i("M3.5 2.5h9v11h-9zM5.5 5.5h5M5.5 8h5M5.5 10.5h3") },
          { label: "Forms", description: "Collect leads straight into your CRM", href: "#forms", icon: i("M3 4h10M3 8h10M3 12h6"), tag: "New" },
        ],
      },
      {
        title: "Run",
        links: [
          { label: "Analytics", description: "Pageviews without cookies", href: "#analytics", icon: i("M3 13V8M8 13V3M13 13v-6") },
          { label: "Edge network", description: "Served close to your visitors", href: "#edge", icon: i("M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2.5 8h11M8 2.5c1.6 1.6 2.3 3.4 2.3 5.5S9.6 11.9 8 13.5M8 2.5C6.4 4.1 5.7 5.9 5.7 8S6.4 11.9 8 13.5") },
        ],
      },
    ],
    feature: { eyebrow: "Changelog", title: "Deploy previews now comment on your pull requests.", href: "#changelog", cta: "Read the update" },
  },
  {
    id: "solutions",
    label: "Solutions",
    sections: [
      {
        title: "By team",
        links: [
          { label: "Agencies", description: "Many clients, one dashboard", href: "#agencies", icon: i("M2.5 13.5v-1a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3v1M6 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM11 7.5a1.75 1.75 0 1 0 0-3.5M13.5 13.5v-1a2.5 2.5 0 0 0-2-2.45") },
          { label: "Marketing", description: "Ship landing pages without a ticket", href: "#marketing", icon: i("M3 6.5v3l8 3.5v-10zM3 9.5l1 4h2l-1-3.5") },
        ],
      },
      {
        title: "By size",
        links: [
          { label: "Small business", description: "A shop and a site in an afternoon", href: "#smb", icon: i("M2.5 6.5 4 2.5h8l1.5 4M2.5 6.5h11v7h-11zM6.5 13.5v-4h3v4") },
          { label: "Enterprise", description: "SSO, audit logs and a named contact", href: "#enterprise", icon: i("M3 13.5v-11h6v11M9 6h4v7.5M5 5h2M5 7.5h2M5 10h2") },
        ],
      },
    ],
    feature: { eyebrow: "Case study", title: "How Kopi Senja cut page load time by half.", href: "#kopi-senja", cta: "Read the story" },
  },
  {
    id: "resources",
    label: "Resources",
    sections: [
      {
        title: "Learn",
        links: [
          { label: "Docs", href: "#docs", icon: i("M3.5 2.5h6l3 3v8h-9zM9.5 2.5v3h3") },
          { label: "Guides", href: "#guides", icon: i("M2.5 3.5h4a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 0-1.5-1.5h-4zM13.5 3.5h-4A1.5 1.5 0 0 0 8 5v8.5A1.5 1.5 0 0 1 9.5 12h4z") },
          { label: "Status", href: "#status", icon: i("M2 8h3l1.5-4 3 8L11 8h3") },
        ],
      },
    ],
  },
  { id: "pricing", label: "Pricing", href: "#pricing" },
];

/**
 * aui-183 · A marketing-site menu bar with wide panels: grouped links with a line each and a feature card. Hover
 * opens once a panel is open, arrows move across the bar and through the links, Esc and Tab close.
 */
export function MegaMenubar({ menus = MENUS, label = "Main", onNavigate, anchor = "bar", className }: MegaMenubarProps) {
  const uid = useId();
  const [open, setOpen] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  const [hi, setHi] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const tops = useRef<(HTMLElement | null)[]>([]);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);

  const count = (m: number) => (menus[m].sections?.reduce((n, s) => n + s.links.length, 0) ?? 0) + (menus[m].feature ? 1 : 0);
  const hasPanel = (m: number) => !!menus[m].sections?.length;

  useEffect(() => {
    if (open !== null && hi >= 0) links.current[hi]?.focus();
  }, [open, hi]);

  useEffect(() => {
    if (open === null) return;
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const show = (m: number | null, highlight = -1) => {
    setOpen(m !== null && hasPanel(m) ? m : null);
    setHi(highlight);
    if (m !== null) setFocus(m);
  };
  const close = (refocus = true) => {
    const m = open;
    show(null);
    if (refocus && m !== null) tops.current[m]?.focus();
  };

  const topKey = (e: KeyboardEvent, m: number) => {
    const n = menus.length;
    const go = (j: number) => {
      e.preventDefault();
      setFocus(j);
      tops.current[j]?.focus();
      if (open !== null) show(j);
    };
    if (e.key === "ArrowRight") go((m + 1) % n);
    else if (e.key === "ArrowLeft") go((m - 1 + n) % n);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(n - 1);
    else if (hasPanel(m) && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      show(m, 0);
    } else if (hasPanel(m) && e.key === "ArrowUp") {
      e.preventDefault();
      show(m, count(m) - 1);
    } else if (e.key === "Escape" && open !== null) {
      e.preventDefault();
      close();
    }
  };

  const linkKey = (e: KeyboardEvent, m: number) => {
    const n = count(m);
    const n2 = menus.length;
    const to = e.key === "ArrowDown" ? (hi + 1) % n : e.key === "ArrowUp" ? (hi - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to >= 0) {
      e.preventDefault();
      setHi(to);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") show(null);
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const j = (m + (e.key === "ArrowRight" ? 1 : -1) + n2) % n2;
      if (hasPanel(j)) show(j, 0);
      else {
        show(null);
        setFocus(j);
        tops.current[j]?.focus();
      }
    }
  };

  const topCls = (on: boolean) =>
    cx(
      "inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-[8px] px-2 text-[14px] sm:px-3 tracking-[-0.01em] outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
      on
        ? "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
        : "text-ink-2 hover:bg-paper-2/70 hover:text-ink",
    );

  let flat = -1;

  return (
    <div ref={root} className={cx("aui183", anchor === "bar" && "relative", className)}>
      <style href="asta-menubar-aui-183" precedence="asta">
        {CSS}
      </style>
      <div role="menubar" aria-label={label} className="flex flex-wrap items-center gap-0.5 max-sm:-ml-2">
        {menus.map((menu, m) =>
          menu.href && !hasPanel(m) ? (
            <a
              key={menu.id}
              ref={(el) => {
                tops.current[m] = el;
              }}
              role="menuitem"
              href={menu.href}
              tabIndex={focus === m ? 0 : -1}
              onKeyDown={(e) => topKey(e, m)}
              onFocus={() => setFocus(m)}
              onMouseEnter={() => open !== null && show(null)}
              onClick={(e) => onNavigate?.(menu.href!, e)}
              className={topCls(false)}
            >
              {menu.label}
            </a>
          ) : (
            <button
              key={menu.id}
              ref={(el) => {
                tops.current[m] = el;
              }}
              id={`${uid}-t${m}`}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={open === m}
              aria-controls={open === m ? `${uid}-p${m}` : undefined}
              tabIndex={focus === m ? 0 : -1}
              onClick={() => (open === m ? show(null) : show(m))}
              onMouseEnter={() => open !== null && open !== m && show(m)}
              onKeyDown={(e) => topKey(e, m)}
              onFocus={() => setFocus(m)}
              className={topCls(open === m)}
            >
              {menu.label}
              <svg viewBox="0 0 24 24" className={cx("h-3.5 w-3.5 text-mute transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)]", open === m && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          ),
        )}
      </div>

      {open !== null && (
        <div
          key={open}
          id={`${uid}-p${open}`}
          role="menu"
          aria-labelledby={`${uid}-t${open}`}
          className={cx("absolute top-[calc(100%+8px)] z-30 origin-top-left rounded-[12px]", anchor === "bar" ? "left-0 w-[min(680px,calc(100vw-32px))]" : "inset-x-2 sm:right-auto sm:w-[min(680px,calc(100%-16px))]", "bg-paper p-2 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_24px_48px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]")}
          style={{ animation: "aui183-in .24s cubic-bezier(.16,1,.3,1) both" }}
        >
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-[minmax(0,1fr)_220px]">
            <div className={cx("grid gap-x-2 gap-y-1", (menus[open].sections?.length ?? 0) > 1 && "sm:grid-cols-[repeat(2,minmax(0,1fr))]")}>
              {menus[open].sections?.map((s) => (
                <div key={s.title} role="group" aria-label={s.title} className="p-1">
                  <p className="px-2.5 pb-1.5 pt-2 text-[12px] text-mute" aria-hidden>
                    {s.title}
                  </p>
                  {s.links.map((l) => {
                    const k = ++flat;
                    return (
                      <a
                        key={l.href}
                        ref={(el) => {
                          links.current[k] = el;
                        }}
                        role="menuitem"
                        href={l.href}
                        tabIndex={-1}
                        onKeyDown={(e) => linkKey(e, open)}
                        onMouseEnter={() => setHi(k)}
                        onClick={(e) => {
                          onNavigate?.(l.href, e);
                          close(false);
                        }}
                        className="group flex items-start gap-3 rounded-[9px] px-2.5 py-2.5 outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50"
                      >
                        {l.icon && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] transition-[color] duration-150 [&_svg]:h-4 [&_svg]:w-4 group-hover:text-brand group-focus:text-brand">{l.icon}</span>}
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[13.5px] font-medium tracking-[-0.005em] text-ink">
                            {l.label}
                            {l.tag && <span className="rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-px text-[11px] font-medium text-brand">{l.tag}</span>}
                          </span>
                          {l.description && <span className="mt-0.5 block text-pretty text-[12.5px] leading-snug text-mute">{l.description}</span>}
                        </span>
                      </a>
                    );
                  })}
                </div>
              ))}
            </div>
            {menus[open].feature && (
              <a
                ref={(el) => {
                  links.current[count(open) - 1] = el;
                }}
                role="menuitem"
                href={menus[open].feature!.href}
                tabIndex={-1}
                onKeyDown={(e) => linkKey(e, open)}
                onMouseEnter={() => setHi(count(open) - 1)}
                onClick={(e) => {
                  onNavigate?.(menus[open].feature!.href, e);
                  close(false);
                }}
                className="group relative flex flex-col justify-between gap-4 overflow-hidden rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_6%,var(--color-paper-2))] focus-visible:ring-2 focus-visible:ring-brand/50 sm:gap-8"
              >
                <span>
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-mute">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
                    {menus[open].feature!.eyebrow}
                  </span>
                  <span className="mt-2.5 block text-balance text-[15px] font-medium leading-snug tracking-[-0.015em] text-ink">{menus[open].feature!.title}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-brand">
                  {menus[open].feature!.cta}
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M4 12h16" />
                    <path d="m14 6 6 6-6 6" />
                  </svg>
                </span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MegaMenubar;
