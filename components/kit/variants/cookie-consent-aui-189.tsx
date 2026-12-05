"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-cbar-up { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes asta-cbar-down { from { opacity: 0; transform: translateY(-14px) } to { opacity: 1; transform: none } }
@keyframes asta-cbar-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
@keyframes asta-cbar-chips { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-cbar, .asta-cbar * { animation: none !important } }
`;

export interface CookieBarCategory {
  id: string;
  label: string;
  /** Always on, shown as a locked chip. */
  required?: boolean;
  defaultOn?: boolean;
}

export type CookieBarConsent = Record<string, boolean>;

export interface CookieBarProps {
  categories?: CookieBarCategory[];
  /** One sentence. Say what the cookies do. */
  message?: ReactNode;
  policyHref?: string;
  /** Remembers the choice in localStorage. Without it, every visit asks again. */
  storageKey?: string;
  onConsent?: (consent: CookieBarConsent) => void;
  /** Edge of the screen it sits on. */
  position?: "bottom" | "top";
  /** Sit inside the nearest positioned parent instead of the viewport. */
  contained?: boolean;
  /** After a choice, leave a small button in the corner to change it later. On by default. */
  reopen?: boolean;
  className?: string;
}

const CATS: CookieBarCategory[] = [
  { id: "necessary", label: "Necessary", required: true },
  { id: "analytics", label: "Analytics", defaultOn: true },
  { id: "marketing", label: "Marketing" },
];

const initial = (cats: CookieBarCategory[]) => Object.fromEntries(cats.map((c) => [c.id, !!(c.required || c.defaultOn)]));

/**
 * aui-189 · A slim, one-line consent bar across the edge of the page with two equal buttons and a Choose link
 * that unfolds chip toggles in the same line. After a choice it shrinks to a small Privacy button in the
 * corner, so changing your mind later is one click away.
 */
export function CookieBar({
  categories = CATS,
  message = "We use cookies to keep you signed in and, with your OK, to count visits.",
  policyHref = "#cookies",
  storageKey,
  onConsent,
  position = "bottom",
  contained = false,
  reopen = true,
  className,
}: CookieBarProps) {
  const uid = useId();
  const [state, setState] = useState<"unknown" | "asking" | "decided">("unknown");
  const [choosing, setChoosing] = useState(false);
  const [prefs, setPrefs] = useState<CookieBarConsent>(() => initial(categories));
  const bar = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLButtonElement>(null);
  const reopenBtn = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<"bar" | "reopen" | null>(null);

  // Read a saved choice after mount, so server and client render the same first frame.
  useEffect(() => {
    let saved: CookieBarConsent | null = null;
    try {
      const raw = storageKey ? localStorage.getItem(storageKey) : null;
      saved = raw ? (JSON.parse(raw).consent as CookieBarConsent) : null;
    } catch {
      saved = null;
    }
    const t = setTimeout(() => {
      if (saved) setPrefs((p) => ({ ...p, ...saved }));
      setState(saved ? "decided" : "asking");
    }, 300);
    return () => clearTimeout(t);
  }, [storageKey]);

  useEffect(() => {
    if (focusAfter.current === "bar" && state === "asking") bar.current?.querySelector<HTMLElement>("button")?.focus();
    if (focusAfter.current === "reopen" && state === "decided") reopenBtn.current?.focus();
    focusAfter.current = null;
  }, [state]);
  useEffect(() => {
    if (choosing) chip.current?.focus();
  }, [choosing]);

  const decide = (consent: CookieBarConsent) => {
    try {
      if (storageKey) localStorage.setItem(storageKey, JSON.stringify({ consent, at: new Date().toISOString() }));
    } catch {
      // Private mode or blocked storage: the choice still applies to this visit.
    }
    setPrefs(consent);
    onConsent?.(consent);
    setChoosing(false);
    if (bar.current?.contains(document.activeElement)) focusAfter.current = "reopen";
    setState("decided");
  };
  const all = (on: boolean) => Object.fromEntries(categories.map((c) => [c.id, !!c.required || on]));

  const edge = position === "top" ? "top-0" : "bottom-0";
  const layer = contained ? "absolute" : "fixed";
  const btn = "inline-flex h-8 shrink-0 items-center justify-center rounded-[7px] px-3 text-[13px] font-medium outline-none transition-[transform,background-color] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50";

  if (state === "unknown") return null;

  if (state === "decided")
    return reopen ? (
      <button
        ref={reopenBtn}
        type="button"
        onClick={() => {
          focusAfter.current = "bar";
          setState("asking");
        }}
        className={cx(
          "asta-cbar z-40 inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-paper pl-2.5 pr-3 text-[12.5px] font-medium text-ink outline-none animate-[asta-cbar-pop_.3s_cubic-bezier(.16,1,.3,1)] focus-visible:ring-2 focus-visible:ring-brand/50",
          "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_8px_20px_-10px_rgb(0_0_0/0.35)] transition-[transform] duration-150 active:scale-[0.97]",
          layer,
          position === "top" ? "left-3 top-3" : "bottom-3 left-3",
        )}
      >
        <style href="asta-cookie-bar" precedence="asta">
          {CSS}
        </style>
        <svg viewBox="0 0 16 16" className="h-4 w-4 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M8 1.75 2.75 3.75v4c0 3.1 2.2 5.5 5.25 6.5 3.05-1 5.25-3.4 5.25-6.5v-4L8 1.75Z" />
        </svg>
        Privacy
        <span className="sr-only">, change cookie choices</span>
      </button>
    ) : null;

  return (
    <div
      ref={bar}
      role="region"
      aria-label="Cookie consent"
      onKeyDown={(e) => {
        if (e.key === "Escape" && choosing) {
          e.stopPropagation();
          setChoosing(false);
        }
      }}
      className={cx(
        "asta-cbar inset-x-0 z-40 border-line bg-paper",
        layer,
        edge,
        position === "top" ? "border-b animate-[asta-cbar-down_.4s_cubic-bezier(.16,1,.3,1)]" : "border-t animate-[asta-cbar-up_.4s_cubic-bezier(.16,1,.3,1)]",
        "shadow-[0_-10px_30px_-18px_rgb(0_0_0/0.3)]",
        className,
      )}
    >
      <style href="asta-cookie-bar" precedence="asta">
        {CSS}
      </style>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
        <p id={`${uid}-m`} className="min-w-0 flex-1 text-[13px] leading-snug text-ink-2">
          {message}{" "}
          <a href={policyHref} className="whitespace-nowrap rounded-[3px] text-ink underline decoration-[color-mix(in_srgb,var(--color-ink)_30%,transparent)] underline-offset-2 outline-none hover:decoration-ink focus-visible:ring-2 focus-visible:ring-brand/50">
            Cookie policy
          </a>
        </p>

        {choosing ? (
          <div className="flex flex-wrap items-center gap-1.5 animate-[asta-cbar-chips_.25s_cubic-bezier(.16,1,.3,1)]" role="group" aria-label="Cookie categories">
            {categories.map((c, i) => {
              const on = !!prefs[c.id];
              return (
                <button
                  key={c.id}
                  ref={i === categories.findIndex((x) => !x.required) ? chip : undefined}
                  type="button"
                  aria-pressed={on}
                  aria-disabled={c.required || undefined}
                  onClick={() => !c.required && setPrefs((p) => ({ ...p, [c.id]: !p[c.id] }))}
                  className={cx(
                    "inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium outline-none transition-[background-color,box-shadow,color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
                    on ? "bg-paper text-ink shadow-[inset_0_0_0_1.5px_var(--color-brand)]" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_transparent]",
                    c.required && "cursor-default",
                  )}
                >
                  <svg viewBox="0 0 16 16" className={cx("h-3.5 w-3.5", on ? "text-brand" : "text-mute")} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {c.required ? <path d="M4.5 7.5V5.5a3.5 3.5 0 0 1 7 0v2M3.5 7.5h9v6h-9z" /> : on ? <path d="m3.5 8.5 3 3 6-7" /> : <path d="M4 8h8" />}
                  </svg>
                  {c.label}
                  <span className="sr-only">{c.required ? ", always on" : on ? ", on" : ", off"}</span>
                </button>
              );
            })}
            <button type="button" onClick={() => decide(prefs)} className={cx(btn, "bg-ink text-paper")}>
              Save choices
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={() => setChoosing(true)} className={cx(btn, "px-2.5 text-ink-2 hover:bg-paper-2 hover:text-ink")} aria-expanded={false}>
              Choose
            </button>
            {/* Equal weight on purpose: refusing is as easy as accepting. */}
            <button type="button" onClick={() => decide(all(false))} className={cx(btn, "bg-paper-2 text-ink hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))]")}>
              Necessary only
            </button>
            <button type="button" onClick={() => decide(all(true))} className={cx(btn, "bg-ink text-paper")}>
              Accept all
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CookieBar;
