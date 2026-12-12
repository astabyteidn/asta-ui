"use client";

import { useRef, useState } from "react";

type File = { name: string; path: string; code: string; html: string };

const PEEK = 320;

/**
 * File tabs with a copy button. `html` is highlighted at build time (lib/ui-highlight.ts).
 * Long files start folded to a 320px peek and open with an eased height; `fill` makes the block fill its parent and
 * scroll inside instead (the Code tab of a preview stage).
 */
export default function CodeTabs({
  files,
  fill = false,
  peek = PEEK,
  wrap: prose = false,
}: {
  files: File[];
  tall?: boolean;
  fill?: boolean;
  /** Folded height in px. */
  peek?: number;
  /** Wrap long lines and hide line numbers (prompts, prose). */
  wrap?: boolean;
}) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const file = files[active];
  const lines = file.code.split("\n").length;
  const long = !fill && (prose ? file.code.length > peek * 3 : lines > Math.floor(peek / 18));

  async function copy() {
    try {
      await navigator.clipboard.writeText(file.code);
      setCopied(active);
      setTimeout(() => setCopied(null), 1600);
    } catch {}
  }

  // Height can't transition from "auto", so pin the current height in px first, then let React set the target.
  function toggle() {
    const el = body.current;
    const w = wrap.current;
    if (!el || !w) return;
    const h = el.scrollHeight;
    if (open) {
      w.style.height = `${h}px`;
      void w.offsetHeight;
    }
    setFull(h);
    setOpen(!open);
  }

  const done = copied === active;

  return (
    <div className={`ui-dark ${fill ? "flex h-full flex-col bg-[var(--color-chrome)]" : "ui-frame"}`}>
      <div className={`flex shrink-0 items-center justify-between gap-3 ${fill ? "p-2" : "pb-2"}`}>
        <div className="flex min-w-0 gap-0.5 overflow-x-auto [scrollbar-width:none]">
          {files.map((f, i) => (
            <button
              key={f.path}
              type="button"
              title={f.path}
              onClick={() => {
                setActive(i);
                setOpen(false);
                setFull(null);
              }}
              className={`h-8 shrink-0 rounded-[8px] px-3 font-mono text-[13px] transition-colors duration-300 ${i === active ? `text-ink ${files.length > 1 ? "bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]" : ""}` : "text-mute hover:text-ink"}`}
            >
              {f.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={copy} className={`btn btn-quiet btn-sm shrink-0 ${done ? "btn-on" : ""}`} aria-label={done ? "Copied" : "Copy code"}>
          <CopyIcon done={done} />
          <span className="ui-labels">
            <span data-on={!done}>Copy</span>
            <span data-on={done} aria-hidden={!done}>
              Copied
            </span>
          </span>
        </button>
      </div>
      <div
        ref={wrap}
        className={fill ? "min-h-0 flex-1 overflow-auto [scrollbar-width:thin]" : `ui-stage relative ${long ? "ui-collapse" : ""}`}
        style={long ? { height: open ? (full ?? "auto") : peek } : undefined}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && open) setFull(null);
        }}
      >
        <div ref={body} key={active} className={`code-block ui-swap ${prose ? "code-wrap" : ""}`} dangerouslySetInnerHTML={{ __html: file.html }} />
        {long && (
          <div
            className={`absolute inset-x-0 bottom-0 flex items-end justify-center pb-4 transition-[opacity,transform] duration-500 ease-expo ${open ? "pointer-events-none h-16" : "h-32 bg-gradient-to-t from-[var(--color-chrome)] via-[color-mix(in_srgb,var(--color-chrome)_80%,transparent)] to-transparent"}`}
          >
            <button type="button" onClick={toggle} className={`btn btn-quiet btn-sm pointer-events-auto ${open ? "opacity-70 hover:opacity-100" : ""}`}>
              {open ? "Collapse" : prose ? "Expand" : `Expand · ${lines} lines`}
              <span className={`btn-arrow down inline-block transition-transform duration-500 ease-expo ${open ? "rotate-180" : ""}`} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CopyIcon({ done }: { done: boolean }) {
  return (
    <span className="ui-morph h-3.5 w-3.5" aria-hidden>
      <svg data-on={done} viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="m3 8.5 3 3 7-7" />
      </svg>
      <svg data-on={!done} viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="5" y="5" width="8.5" height="8.5" />
        <path d="M11 5V2.5H2.5V11H5" />
      </svg>
    </span>
  );
}
