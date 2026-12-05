"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui193-flash { 0%, 30% { opacity: 1 } 100% { opacity: 0 } }
@keyframes aui193-line { from { opacity: 0; transform: translateY(4px) } }
@keyframes aui193-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .aui193 * { animation: none !important; transition-duration: 0s !important } }`;

export interface FootnoteSource {
  title: string;
  /** e.g. "finance.astabyte.com". */
  domain: string;
  /** The words the answer leans on, quoted in the footnote. */
  quote?: string;
  url?: string;
  /** e.g. "Oct 2026". */
  date?: string;
}

export interface FootnoteAnswerProps {
  /** The answer. Mark a source with its number in brackets: "Revenue grew [1]." or "[1, 3]". A blank line starts a paragraph. */
  text: string;
  /** Footnote 1 is `sources[0]`. */
  sources: FootnoteSource[];
  /** Keeps the layout with placeholder lines while the answer loads. */
  loading?: boolean;
  /** Heading above the notes. */
  notesLabel?: string;
  /** Shows a button that copies the answer with numbered references in Markdown. */
  copyable?: boolean;
  className?: string;
}

const MARK = /\[(\d+(?:\s*,\s*\d+)*)\]/g;
const letters = "abcdefghij";

/**
 * aui-193 · An answer with academic footnotes. Superscript numbers jump to the note at the bottom, the note
 * flashes and quotes its source, and the little letters in each note jump back to every place it was cited.
 */
export function FootnoteAnswer({ text, sources, loading, notesLabel = "Sources", copyable = true, className }: FootnoteAnswerProps) {
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [flash, setFlash] = useState<{ id: string; n: number } | null>(null);
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");

  useEffect(() => () => clearTimeout(timer.current), []);

  // Every citation gets an id like ref-2-b, so a note can link back to each place it is used.
  const uses: Record<number, string[]> = {};
  const paragraphs: ReactNode[][] = text.split(/\n\s*\n/).map((para, pi) => {
    const out: ReactNode[] = [];
    let last = 0;
    for (const m of para.matchAll(MARK)) {
      out.push(para.slice(last, m.index));
      const nums = m[1]!.split(",").map((s) => Number(s.trim())).filter((n) => n >= 1 && n <= sources.length);
      nums.forEach((n, j) => {
        const list = (uses[n] ??= []);
        const id = `${uid}-ref-${n}-${letters[list.length] ?? list.length}`;
        list.push(id);
        out.push(
          <sup key={`${m.index}-${n}`} className="ml-px">
            <a
              id={id}
              href={`#${uid}-fn-${n}`}
              onClick={(e) => jump(e, `${uid}-fn-${n}`)}
              aria-label={`Source ${n}: ${sources[n - 1]!.title}`}
              className="rounded-[3px] px-[2px] text-[0.72em] font-semibold tabular-nums text-brand no-underline outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              {n}
            </a>
            {j < nums.length - 1 && <span className="text-[0.72em] text-mute">,</span>}
          </sup>,
        );
      });
      last = m.index + m[0].length;
    }
    out.push(para.slice(last));
    return out.map((node, i) => (typeof node === "string" ? <span key={`${pi}-t${i}`}>{node}</span> : node));
  });

  function jump(e: MouseEvent, target: string) {
    e.preventDefault();
    const el = root.current?.querySelector<HTMLElement>(`#${target}`);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
    setFlash((f) => ({ id: target, n: (f?.n ?? 0) + 1 }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFlash((f) => (f ? { id: "", n: f.n } : f)), 1400);
  }

  const copy = async () => {
    const body = text.replace(MARK, (_, g: string) => g.split(",").map((s) => `[^${s.trim()}]`).join(""));
    const notes = sources.map((s, i) => `[^${i + 1}]: ${s.title}, ${s.domain}${s.date ? `, ${s.date}` : ""}${s.url ? `. ${s.url}` : ""}`).join("\n");
    try {
      await navigator.clipboard.writeText(`${body}\n\n${notes}`);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied("idle"), 1800);
  };

  if (loading)
    return (
      <div className={cx("aui193 w-full", className)} aria-busy="true" aria-label="Writing the answer">
        <style href="asta-aui193" precedence="asta">{CSS}</style>
        {[100, 94, 97, 62].map((w, i) => (
          <span key={i} className="mb-2.5 block h-3.5 rounded-full bg-paper-2" style={{ width: `${w}%`, animation: `aui193-pulse 1.4s ease-in-out ${i * 120}ms infinite` }} />
        ))}
        <span className="mt-6 block h-px bg-line" />
        {[0, 1].map((i) => (
          <span key={i} className="mt-3 block h-3 w-2/3 rounded-full bg-paper-2" style={{ animation: `aui193-pulse 1.4s ease-in-out ${i * 120}ms infinite` }} />
        ))}
      </div>
    );

  return (
    <div ref={root} className={cx("aui193 w-full", className)}>
      <style href="asta-aui193" precedence="asta">{CSS}</style>
      <div className="grid gap-3 text-[14.5px] leading-[1.7] text-ink">
        {paragraphs.map((p, i) => (
          <p key={i} style={{ animation: `aui193-line .45s cubic-bezier(.16,1,.3,1) ${i * 60}ms both` }}>
            {p}
          </p>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-3">
        <h4 className="text-[12px] font-medium uppercase tracking-[0.06em] text-mute">{notesLabel}</h4>
        {copyable && (
          <button
            type="button"
            onClick={copy}
            className="inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2 text-[12px] font-medium text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
              {copied === "ok" ? <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" /> : <><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" /></>}
            </svg>
            <span aria-live="polite">{copied === "ok" ? "Copied with sources" : copied === "fail" ? "Couldn't copy" : "Copy with sources"}</span>
          </button>
        )}
      </div>

      <ol className="mt-2 grid gap-1">
        {sources.map((s, i) => {
          const n = i + 1;
          const id = `${uid}-fn-${n}`;
          const back = uses[n] ?? [];
          return (
            <li key={id} id={id} tabIndex={-1} className="relative flex gap-2.5 rounded-[8px] px-2 py-1.5 text-[13px] leading-[1.5] outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
              {flash?.id === id && <span key={flash.n} aria-hidden className="pointer-events-none absolute inset-0 rounded-[8px] bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)]" style={{ animation: "aui193-flash 1.4s cubic-bezier(.16,1,.3,1) both" }} />}
              <span className="relative w-4 shrink-0 text-right text-[12px] font-semibold tabular-nums text-brand">{n}.</span>
              <span className="relative min-w-0 flex-1">
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className="font-medium text-ink underline decoration-[color-mix(in_srgb,var(--color-ink)_25%,transparent)] underline-offset-2 outline-none hover:decoration-ink focus-visible:ring-2 focus-visible:ring-brand/50">
                    {s.title}
                  </a>
                ) : (
                  <span className="font-medium text-ink">{s.title}</span>
                )}
                <span className="text-mute">
                  {" "}
                  · {s.domain}
                  {s.date && ` · ${s.date}`}
                </span>
                {s.quote && <span className="mt-0.5 block text-ink-2">“{s.quote}”</span>}
                {back.length === 0 && <span className="mt-0.5 block text-[12px] text-mute">Read but not cited.</span>}
              </span>
              {back.length > 0 && (
                <span className="relative flex shrink-0 items-start gap-0.5 pt-px" aria-label={`Back to where source ${n} is cited`} role="group">
                  {back.map((ref, j) => (
                    <a
                      key={ref}
                      href={`#${ref}`}
                      onClick={(e) => jump(e, ref)}
                      aria-label={back.length > 1 ? `Back to citation ${letters[j]}` : "Back to the text"}
                      className="grid h-5 min-w-5 place-items-center rounded-[4px] px-1 text-[11px] font-medium text-mute outline-none hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
                    >
                      {back.length > 1 ? letters[j] : "↩"}
                    </a>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default FootnoteAnswer;
