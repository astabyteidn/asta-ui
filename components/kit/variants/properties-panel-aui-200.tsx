"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";

export interface DetailRow {
  label: string;
  value: string;
  /** Shows a copy button for this row. */
  copy?: boolean;
  /** Monospace for ids, hashes and URLs. */
  mono?: boolean;
  /** Shortens long values in the middle, e.g. "a81f…9c2e". The full value is still copied. */
  truncate?: boolean;
  /** Turns the value into a link. */
  href?: string;
}

export interface DetailSection {
  title: string;
  rows: DetailRow[];
  /** Starts folded. */
  collapsed?: boolean;
}

export interface ObjectDetailsProps {
  /** File or record name in the header. */
  name?: string;
  /** Line under the name, e.g. "image/webp · 284 KB". */
  meta?: string;
  /** Small picture or icon on the left of the header. */
  thumbnail?: ReactNode;
  sections?: DetailSection[];
  /** Adds a folded "Raw JSON" block with this object. */
  raw?: unknown;
  loading?: boolean;
  /** Called after a value is copied. */
  onCopy?: (label: string, value: string) => void;
  className?: string;
}

const SECTIONS: DetailSection[] = [
  {
    title: "Object",
    rows: [
      { label: "Key", value: "uploads/2026/12/brand-kit-v4.zip", copy: true, mono: true },
      { label: "Object ID", value: "obj_8f3a21c94be04d7a9e1f5b6c0d2e7a19", copy: true, mono: true, truncate: true },
      { label: "Size", value: "18.4 MB (19,293,184 bytes)" },
      { label: "Content type", value: "application/zip", mono: true },
      { label: "Storage class", value: "Standard" },
    ],
  },
  {
    title: "Location",
    rows: [
      { label: "Bucket", value: "astabyte-assets", mono: true },
      { label: "Region", value: "Jakarta (ap-southeast-3)" },
      { label: "Public URL", value: "https://storage.astabyte.com/uploads/2026/12/brand-kit-v4.zip", copy: true, mono: true, truncate: true, href: "#" },
    ],
  },
  {
    title: "Integrity",
    collapsed: true,
    rows: [
      { label: "ETag", value: "a81f04c7d2b93e5f6a0c18d4e7b29c2e", copy: true, mono: true, truncate: true },
      { label: "SHA-256", value: "4e2b9d71c0a8f35e6d1b7c4a92f08e3d5c6b1a7f9e2d4c8b0a3f6e1d7c9b2a54", copy: true, mono: true, truncate: true },
      { label: "Created", value: "4 Dec 2026, 14:22 WIB" },
      { label: "Modified", value: "5 Dec 2026, 09:07 WIB" },
    ],
  },
];

const middle = (s: string, keep = 10) => (s.length > keep * 2 + 1 ? `${s.slice(0, keep)}…${s.slice(-keep + 2)}` : s);

function CopyButton({ label, value, onCopy }: { label: string; value: string; onCopy?: (l: string, v: string) => void }) {
  const [state, setState] = useState<"idle" | "done" | "fail">("idle");
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (t.current) clearTimeout(t.current);
    },
    [],
  );
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
      onCopy?.(label, value);
    } catch {
      setState("fail");
    }
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setState("idle"), 1600);
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={state === "done" ? `${label} copied` : state === "fail" ? `Couldn't copy ${label}` : `Copy ${label}`}
      className="relative grid size-7 shrink-0 place-items-center rounded-[6px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper-2 hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50"
    >
      <svg viewBox="0 0 24 24" className={cx("size-3.5 transition-[transform,opacity] duration-200", state !== "idle" && "scale-90 opacity-0")} style={{ transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="9.5" y="9.5" width="11" height="11" rx="2" />
        <path d="M14.5 6.5v-1a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h1" />
      </svg>
      <span aria-hidden className={cx("absolute inset-0 grid place-items-center text-ink transition-[transform,opacity] duration-200", state === "idle" ? "scale-90 opacity-0" : "opacity-100")} style={{ transitionTimingFunction: EASE }}>
        {state === "fail" ? (
          <span className="text-[13px] font-medium">!</span>
        ) : (
          <svg viewBox="0 0 24 24" className="size-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 12 5.5 5.5L20 7" />
          </svg>
        )}
      </span>
      <span className="sr-only" aria-live="polite">
        {state === "done" ? "Copied" : state === "fail" ? "Couldn't copy. Select the text instead." : ""}
      </span>
    </button>
  );
}

/**
 * aui-200 · A read-only details panel for a stored object or record. Values sit in labelled rows, long ids are
 * shortened in the middle but copied in full, sections fold, and the raw JSON is one click away.
 */
export function ObjectDetails({ name = "brand-kit-v4.zip", meta = "application/zip · 18.4 MB", thumbnail, sections = SECTIONS, raw, loading, onCopy, className }: ObjectDetailsProps) {
  const id = useId();
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(sections.map((s) => [s.title, !s.collapsed])));
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));
  const all = raw === undefined ? sections : [...sections, { title: "Raw JSON", rows: [], collapsed: true }];

  return (
    <aside
      aria-label={`Details for ${name}`}
      className={cx(
        "w-full max-w-[380px] overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <header className="flex items-center gap-3.5 p-5 pb-4">
        <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {thumbnail ?? (
            <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 1.5h5.5L12.5 4.5v10h-8.5Z M9.5 1.5v3h3 M7 4.5h1M8 6h1M7 7.5h1M8 9h1M7 10.5h2v2H7Z" />
            </svg>
          )}
        </span>
        <div className="min-w-0">
          {loading ? (
            <>
              <span className="block h-3.5 w-40 animate-pulse rounded-[4px] bg-paper-2" />
              <span className="mt-2 block h-3 w-24 animate-pulse rounded-[4px] bg-paper-2" />
            </>
          ) : (
            <>
              <p className="truncate text-[15px] font-medium tracking-[-0.015em]">{name}</p>
              <p className="mt-0.5 truncate text-[12px] tabular-nums text-mute">{meta}</p>
            </>
          )}
        </div>
      </header>

      {all.map((s, si) => {
        const isOpen = open[s.title] ?? !s.collapsed;
        const pid = `${id}-s${si}`;
        return (
          <section key={s.title} className="mx-3 border-t border-line first-of-type:border-t-0 last:mb-2">
            <h4>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={pid}
                onClick={() => toggle(s.title)}
                className="my-1 flex h-10 w-full items-center justify-between rounded-[8px] px-2 text-[12px] font-medium text-ink-2 outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                {s.title}
                <svg viewBox="0 0 24 24" className={cx("size-4 text-mute transition-transform duration-300", isOpen && "rotate-180")} style={{ transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </h4>
            {isOpen && (
              <div id={pid} className="px-2 pb-3">
                {s.title === "Raw JSON" && raw !== undefined ? (
                  <div className="relative">
                    <pre className="max-h-56 overflow-auto overscroll-contain rounded-[10px] bg-paper-2 p-3 pr-10 font-mono text-[11.5px] leading-relaxed text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{JSON.stringify(raw, null, 2)}</pre>
                    <div className="absolute right-1.5 top-1.5 rounded-[7px] bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">
                      <CopyButton label="Raw JSON" value={JSON.stringify(raw, null, 2)} onCopy={onCopy} />
                    </div>
                  </div>
                ) : (
                  <dl className="space-y-0.5">
                    {s.rows.map((r) => (
                      <div key={r.label} className="grid min-h-9 grid-cols-[104px_minmax(0,1fr)] items-center gap-2">
                        <dt className="text-[12px] text-mute">{r.label}</dt>
                        <dd className="flex min-w-0 items-center justify-between gap-1">
                          {loading ? (
                            <span className="h-3 w-full max-w-[160px] animate-pulse rounded-[4px] bg-paper-2" />
                          ) : (
                            <>
                              {r.href ? (
                                <a href={r.href} title={r.value} className={cx("min-w-0 truncate rounded-[3px] text-brand underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50", r.mono ? "font-mono text-[12px]" : "text-[13.5px]")}>
                                  {r.truncate ? middle(r.value.replace(/^https?:\/\//, ""), 12) : r.value}
                                </a>
                              ) : (
                                <span title={r.truncate ? r.value : undefined} className={cx("min-w-0 truncate text-ink", r.mono ? "font-mono text-[12px] text-ink-2" : "text-[13.5px] tabular-nums")}>
                                  {r.truncate ? middle(r.value) : r.value}
                                </span>
                              )}
                              {r.copy && <CopyButton label={r.label} value={r.value} onCopy={onCopy} />}
                            </>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
          </section>
        );
      })}
    </aside>
  );
}

export default ObjectDetails;
