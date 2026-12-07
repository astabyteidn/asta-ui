"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "cubic-bezier(.16,1,.3,1)";

export interface RailPage {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Small count on the right. */
  badge?: number;
  /** One level of nested pages. The row becomes a folder that opens and closes. */
  children?: RailPage[];
}

export interface RailApp {
  id: string;
  label: string;
  icon: ReactNode;
  /** Shown as a dot on the rail icon, with the number in its label. */
  badge?: number;
  pages: RailPage[];
}

export interface RailPanelSidebarProps {
  apps: RailApp[];
  /** Controlled app. */
  app?: string;
  defaultApp?: string;
  onAppChange?: (id: string) => void;
  /** Controlled page. */
  page?: string;
  defaultPage?: string;
  onNavigate?: (page: string, app: string) => void;
  /** Controlled panel state. */
  panelOpen?: boolean;
  defaultPanelOpen?: boolean;
  onPanelOpenChange?: (open: boolean) => void;
  /** Logo at the top of the rail. */
  logo?: ReactNode;
  /** Pinned to the bottom of the rail, e.g. an avatar button. */
  railFooter?: ReactNode;
  /** Something above the page list, e.g. a "New" button. */
  panelAction?: ReactNode;
  className?: string;
}

/**
 * A two-level sidebar: a narrow rail of apps and a panel with the pages of the one you picked, folders
 * included. Pick the current app again to fold the panel away, any app to bring it back. The rail answers to
 * the arrow keys, and every icon has a tooltip.
 */
export function RailPanelSidebar({
  apps,
  app,
  defaultApp,
  onAppChange,
  page,
  defaultPage,
  onNavigate,
  panelOpen,
  defaultPanelOpen = true,
  onPanelOpenChange,
  logo,
  railFooter,
  panelAction,
  className,
}: RailPanelSidebarProps) {
  const uid = useId();
  const [appIn, setAppIn] = useState(defaultApp ?? apps[0]?.id ?? "");
  const [pageIn, setPageIn] = useState(defaultPage ?? apps[0]?.pages[0]?.id ?? "");
  const [openIn, setOpenIn] = useState(defaultPanelOpen);
  const [folders, setFolders] = useState<Record<string, boolean>>({});
  const curApp = app ?? appIn;
  const curPage = page ?? pageIn;
  const open = panelOpen ?? openIn;
  const current = apps.find((a) => a.id === curApp) ?? apps[0];
  const rail = useRef<HTMLDivElement>(null);

  const setOpen = (v: boolean) => {
    if (panelOpen === undefined) setOpenIn(v);
    onPanelOpenChange?.(v);
  };

  const pickApp = (id: string) => {
    if (id === curApp) return setOpen(!open);
    if (app === undefined) setAppIn(id);
    onAppChange?.(id);
    if (!open) setOpen(true);
  };

  const go = (id: string) => {
    if (page === undefined) setPageIn(id);
    onNavigate?.(id, curApp);
  };

  const railKey = (e: KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const btns = Array.from(rail.current?.querySelectorAll<HTMLButtonElement>("button[data-app]") ?? []);
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    const n = e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : e.key === "ArrowDown" ? (i + 1) % btns.length : (i - 1 + btns.length) % btns.length;
    e.preventDefault();
    btns[n]?.focus();
  };

  const row = (p: RailPage, depth: number) => {
    const on = p.id === curPage;
    const kids = p.children?.length ? p.children : null;
    const isOpen = folders[p.id] ?? kids?.some((k) => k.id === curPage) ?? false;
    const panelId = `${uid}-${p.id}`;
    return (
      <li key={p.id}>
        <button
          type="button"
          aria-current={on ? "page" : undefined}
          aria-expanded={kids ? isOpen : undefined}
          aria-controls={kids ? panelId : undefined}
          onClick={() => (kids ? setFolders((f) => ({ ...f, [p.id]: !isOpen })) : go(p.id))}
          className={cx(
            "group/row flex h-8 w-full items-center gap-2 rounded-[7px] pr-2 text-left text-[13px] tracking-[-0.005em] outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0",
            depth ? "pl-8" : "pl-2",
            on ? "bg-paper font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-ink-2 hover:bg-[color-mix(in_srgb,var(--color-ink)_5%,transparent)] hover:text-ink",
          )}
        >
          {kids ? (
            <svg viewBox="0 0 24 24" className={cx("text-mute transition-transform duration-200 motion-reduce:transition-none", isOpen && "rotate-90")} style={{ transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m9 6 6 6-6 6" />
            </svg>
          ) : (
            p.icon && <span className={cx("flex", on ? "text-ink" : "text-mute")}>{p.icon}</span>
          )}
          <span className="flex-1 truncate">{p.label}</span>
          {p.badge ? (
            <span className="min-w-5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-center text-[11px] font-medium leading-none tabular-nums text-brand">
              {p.badge}
              <span className="sr-only"> unread</span>
            </span>
          ) : null}
        </button>
        {kids && (
          // perf-ok: a folder opens with grid rows, once per click.
          <div id={panelId} className="grid transition-[grid-template-rows] duration-300" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", transitionTimingFunction: EASE }} inert={!isOpen}>
            <ul className="relative flex min-h-0 flex-col gap-px overflow-hidden pt-px before:absolute before:bottom-1 before:left-[15px] before:top-1 before:w-px before:bg-line">{kids.map((k) => row(k, depth + 1))}</ul>
          </div>
        )}
      </li>
    );
  };

  return (
    <div
      // perf-ok: the panel column folds with grid columns, once per click, and its content only fades.
      className={cx("grid h-full transition-[grid-template-columns] duration-300 motion-reduce:transition-none", className)}
      style={{ gridTemplateColumns: open ? "60px 232px" : "60px 0px", transitionTimingFunction: EASE }}
    >
      <div ref={rail} onKeyDown={railKey} className="relative z-10 flex h-full flex-col items-center gap-1 bg-[color-mix(in_srgb,var(--color-ink)_4%,var(--color-paper-2))] py-3 shadow-[inset_-1px_0_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
        {logo && <div className="mb-2 grid h-9 w-9 place-items-center">{logo}</div>}
        <nav aria-label="Apps" className="flex flex-col items-center gap-1">
          {apps.map((a) => {
            const on = a.id === curApp;
            return (
              <div key={a.id} className="group/app relative">
                <button
                  type="button"
                  data-app={a.id}
                  aria-pressed={on}
                  aria-label={`${a.label}${a.badge ? `, ${a.badge} new` : ""}`}
                  aria-controls={`${uid}-panel`}
                  onClick={() => pickApp(a.id)}
                  className={cx(
                    "relative grid h-10 w-10 place-items-center rounded-[9px] outline-none transition-[background-color,color,transform] duration-150 active:scale-95 focus-visible:ring-2 focus-visible:ring-brand/50 [&_svg]:h-[19px] [&_svg]:w-[19px]",
                    on ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_4px_10px_-4px_color-mix(in_srgb,var(--color-ink)_14%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-mute hover:bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:text-ink",
                  )}
                >
                  {a.icon}
                  {a.badge ? <span aria-hidden className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand shadow-[0_0_0_2px_var(--color-paper)]" /> : null}
                </button>
                {on && <span aria-hidden className="absolute -left-[10px] top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand" />}
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-full top-1/2 z-30 ml-2.5 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-[7px] bg-ink px-2 py-1 text-[12px] font-medium text-paper opacity-0 shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_8px_20px_-8px_rgb(0_0_0/0.45)] transition-[opacity,transform] duration-150 group-hover/app:translate-x-0 group-hover/app:opacity-100 group-has-[:focus-visible]/app:translate-x-0 group-has-[:focus-visible]/app:opacity-100"
                >
                  {a.label}
                </span>
              </div>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col items-center gap-1">
          <button
            type="button"
            aria-label={open ? "Hide panel" : "Show panel"}
            aria-expanded={open}
            aria-controls={`${uid}-panel`}
            onClick={() => setOpen(!open)}
            className="grid h-9 w-9 place-items-center rounded-[8px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4.5 5.5h15v13h-15ZM9.5 5.5v13" />
              <path d={open ? "M15.5 10l-2 2 2 2" : "M13.5 10l2 2-2 2"} />
            </svg>
          </button>
          {railFooter}
        </div>
      </div>

      <div className="h-full min-w-0 overflow-hidden">
      <div
        id={`${uid}-panel`}
        inert={!open}
        className={cx("flex h-full w-[232px] min-w-0 flex-col bg-paper-2 shadow-[inset_-1px_0_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)] transition-[opacity,transform] duration-300 motion-reduce:transition-none", open ? "opacity-100" : "-translate-x-2 opacity-0")}
        style={{ transitionTimingFunction: EASE }}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 px-4">
          <p className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">{current?.label}</p>
          {panelAction}
        </div>
        <nav aria-label={`${current?.label ?? ""} pages`} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 pb-3">
          <ul key={current?.id} className="flex flex-col gap-px">
            {current?.pages.map((p) => row(p, 0))}
          </ul>
        </nav>
      </div>
      </div>
    </div>
  );
}

export default RailPanelSidebar;
