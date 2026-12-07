"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui114-code { from { opacity: 0; transform: translateY(3px) } }
@keyframes aui114-toast { from { opacity: 0; transform: translateY(4px) scale(.96) } }
@media (prefers-reduced-motion: reduce) { .aui114 * { animation: none !important; transition-duration: 0s !important } }`;

export interface CommandTab {
  /** Tab name, e.g. "pnpm". */
  label: string;
  /** One command per line. Lines starting with "#" show as comments and are not copied. */
  code: string;
}

export interface CopyCommandProps {
  /** Tabs to choose from. Leave it out and pass `pkg` to get npm, pnpm, yarn and bun. */
  tabs?: CommandTab[];
  /** A package name. Builds the install tabs for you. */
  pkg?: string;
  /** Small title in the header, e.g. "Install". */
  title?: string;
  /** Remembers the picked tab across visits under this key. */
  storageKey?: string;
  onCopy?: (code: string, tab: string) => void;
  className?: string;
}

const installTabs = (pkg: string): CommandTab[] => [
  { label: "npm", code: `npm install ${pkg}` },
  { label: "pnpm", code: `pnpm add ${pkg}` },
  { label: "yarn", code: `yarn add ${pkg}` },
  { label: "bun", code: `bun add ${pkg}` },
];

const read = (key?: string) => {
  if (!key) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

/**
 * aui-114 · A terminal snippet with a tab per package manager and one copy button for the shown tab.
 * Comments and prompts are left out of what gets copied, and the picked tab is remembered.
 */
export function CopyCommand({ tabs, pkg = "asta-ui", title = "Install", storageKey, onCopy, className }: CopyCommandProps) {
  const uid = useId();
  const list = tabs ?? installTabs(pkg);
  const [tab, setTab] = useState(0);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  // The saved choice is read after hydration, so the server and first client render agree.
  useEffect(() => {
    const t = setTimeout(() => {
      const saved = read(storageKey);
      const i = saved ? list.findIndex((x) => x.label === saved) : -1;
      if (i > -1) setTab(i);
    }, 0);
    return () => clearTimeout(t);
    // Only on mount: the saved choice is a starting point.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const select = (i: number) => {
    setTab(i);
    setState("idle");
    if (storageKey)
      try {
        localStorage.setItem(storageKey, list[i]!.label);
      } catch {}
  };

  const keys = (e: KeyboardEvent, i: number) => {
    const n = list.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next);
    btns.current[next]?.focus();
  };

  const current = list[tab] ?? list[0]!;
  const lines = current.code.split("\n");
  const text = lines
    .filter((l) => !l.trim().startsWith("#") && l.trim())
    .map((l) => l.replace(/^\s*\$\s?/, ""))
    .join("\n");

  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setState(ok ? "copied" : "failed");
    if (ok) onCopy?.(text, current.label);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  };

  return (
    <div className={cx("aui114 w-full overflow-hidden rounded-[12px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.05),transparent_48px)] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_0_0_1px_rgb(255_255_255/0.04),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_40%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_14px_32px_-14px_color-mix(in_srgb,var(--color-ink)_45%,transparent)]", className)}>
      <style href="asta-aui114" precedence="asta">{CSS}</style>
      <div className="flex items-center gap-2 border-b border-[color-mix(in_srgb,var(--color-paper)_9%,transparent)] py-2 pl-3.5 pr-2">
        <span aria-hidden className="mr-1 hidden items-center gap-1.5 sm:flex">
          {[0, 1, 2].map((d) => (
            <span key={d} className="h-2.5 w-2.5 rounded-full bg-[color-mix(in_srgb,var(--color-paper)_16%,transparent)]" />
          ))}
        </span>
        <span className="mr-1 hidden text-[12px] font-medium text-[color-mix(in_srgb,var(--color-paper)_62%,transparent)] sm:inline">{title}</span>
        <span aria-hidden className="mr-0.5 hidden h-4 w-px bg-[color-mix(in_srgb,var(--color-paper)_12%,transparent)] sm:block" />
        <div role="tablist" aria-label={`${title} with`} className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]">
          {list.map((t, i) => (
            <button
              key={t.label}
              ref={(el) => {
                btns.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-t${i}`}
              aria-selected={i === tab}
              aria-controls={`${uid}-p`}
              tabIndex={i === tab ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(e) => keys(e, i)}
              className={cx(
                "h-7 shrink-0 rounded-[7px] px-2.5 text-[12.5px] font-medium tracking-[-0.01em] outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand",
                i === tab ? "bg-[color-mix(in_srgb,var(--color-paper)_12%,transparent)] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_1px_2px_rgb(0_0_0/0.3)]" : "text-[color-mix(in_srgb,var(--color-paper)_62%,transparent)] hover:text-paper",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${current.label} command`}
          className={cx(
            "relative grid h-8 w-8 shrink-0 place-items-center rounded-[7px] outline-none transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-brand active:scale-[.94]",
            state === "copied" ? "text-paper" : "text-[color-mix(in_srgb,var(--color-paper)_70%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-paper)_10%,transparent)] hover:text-paper",
          )}
        >
          <svg strokeLinecap="round" viewBox="0 0 24 24" className={cx("absolute h-4 w-4 transition-[opacity,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)]", state === "copied" ? "rotate-[-20deg] scale-75 opacity-0" : "opacity-100")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
            <rect x="9.5" y="9.5" width="11" height="11" rx="2" />
            <path d="M14.5 6.5v-1a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h1" />
          </svg>
          <svg viewBox="0 0 16 16" className={cx("absolute h-4 w-4 transition-[opacity,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)]", state === "copied" ? "opacity-100" : "scale-75 opacity-0")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m3.5 8.5 3 3 6-7" />
          </svg>
        </button>
      </div>
      <div className="relative">
        <pre id={`${uid}-p`} role="tabpanel" aria-labelledby={`${uid}-t${tab}`} tabIndex={0} className="overflow-x-auto px-4 py-4 font-mono text-[13px] leading-[1.75] outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-brand)]">
          <code key={tab} className="block" style={{ animation: "aui114-code .3s cubic-bezier(.16,1,.3,1) both" }}>
            {lines.map((l, i) => {
              const comment = l.trim().startsWith("#");
              return (
                <span key={i} className={cx("block whitespace-pre", comment && "text-[color-mix(in_srgb,var(--color-paper)_58%,transparent)]")}>
                  {!comment && l.trim() && (
                    <span aria-hidden className="select-none text-[color-mix(in_srgb,var(--color-paper)_45%,transparent)]">
                      ${" "}
                    </span>
                  )}
                  {l.replace(/^\s*\$\s?/, "")}
                </span>
              );
            })}
          </code>
        </pre>
        {state !== "idle" && (
          <span
            role="status"
            className="absolute right-2.5 top-2.5 flex items-center gap-1.5 rounded-[8px] bg-paper px-2.5 py-1.5 text-[12px] font-medium tracking-[-0.01em] text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_12px_28px_-10px_rgb(0_0_0/0.55)]"
            style={{ animation: "aui114-toast .25s cubic-bezier(.16,1,.3,1) both" }}
          >
            {state === "copied" ? (
              <>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m4 12 5.5 5.5L20 7" />
                </svg>
                Copied {current.label} command
              </>
            ) : (
              "! Couldn't copy. Select the text instead."
            )}
          </span>
        )}
      </div>
    </div>
  );
}

export default CopyCommand;
