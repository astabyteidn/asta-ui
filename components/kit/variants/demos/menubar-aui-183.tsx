"use client";

import { useState } from "react";
import { MegaMenubar } from "@/components/kit/variants/menubar-aui-183";

export default function Demo() {
  const [page, setPage] = useState("#home");
  return (
    <div className="flex min-h-[460px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[860px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        {/* The panel drops from the header, so it lines up with the page on any width. */}
        <header className="relative flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line px-4 py-3">
          <span className="text-[15px] font-medium tracking-[-0.02em] text-ink">Astabyte</span>
          <MegaMenubar
            anchor="parent"
            className="order-last w-full sm:order-none sm:w-auto"
            onNavigate={(href, e) => {
              e.preventDefault();
              setPage(href);
            }}
          />
          <a href="#signup" onClick={(e) => (e.preventDefault(), setPage("#signup"))} className="ml-auto inline-flex h-9 items-center rounded-[8px] bg-ink px-3 text-[13px] font-medium text-paper outline-none transition-[opacity] duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand/50">
            Start free
          </a>
        </header>
        <div className="px-6 py-14 text-center sm:py-20">
          <p className="text-[12.5px] text-mute">You are on</p>
          <p className="mt-1 font-mono text-[14px] text-ink">astabyte.com/{page.slice(1)}</p>
          <p className="mx-auto mt-3 max-w-[360px] text-[13px] text-mute">Open a menu, then use the arrow keys to move through it. Esc closes.</p>
        </div>
      </div>
    </div>
  );
}
