"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { kitItems } from "@/lib/kit";
import { showcase, showcaseBySlug } from "@/lib/showcase";
import { showcaseApps } from "./apps";

const noop = () => () => {};
const TITLES = new Map(kitItems.map((k) => [k.slug, k.title]));

/**
 * One app, full screen over the site chrome. A slim bar on top links back, lists the kit parts it uses and steps
 * to the next app. Inside an iframe (the gallery cards) the bar is left out, so the card shows the app alone.
 */
export default function ShowcaseView({ slug }: { slug: string }) {
  const meta = showcaseBySlug(slug)!;
  const App = showcaseApps[slug];
  const embedded = useSyncExternalStore(
    noop,
    () => window.self !== window.top,
    () => false,
  );
  const [parts, setParts] = useState(false);
  const i = showcase.findIndex((s) => s.slug === slug);
  const next = showcase[(i + 1) % showcase.length];
  const prev = showcase[(i - 1 + showcase.length) % showcase.length];

  const partsBox = useRef<HTMLDivElement>(null);
  // The parts list closes on Esc or a click outside it.
  useEffect(() => {
    if (!parts) return;
    const down = (e: PointerEvent) => {
      if (!partsBox.current?.contains(e.target as Node)) setParts(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setParts(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [parts]);

  // The app owns the viewport, so the page under it must not scroll.
  useEffect(() => {
    const root = document.documentElement;
    const was = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = was;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-paper">
      {!embedded && (
        <div className="relative z-10 flex h-12 shrink-0 items-center gap-3 border-b border-line bg-paper px-3 sm:px-4">
          <Link href="/showcase" className="btn btn-ghost btn-sm -ml-1 gap-1.5">
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="size-4"
            >
              <path d="M10 3.5 5.5 8l4.5 4.5" />
            </svg>
            <span className="max-sm:sr-only">Showcase</span>
          </Link>
          <span aria-hidden className="h-5 w-px bg-line" />
          <p className="min-w-0 truncate text-[14px]">
            <span className="font-medium text-ink">{meta.title}</span>
            <span className="text-mute max-sm:hidden"> · {meta.kind}</span>
          </p>
          <div className="ml-auto flex items-center gap-1">
            <div ref={partsBox} className="relative">
              <button
                type="button"
                aria-expanded={parts}
                aria-controls="showcase-parts"
                onClick={() => setParts((p) => !p)}
                className="btn btn-quiet btn-sm"
              >
                {meta.uses.length} components
              </button>
              <div
                id="showcase-parts"
                inert={!parts}
                data-open={parts}
                className="absolute right-0 top-[calc(100%+8px)] w-[min(300px,85vw)] origin-top-right rounded-[12px] bg-paper p-2 shadow-[0_0_0_1px_var(--color-line),0_16px_40px_-16px_rgb(0_0_0/0.3)] transition-[opacity,transform] duration-150 ease-[cubic-bezier(.16,1,.3,1)] data-[open=false]:pointer-events-none data-[open=false]:-translate-y-1 data-[open=false]:scale-[0.98] data-[open=false]:opacity-0"
              >
                <p className="px-2 pb-1 pt-1.5 text-[12px] text-mute">
                  Built from these kit parts
                </p>
                <ul>
                  {meta.uses.map((u) => (
                    <li key={u}>
                      <Link
                        href={`/${u}`}
                        className="flex items-center justify-between rounded-[7px] px-2 py-1.5 text-[13.5px] text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
                      >
                        {TITLES.get(u) ?? u}
                        <span aria-hidden className="text-mute">
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <Link
              href={`/showcase/${prev.slug}`}
              aria-label={`Previous: ${prev.title}`}
              className="btn btn-ghost btn-sm btn-icon max-sm:hidden"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className="size-4"
              >
                <path d="M10 3.5 5.5 8l4.5 4.5" />
              </svg>
            </Link>
            <Link
              href={`/showcase/${next.slug}`}
              className="btn btn-ghost btn-sm gap-1.5"
            >
              <span className="max-sm:sr-only">{next.title}</span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className="size-4"
              >
                <path d="m6 3.5 4.5 4.5L6 12.5" />
              </svg>
            </Link>
          </div>
        </div>
      )}
      <div className="relative min-h-0 flex-1">
        <App />
      </div>
    </div>
  );
}
