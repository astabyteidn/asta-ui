"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { avatarFill, initials } from "@/components/kit/avatar";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui142-in { from { opacity: 0; transform: translateY(-4px) scale(.97) } }
@keyframes aui142-spin { to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: reduce) { .aui142 * { animation: none !important; transition-duration: 0s !important } }`;

export interface AccountWorkspace {
  id: string;
  name: string;
  /** e.g. "Pro · 12 members". */
  meta?: string;
}

export interface AccountLink {
  label: string;
  icon?: ReactNode;
  /** Display only, e.g. "⌘,". */
  shortcut?: string;
  onSelect?: () => void;
}

export type AccountTheme = "light" | "dark" | "system";

export interface AccountMenuProps {
  name?: string;
  email?: string;
  workspaces?: AccountWorkspace[];
  /** Current workspace id. */
  workspace?: string;
  /** Switch workspace. Return a promise to show a spinner on that row until it resolves. */
  onWorkspaceChange?: (id: string) => Promise<void> | void;
  links?: AccountLink[];
  theme?: AccountTheme;
  onThemeChange?: (t: AccountTheme) => void;
  onSignOut?: () => void;
  /** Collapse the trigger to the avatar alone. */
  compact?: boolean;
  align?: "start" | "end";
  className?: string;
}

const I = (d: string) => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const WS: AccountWorkspace[] = [
  { id: "studio", name: "Astabyte Studio", meta: "Pro · 12 members" },
  { id: "labs", name: "Astabyte Labs", meta: "Free · 3 members" },
];
/** The icons the default links use, for your own `links`. */
export const accountIcons = {
  profile: I("M8 8a2.75 2.75 0 1 0 0-5.5A2.75 2.75 0 0 0 8 8ZM3 13.5c.6-2.3 2.6-3.5 5-3.5s4.4 1.2 5 3.5"),
  settings: I("M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"),
  billing: I("M2 4h12v8H2zM2 6.5h12M4.5 10h2"),
};
const LINKS: AccountLink[] = [
  { label: "Profile", icon: accountIcons.profile },
  { label: "Settings", icon: accountIcons.settings, shortcut: "⌘," },
  { label: "Billing", icon: accountIcons.billing },
];
const THEMES: { v: AccountTheme; label: string; d: string }[] = [
  { v: "light", label: "Light", d: "M8 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" },
  { v: "dark", label: "Dark", d: "M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5Z" },
  { v: "system", label: "System", d: "M2 3h12v8H2zM6 14h4M8 11v3" },
];

const ITEM =
  "flex h-9 w-full cursor-pointer select-none items-center gap-2.5 rounded-[8px] px-2.5 text-left text-[13.5px] text-ink outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:bg-paper-2 [&>svg]:text-mute";

function Avatar({ name, size }: { name: string; size: number }) {
  return (
    <span aria-hidden className={cx("grid shrink-0 select-none place-items-center rounded-full font-medium", avatarFill(name))} style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials(name)}
    </span>
  );
}

/**
 * The account menu behind your avatar: who you are, which workspace you're in (switch it in place, with a spinner
 * on the row while it loads), your links, a three-way theme choice and Sign out. Arrow keys move through every
 * item, Left and Right move within the theme row, Escape closes and returns focus.
 */
export function AccountMenu({
  name = "Nadia Halim",
  email = "nadia@astabyte.com",
  workspaces = WS,
  workspace,
  onWorkspaceChange,
  links = LINKS,
  theme: themeProp,
  onThemeChange,
  onSignOut,
  compact,
  align = "end",
  className,
}: AccountMenuProps) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [ws, setWs] = useState(workspace ?? workspaces[0]?.id);
  const current = workspace ?? ws;
  const [switching, setSwitching] = useState<string | null>(null);
  const [themeInner, setThemeInner] = useState<AccountTheme>("system");
  const theme = themeProp ?? themeInner;
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>("[data-mi]")?.focus({ preventScroll: true });
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const close = () => {
    setOpen(false);
    btn.current?.focus({ preventScroll: true });
  };
  const onKey = (e: KeyboardEvent) => {
    const list = Array.from(menu.current?.querySelectorAll<HTMLElement>("[data-mi]") ?? []);
    const el = document.activeElement as HTMLElement;
    const i = list.indexOf(el);
    const inTheme = el?.dataset.theme !== undefined;
    let n = -1;
    if (e.key === "ArrowDown") {
      // From the theme row, skip its siblings and land on the next item below.
      n = i + 1;
      if (inTheme) while (list[n]?.dataset.theme !== undefined) n++;
      n %= list.length;
    } else if (e.key === "ArrowUp") {
      n = i - 1;
      if (inTheme) while (list[n]?.dataset.theme !== undefined) n--;
      n = (n + list.length) % list.length;
    } else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && inTheme) n = i + (e.key === "ArrowRight" ? 1 : -1);
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = list.length - 1;
    else if (e.key === "Tab") return setOpen(false);
    else if (e.key !== "Escape") return;
    e.preventDefault();
    if (e.key === "Escape") return close();
    if (inTheme && (e.key === "ArrowRight" || e.key === "ArrowLeft") && list[n]?.dataset.theme === undefined) return;
    list[n]?.focus();
  };

  async function pick(id: string) {
    if (id === current || switching) return;
    setSwitching(id);
    try {
      await onWorkspaceChange?.(id);
      if (!alive.current) return;
      setWs(id);
      setSwitching(null);
      close();
    } catch {
      if (alive.current) setSwitching(null);
    }
  }
  const setTheme = (t: AccountTheme) => {
    setThemeInner(t);
    onThemeChange?.(t);
  };
  const run = (fn?: () => void) => {
    close();
    fn?.();
  };

  const wsName = workspaces.find((w) => w.id === current)?.name ?? "";

  return (
    <div ref={root} className={cx("aui142 relative inline-block", className)}>
      <style href="asta-dropdown-menu-aui-142" precedence="asta">{CSS}</style>
      <button
        ref={btn}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${uid}-m` : undefined}
        aria-label={compact ? `Account: ${name}, ${wsName}` : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cx(
          "inline-flex items-center gap-2.5 rounded-[10px] text-left outline-none transition-[background-color,box-shadow] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50 aria-expanded:bg-paper-2 aria-expanded:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
          compact ? "h-11 w-11 justify-center sm:h-9 sm:w-9" : "h-11 py-1 pl-1.5 pr-2.5",
        )}
      >
        <Avatar name={name} size={30} />
        {!compact && (
          <>
            <span className="min-w-0 max-sm:hidden">
              <span className="block max-w-[150px] truncate text-[13px] font-medium leading-tight tracking-[-0.01em] text-ink">{name}</span>
              <span className="block max-w-[150px] truncate text-[11.5px] leading-tight text-mute">{wsName}</span>
            </span>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-mute max-sm:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m7 9 5-5 5 5" />
              <path d="m7 15 5 5 5-5" />
            </svg>
          </>
        )}
      </button>

      {open && (
        <div
          ref={menu}
          id={`${uid}-m`}
          role="menu"
          aria-label="Account"
          onKeyDown={onKey}
          className={cx(
            "absolute top-full z-30 mt-2 w-[280px] max-w-[calc(100vw-40px)] rounded-[12px] bg-paper p-1.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]",
            align === "end" ? "right-0" : "left-0",
          )}
          style={{ animation: "aui142-in .2s cubic-bezier(.16,1,.3,1) both", transformOrigin: align === "end" ? "top right" : "top left" }}
        >
          <div className="mb-1.5 flex items-center gap-3 rounded-[10px] bg-paper-2 px-2.5 py-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <Avatar name={name} size={36} />
            <div className="min-w-0">
              <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{name}</p>
              <p className="truncate text-[12px] text-mute">{email}</p>
            </div>
          </div>

          <div role="group" aria-labelledby={`${uid}-w`}>
            <p id={`${uid}-w`} className="px-2.5 pb-1 pt-1 text-[12px] font-medium text-mute">
              Workspaces
            </p>
            {workspaces.map((w) => {
              const on = w.id === current;
              const busy = switching === w.id;
              return (
                <button key={w.id} type="button" data-mi role="menuitemradio" aria-checked={on} tabIndex={-1} aria-busy={busy || undefined} onClick={() => pick(w.id)} className={cx(ITEM, "h-auto py-1.5")}>
                  <span aria-hidden className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-[8px] text-[12px] font-medium transition-[background-color,color] duration-150", on ? "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]" : "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
                    {w.name.replace(/^Astabyte\s*/, "").trim()[0] ?? w.name[0]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium tracking-[-0.005em]">{w.name}</span>
                    {w.meta && <span className="block truncate text-[11.5px] text-mute">{w.meta}</span>}
                  </span>
                  {busy ? (
                    <svg viewBox="0 0 16 16" className="h-4 w-4 text-ink-2" fill="none" aria-label="Switching" style={{ animation: "aui142-spin .8s linear infinite" }}>
                      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
                      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  ) : (
                    on && (
                      <svg viewBox="0 0 16 16" className="h-4 w-4 !text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="m3.5 8.5 3 3 6-7" />
                      </svg>
                    )
                  )}
                </button>
              );
            })}
          </div>
          <div role="separator" className="mx-2 my-1.5 h-px bg-line" />

          {links.map((l) => (
            <button key={l.label} type="button" data-mi role="menuitem" tabIndex={-1} onClick={() => run(l.onSelect)} className={ITEM}>
              {l.icon}
              <span className="flex-1">{l.label}</span>
              {l.shortcut && <kbd className="rounded-[5px] bg-paper-2 px-1.5 font-sans text-[11px] leading-[1.6] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{l.shortcut}</kbd>}
            </button>
          ))}

          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
            <span id={`${uid}-t`} className="text-[13.5px] text-ink">
              Theme
            </span>
            <div role="group" aria-labelledby={`${uid}-t`} className="flex rounded-[8px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              {THEMES.map((t) => (
                <button
                  key={t.v}
                  type="button"
                  data-mi
                  data-theme={t.v}
                  role="menuitemradio"
                  aria-checked={theme === t.v}
                  aria-label={t.label}
                  title={t.label}
                  tabIndex={-1}
                  onClick={() => setTheme(t.v)}
                  className="grid h-7 w-8 place-items-center rounded-[6px] text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-checked:bg-paper aria-checked:text-ink aria-checked:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
                >
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={t.d} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
          <div role="separator" className="mx-2 my-1.5 h-px bg-line" />
          <button type="button" data-mi role="menuitem" tabIndex={-1} onClick={() => run(onSignOut)} className={ITEM}>
            {I("M9.5 3.5H12.5v9H9.5M6.5 5 3.5 8l3 3M3.5 8h6")}
            <span className="flex-1">Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default AccountMenu;
