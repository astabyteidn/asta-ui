"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/icons/Icon";
import { uiItems } from "@/lib/ui-catalog";
import { Index } from "./Sidebar";

const GUIDES: Record<string, string> = {
  introduction: "Introduction",
  installation: "Installation",
  skill: "AI agents",
  css: "HTML + CSS",
  prompts: "Prompts",
  changelog: "Changelog",
};

/** Phones and tablets: the sidebar as a sheet from the left, opened from the panel bar so it is always one tap away. */
function IndexSheet() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // Close on route change (back/forward too), adjusted during render instead of in an effect.
  const [at, setAt] = useState(path);
  if (at !== path) {
    setAt(path);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const button = trigger.current;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    list.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "center" });
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-label="Open the sidebar"
        className="-ml-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[9px] text-ink-2 transition-colors active:bg-paper-2 lg:hidden"
      >
        <Icon name="sidebar" className="h-[18px] w-[18px]" />
      </button>
      {open &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label="Sidebar" className="fixed inset-0 z-50 lg:hidden">
            <div aria-hidden className="absolute inset-0 animate-[ui-fade_.2s_ease-out_both] bg-ink/25" onClick={close} />
            <div className="absolute inset-y-0 left-0 flex w-[min(86vw,340px)] animate-[ui-sheet_.32s_cubic-bezier(.16,1,.3,1)_both] flex-col bg-[var(--color-chrome)] shadow-[0_0_0_1px_var(--color-line),0_12px_40px_-8px_color-mix(in_srgb,var(--color-ink)_25%,transparent)] motion-reduce:animate-[ui-fade_.15s_ease-out_both]">
              <div className="flex h-14 shrink-0 items-center justify-between pl-5 pr-2">
                <span className="text-[15px] font-medium text-ink">Astabyte UI</span>
                <button type="button" onClick={close} autoFocus aria-label="Close the sidebar" className="flex h-11 w-11 items-center justify-center rounded-[9px] text-ink-2 active:bg-paper-2">
                  <Icon name="x" className="h-[18px] w-[18px]" />
                </button>
              </div>
              <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[max(24px,env(safe-area-inset-bottom))]" data-scroll>
                <Index items={uiItems} onNavigate={close} />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/** The panel's own top bar: the sidebar on small screens, where you are, and the page's source on GitHub. */
export default function PanelBar({ titles }: { titles: Record<string, string> }) {
  const slug = usePathname().split("/")[1] ?? "";
  const guide = GUIDES[slug];
  const title = guide ?? titles[slug] ?? slug;
  return (
    <div className="sticky top-14 z-20 flex h-11 items-center gap-2 rounded-t-[14px] border-b border-line bg-paper/95 px-4 text-[13px] sm:px-6">
      <IndexSheet />
      <Link href="/introduction" className="text-mute transition-colors hover:text-ink">
        {guide ? "Get started" : "Components"}
      </Link>
      <Icon name="chevron-right" className="h-3.5 w-3.5 text-mute/70" />
      <span className="truncate font-medium text-ink">{title}</span>
      <a
        href={`https://github.com/astabyteidn/asta-ui/tree/main/${guide ? `app/(docs)/${slug}` : `components/kit/${slug}.tsx`}`}
        className="ml-auto hidden items-center gap-1.5 rounded-[7px] px-2 py-1 text-mute transition-colors hover:bg-paper-2 hover:text-ink sm:flex"
      >
        <Icon name="code" className="h-3.5 w-3.5" />
        View source
      </a>
    </div>
  );
}
