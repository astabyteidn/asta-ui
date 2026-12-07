"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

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
          "asta-cbar z-40 inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-paper pl-2.5 pr-3 text-[12.5px] font-medium text-ink outline-none animate-[asta-cbar-pop_.3s_cubic-bezier(.16,1,.3,1)] focus-visible:ring-2 focus-visible:ring-brand/50",
          "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_10px_24px_-10px_color-mix(in_srgb,var(--color-ink)_28%,transparent)] transition-[transform,background-color] duration-150 hover:bg-paper-2 active:scale-[0.97]",
          layer,
          position === "top" ? "left-3 top-3" : "bottom-3 left-3",
        )}
      >
        <style href="asta-cookie-bar" precedence="asta">
          {CSS}
        </style>
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 3 19 5.75V11c0 4.7-2.9 8.3-7 10-4.1-1.7-7-5.3-7-10V5.75Z" />
          <path d="m8.75 12 2.25 2.25 4.25-4.5" />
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
        "asta-cbar inset-x-0 z-40 bg-paper",
        layer,
        edge,
        position === "top"
          ? "animate-[asta-cbar-down_.4s_cubic-bezier(.16,1,.3,1)] shadow-[0_1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_12px_32px_-16px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]"
          : "animate-[asta-cbar-up_.4s_cubic-bezier(.16,1,.3,1)] shadow-[0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_-12px_32px_-16px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]",
        className,
      )}
    >
      <style href="asta-cookie-bar" precedence="asta">
        {CSS}
      </style>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-5 sm:px-5">
        <p id={`${uid}-m`} className="flex min-w-0 flex-1 items-start gap-2.5 text-pretty text-[13px] leading-snug text-ink-2">
          <span aria-hidden className="mt-px hidden h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:grid">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3 19 5.75V11c0 4.7-2.9 8.3-7 10-4.1-1.7-7-5.3-7-10V5.75Z" />
              <path d="m8.75 12 2.25 2.25 4.25-4.5" />
            </svg>
          </span>
          <span className="min-w-0 self-center">
          {message}{" "}
          <a href={policyHref} className="whitespace-nowrap rounded-[3px] text-ink underline decoration-[color-mix(in_srgb,var(--color-ink)_30%,transparent)] underline-offset-2 outline-none hover:decoration-ink focus-visible:ring-2 focus-visible:ring-brand/50">
            Cookie policy
          </a>
          </span>
        </p>

        {choosing ? (
          <div className="flex flex-wrap items-center gap-2 animate-[asta-cbar-chips_.25s_cubic-bezier(.16,1,.3,1)]">
            <div role="group" aria-label="Cookie categories" className="flex flex-wrap items-center gap-0.5 rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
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
                    "inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium outline-none transition-[background-color,box-shadow,color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
                    on
                      ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
                      : "text-mute hover:text-ink",
                    c.required && "cursor-default",
                  )}
                >
                  <svg viewBox="0 0 16 16" className={cx("h-3.5 w-3.5", on ? "text-brand" : "text-mute")} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {c.required ? <path d="M4.5 7.5V5.5a3.5 3.5 0 0 1 7 0v2M3.5 7.5h9v6h-9z" /> : on ? <path d="m3.5 8.5 3 3 6-7" /> : <path d="M4 8h8" />}
                  </svg>
                  {c.label}
                  <span className="sr-only">{c.required ? ", always on" : on ? ", on" : ", off"}</span>
                </button>
              );
            })}
            </div>
            <Button variant="solid" size="sm" onClick={() => decide(prefs)}>
              Save choices
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button variant="ghost" size="sm" onClick={() => setChoosing(true)} aria-expanded={false}>
              Choose
            </Button>
            {/* Equal weight on purpose: refusing is as easy as accepting. */}
            <Button variant="outline" size="sm" onClick={() => decide(all(false))}>
              Necessary only
            </Button>
            <Button variant="solid" size="sm" onClick={() => decide(all(true))}>
              Accept all
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CookieBar;
