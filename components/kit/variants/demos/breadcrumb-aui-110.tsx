"use client";

import { useState } from "react";
import { EditablePath } from "@/components/kit/variants/breadcrumb-aui-110";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

const TREE: Record<string, string[]> = {
  "/": ["projects", "brand", "invoices"],
  "/projects": ["asta-ui", "asta-design", "astabyte-web"],
  "/projects/asta-ui": ["components", "public", "scripts"],
  "/projects/asta-ui/components": ["kit", "lab", "ui-site"],
  "/projects/asta-ui/components/kit": [],
  "/projects/asta-ui/components/lab": [],
  "/projects/asta-ui/components/ui-site": [],
  "/projects/asta-ui/public": [],
  "/projects/asta-ui/scripts": [],
  "/projects/asta-design": [],
  "/projects/astabyte-web": [],
  "/brand": ["logo", "fonts"],
  "/brand/logo": [],
  "/brand/fonts": [],
  "/invoices": [],
};

// Fake metadata so rows read like a real drive.
const META = ["Edited 2 h ago · Rani Putri", "Edited yesterday · Dimas Arya", "Edited 3 Dec · Nadia Rahma"];

export default function Demo() {
  const [path, setPath] = useState("/projects/asta-ui/components");
  const kids = TREE[path] ?? [];

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[600px] p-5 sm:p-6 ${CARD}`}>
        <div className="mb-4">
          <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Astabyte Drive</p>
          <p className="mt-0.5 text-[13px] text-mute">
            Press <kbd className="rounded-[4px] bg-paper-2 px-1 font-mono text-[12px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">/</kbd> or the pencil to type a path,
            e.g. <span className="font-mono text-[12.5px] text-ink-2">/brand/logo</span>.
          </p>
        </div>
        <EditablePath path={path} onNavigate={setPath} exists={(p) => p in TREE} rootLabel="Drive" />
        <ul className="-mx-2 mt-2">
          {kids.map((k, i) => (
            <li key={k}>
              <button
                type="button"
                onClick={() => setPath(`${path === "/" ? "" : path}/${k}`)}
                className="group flex min-h-[52px] w-full items-center gap-3 rounded-[10px] px-2 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                  <svg strokeLinecap="round" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                    <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.4a2 2 0 0 1 1.6.8l1.2 1.6a2 2 0 0 0 1.6.8h5.2A2.5 2.5 0 0 1 21 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{k}</span>
                  <span className="block truncate text-[12px] text-mute">{META[i % META.length]}</span>
                </span>
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-mute transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </button>
            </li>
          ))}
          {kids.length === 0 && (
            <li className="mx-2 mt-2 rounded-[10px] bg-paper-2 px-4 py-8 text-center text-[13px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              This folder is empty. Drop files here to upload them.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
