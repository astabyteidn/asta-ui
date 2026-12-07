"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { MegaMenubar } from "@/components/kit/variants/menubar-aui-183";

export default function Demo() {
  const [page, setPage] = useState("#home");
  return (
    <div className="flex min-h-[460px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[860px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        {/* The panel drops from the header, so it lines up with the page on any width. */}
        <header className="relative flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-4 py-3 sm:px-5">
          <span className="flex items-center gap-2">
            <span aria-hidden className="grid h-7 w-7 place-items-center rounded-[7px] bg-ink text-[11px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">
              A
            </span>
            <span className="text-[15px] font-medium tracking-[-0.015em] text-ink">Astabyte</span>
          </span>
          <MegaMenubar
            anchor="parent"
            className="order-last w-full sm:order-none sm:w-auto"
            onNavigate={(href, e) => {
              e.preventDefault();
              setPage(href);
            }}
          />
          <span className="ml-auto flex items-center gap-1">
            <Button href="#login" variant="ghost" size="sm" onClick={(e) => (e.preventDefault(), setPage("#login"))} className="max-sm:hidden">
              Log in
            </Button>
            <Button href="#signup" size="sm" onClick={(e) => (e.preventDefault(), setPage("#signup"))}>
              Start free
            </Button>
          </span>
        </header>
        <div className="px-6 py-14 text-center sm:py-20">
          <p className="text-[12px] text-mute">You are on</p>
          <p className="mx-auto mt-2 inline-flex items-center gap-2 rounded-[8px] bg-paper-2 px-3 py-1.5 font-mono text-[13px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
            astabyte.com/{page.slice(1)}
          </p>
          <p className="mx-auto mt-4 max-w-[360px] text-pretty text-[13px] text-mute">Open a menu, then use the arrow keys to move through it. Esc closes.</p>
        </div>
      </div>
    </div>
  );
}
