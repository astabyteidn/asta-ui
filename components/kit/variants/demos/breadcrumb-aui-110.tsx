"use client";

import { useState } from "react";
import { EditablePath } from "@/components/kit/variants/breadcrumb-aui-110";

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

export default function Demo() {
  const [path, setPath] = useState("/projects/asta-ui/components");
  const kids = TREE[path] ?? [];

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[600px] rounded-[14px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-5">
        <EditablePath path={path} onNavigate={setPath} exists={(p) => p in TREE} rootLabel="Astabyte Drive" />
        <p className="mt-2 text-[12.5px] text-mute">
          Try typing <span className="font-mono text-ink-2">/brand/logo</span> or a folder that doesn&apos;t exist.
        </p>
        <ul className="mt-3 divide-y divide-line">
          {kids.map((k) => (
            <li key={k}>
              <button
                type="button"
                onClick={() => setPath(`${path === "/" ? "" : path}/${k}`)}
                className="flex w-full items-center gap-3 rounded-[8px] px-2 py-2.5 text-left text-[13.5px] text-ink outline-none transition-colors hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
                  <path d="M1.75 4.25c0-.6.5-1 1-1h3.5l1.5 1.5h5.5c.55 0 1 .45 1 1v6.5c0 .55-.45 1-1 1h-10.5c-.55 0-1-.45-1-1v-8Z" />
                </svg>
                {k}
              </button>
            </li>
          ))}
          {kids.length === 0 && <li className="px-2 py-6 text-center text-[13px] text-mute">This folder is empty. Drop files here to upload them.</li>}
        </ul>
      </div>
    </div>
  );
}
