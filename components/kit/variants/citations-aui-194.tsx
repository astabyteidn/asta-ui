"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui194-open { from { opacity: 0; transform: translateY(-4px) } }
@keyframes aui194-row { from { opacity: 0; transform: translateY(6px) } }
@media (prefers-reduced-motion: reduce) { .aui194 * { animation: none !important; transition-duration: 0s !important } }`;

export type ClaimVerdict = "supported" | "partial" | "unsupported";

export interface CheckedClaim {
  id: string;
  /** The sentence from the answer. */
  claim: string;
  verdict: ClaimVerdict;
  /** What the source actually says. */
  quote?: string;
  /** Where the quote comes from, e.g. "finance.astabyte.com". */
  source?: string;
  url?: string;
  /** One line on why it is partial or unsupported. */
  note?: string;
}

export interface ClaimCheckProps {
  claims: CheckedClaim[];
  title?: string;
  /** Called when someone marks a claim as checked by hand. */
  onResolve?: (id: string) => void;
  /** Called when someone drops a claim from the answer. */
  onRemove?: (id: string) => void;
  className?: string;
}

const V: Record<ClaimVerdict, { word: string; dot: string; icon: string }> = {
  supported: { word: "Supported", dot: "bg-brand text-on-brand", icon: "m4 8.5 2.5 2.5 5.5-6" },
  partial: { word: "Partly", dot: "bg-paper text-ink shadow-[inset_0_0_0_1.5px_var(--color-ink)]", icon: "M4.5 8h7" },
  unsupported: { word: "No source", dot: "bg-ink text-paper", icon: "M8 4.5v4.5M8 11.6v.1" },
};

/**
 * aui-194 · Checks an AI answer sentence by sentence. Each claim says whether a source backs it, partly backs
 * it or doesn't, and opens to show the exact quote. Weak claims can be checked by hand or removed.
 */
export function ClaimCheck({ claims, title = "Fact check", onResolve, onRemove, className }: ClaimCheckProps) {
  const uid = useId();
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "review">("all");
  const [resolved, setResolved] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);

  const live = claims.filter((c) => !removed.includes(c.id));
  const verdictOf = (c: CheckedClaim): ClaimVerdict => (resolved.includes(c.id) ? "supported" : c.verdict);
  const count = (v: ClaimVerdict) => live.filter((c) => verdictOf(c) === v).length;
  const review = live.filter((c) => verdictOf(c) !== "supported");
  const shown = filter === "all" ? live : review;
  const total = live.length || 1;

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "aui194 w-full overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui194" precedence="asta">{CSS}</style>
      <header className="border-b border-line px-5 pb-4 pt-5 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em]">
            {title}
          </h3>
          <p className="text-[13px] tabular-nums text-mute" aria-live="polite">
            <span className="text-[20px] font-medium leading-none tracking-[-0.03em] text-ink">{count("supported")}</span>
            <span className="text-ink-2">/{live.length}</span> backed by a source
          </p>
        </div>
        {/* One bar, three parts. Each part also has a word in the legend. */}
        <div className="mt-4 flex h-1.5 gap-[3px] overflow-hidden rounded-full" aria-hidden>
          {count("supported") > 0 && <span className="rounded-full bg-brand" style={{ flexGrow: count("supported") / total }} />}
          {count("partial") > 0 && <span className="rounded-full bg-[repeating-linear-gradient(135deg,var(--color-ink)_0_2px,transparent_2px_5px)] opacity-70" style={{ flexGrow: count("partial") / total }} />}
          {count("unsupported") > 0 && <span className="rounded-full bg-ink" style={{ flexGrow: count("unsupported") / total }} />}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-ink-2">
            {(Object.keys(V) as ClaimVerdict[]).map((v) => (
              <li key={v} className="inline-flex items-center gap-1.5">
                <span aria-hidden className={cx("h-2 w-2 rounded-full", v === "supported" ? "bg-brand" : v === "partial" ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "bg-ink")} />
                {V[v].word} <span className="tabular-nums text-mute">{count(v)}</span>
              </li>
            ))}
          </ul>
          <div role="group" aria-label="Show" className="flex rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {(["all", "review"] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cx(
                  "h-7 whitespace-nowrap rounded-[7px] px-2.5 text-[12.5px] font-medium tabular-nums outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
                  filter === f
                    ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
                    : "text-mute hover:text-ink",
                )}
              >
                {f === "all" ? "All" : `Needs review ${review.length}`}
              </button>
            ))}
          </div>
        </div>
      </header>

      <ul className="divide-y divide-line">
        {shown.length === 0 && (
          <li className="px-5 py-10 text-center text-[13.5px] text-mute">
            <span className="mx-auto mb-2 grid h-8 w-8 place-items-center rounded-full bg-brand text-on-brand" aria-hidden>
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m4 8.5 2.5 2.5 5.5-6" />
              </svg>
            </span>
            Every claim has a source. Nothing left to review.
          </li>
        )}
        {shown.map((c, i) => {
          const v = verdictOf(c);
          const isOpen = open === c.id;
          const manual = resolved.includes(c.id);
          return (
            <li key={c.id} style={{ animation: `aui194-row .4s cubic-bezier(.16,1,.3,1) ${i * 35}ms both` }}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${uid}-${c.id}`}
                onClick={() => setOpen(isOpen ? null : c.id)}
                className="flex w-full items-start gap-3 px-5 py-3.5 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:shadow-[inset_0_0_0_2px_color-mix(in_srgb,var(--color-brand)_50%,transparent)] sm:px-6"
              >
                <span aria-hidden className={cx("mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full", V[v].dot)}>
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={V[v].icon} />
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-pretty text-[13.5px] leading-[1.5] text-ink">{c.claim}</span>
                  <span className="mt-0.5 block text-[12px] text-mute">
                    <span className={cx("font-medium", v === "supported" ? "text-brand" : "text-ink-2")}>{manual ? "Checked by you" : V[v].word}</span>
                    {c.source && v !== "unsupported" && ` · ${c.source}`}
                  </span>
                </span>
                <svg viewBox="0 0 24 24" className={cx("mt-1 h-4 w-4 shrink-0 text-mute transition-[transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)]", isOpen && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {isOpen && (
                <div id={`${uid}-${c.id}`} className="px-5 pb-4 pl-[50px] sm:px-6 sm:pl-[54px]" style={{ animation: "aui194-open .3s cubic-bezier(.16,1,.3,1) both" }}>
                  {c.quote ? (
                    <blockquote className="relative rounded-[10px] bg-paper-2 py-2.5 pl-4 pr-3.5 text-pretty text-[13px] leading-[1.55] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] before:absolute before:bottom-2.5 before:left-2 before:top-2.5 before:w-[2px] before:rounded-full before:bg-[color-mix(in_srgb,var(--color-ink)_18%,transparent)]">
                      “{c.quote}”
                      {c.source && (
                        <footer className="mt-1.5 text-[12px] text-mute">
                          {c.url ? (
                            <a href={c.url} target="_blank" rel="noreferrer" className="font-medium text-ink underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
                              {c.source}
                            </a>
                          ) : (
                            c.source
                          )}
                        </footer>
                      )}
                    </blockquote>
                  ) : (
                    <p className="rounded-[10px] bg-paper-2 px-3.5 py-2.5 text-[13px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">None of the sources say this.</p>
                  )}
                  {c.note && <p className="mt-2.5 text-pretty text-[12.5px] leading-relaxed text-ink-2">{c.note}</p>}
                  {v !== "supported" && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        variant="solid"
                        size="sm"
                        onClick={() => {
                          setResolved((r) => [...r, c.id]);
                          onResolve?.(c.id);
                        }}
                      >
                        Mark as checked
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRemoved((r) => [...r, c.id]);
                          setOpen(null);
                          onRemove?.(c.id);
                        }}
                      >
                        Remove claim
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default ClaimCheck;
