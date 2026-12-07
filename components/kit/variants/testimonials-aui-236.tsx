"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui236-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui236 * { animation: none !important; transition: none !important } }
`;

export interface WallReview {
  id: string;
  quote: string;
  /** A phrase from the quote to set in bold. Must appear in it word for word. */
  highlight?: string;
  name: string;
  /** Role and company. */
  title?: string;
  /** 1–5. */
  rating?: number;
  /** Where it came from, e.g. "Review", "Email" or "Support chat". */
  source?: string;
  /** Used by the filter, e.g. "Agencies". */
  segment?: string;
}

export interface TestimonialWallProps {
  reviews?: WallReview[];
  /** Average shown in the header, e.g. 4.8. Worked out from the ratings when left out. */
  average?: number;
  /** Total reviews in the header, e.g. "1.240". Defaults to the number of reviews passed. */
  total?: string;
  /** Cards shown before "Show more". */
  initial?: number;
  label?: string;
  className?: string;
}

const REVIEWS: WallReview[] = [
  { id: "r1", quote: "We stopped chasing payments by hand. Reminders go out on their own and clients pay on time.", highlight: "clients pay on time", name: "Rani Putri", title: "Finance lead, Kopi Senja", rating: 5, source: "Review", segment: "Shops" },
  { id: "r2", quote: "Quotes, contracts and invoices in one place. Our clients sign from their phone.", name: "Dimas Arya", title: "Founder, Studio Lintas", rating: 5, source: "Email", segment: "Agencies" },
  { id: "r3", quote: "The month-end close used to take my whole team three days. Now it is one person and one afternoon, and the export lands in our books with the right tax codes.", highlight: "one person and one afternoon", name: "Sari Wulandari", title: "Controller, Toko Rimba", rating: 5, source: "Review", segment: "Finance teams" },
  { id: "r4", quote: "Support answered in four minutes on a Sunday.", name: "Bayu Pratama", title: "Owner, Bengkel Bayu", rating: 5, source: "Support chat", segment: "Shops" },
  { id: "r5", quote: "Recurring invoices for 60 retainer clients, set once. It just runs.", highlight: "set once", name: "Ayu Lestari", title: "Ops, Ruang Kreatif", rating: 4, source: "Review", segment: "Agencies" },
  { id: "r6", quote: "Multi-currency was the reason we switched. We bill in rupiah, dollars and euros from the same account.", name: "Hendra Gunawan", title: "CFO, Lautan Logistik", rating: 5, source: "Review", segment: "Finance teams" },
  { id: "r7", quote: "I can see who opened an invoice and who hasn't. Follow-ups are polite instead of awkward.", name: "Maya Santoso", title: "Account manager, Studio Lintas", rating: 5, source: "Email", segment: "Agencies" },
  { id: "r8", quote: "Setup took twenty minutes including the payment page. Our first invoice was paid that evening.", highlight: "paid that evening", name: "Fajar Nugroho", title: "Owner, Roti Fajar", rating: 5, source: "Review", segment: "Shops" },
  { id: "r9", quote: "Audit season is calmer. Every change to an invoice has a name and a time next to it.", name: "Lina Hartono", title: "Auditor, Hartono & Rekan", rating: 4, source: "Review", segment: "Finance teams" },
];

const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 16 16" className={cx("size-3.5", n <= value ? "text-ink" : "text-line")} fill="currentColor" aria-hidden>
          <path d="M8 1.5l1.9 4 4.4.5-3.3 3 .9 4.3L8 11.1l-3.9 2.2.9-4.3-3.3-3 4.4-.5L8 1.5Z" />
        </svg>
      ))}
    </span>
  );
}

function Quote({ text, highlight }: { text: string; highlight?: string }) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (!highlight || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className="font-medium text-ink underline decoration-brand/50 decoration-2 underline-offset-[3px]">{highlight}</strong>
      {text.slice(at + highlight.length)}
    </>
  );
}

/**
 * aui-236 · A wall of reviews. Signature: cards of mixed length packed into columns, a rating summary on top,
 * segment filters, the key phrase of each quote underlined in brand, and a faded "Show more" so the wall starts
 * short and grows on request.
 */
export function TestimonialWall({ reviews = REVIEWS, average, total, initial = 6, label = "What customers say", className }: TestimonialWallProps) {
  const id = useId();
  const [seg, setSeg] = useState("All");
  const [all, setAll] = useState(false);
  const segments = ["All", ...new Set(reviews.map((r) => r.segment).filter(Boolean) as string[])];
  const list = seg === "All" ? reviews : reviews.filter((r) => r.segment === seg);
  const shown = all ? list : list.slice(0, initial);
  const rated = reviews.filter((r) => r.rating);
  const avg = average ?? (rated.length ? rated.reduce((n, r) => n + (r.rating ?? 0), 0) / rated.length : 0);

  return (
    <section aria-labelledby={`${id}-t`} className={cx("aui236 w-full max-w-[1040px]", className)}>
      <style href="asta-aui236" precedence="asta">
        {CSS}
      </style>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id={`${id}-t`} className="text-balance text-[24px] tracking-[-0.025em] text-ink sm:text-[28px]">
            {label}
          </h2>
          {avg > 0 && (
            <p className="mt-1.5 flex items-center gap-2 text-[13px] text-ink-2">
              <Stars value={Math.round(avg)} />
              <span>
                <span className="text-[15px] font-medium tracking-[-0.01em] tabular-nums text-ink">{avg.toFixed(1).replace(".", ",")}</span> average from <span className="tabular-nums">{total ?? reviews.length}</span> reviews
              </span>
            </p>
          )}
        </div>
        {segments.length > 2 && (
          <div role="group" aria-label="Show reviews from" className="flex max-w-full gap-0.5 overflow-x-auto rounded-[10px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {segments.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={seg === s}
                onClick={() => {
                  setSeg(s);
                  setAll(false);
                }}
                className={cx(
                  "h-8 shrink-0 whitespace-nowrap rounded-[8px] px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150",
                  seg === s ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-mute hover:text-ink",
                  FOCUS,
                )}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative mt-6">
        <ul key={seg} className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {shown.map((r, i) => (
            <li key={r.id} className="mb-4 break-inside-avoid" style={{ animation: `aui236-in .5s ${EASE} ${Math.min(i, 8) * 45}ms both` }}>
              <figure className="flex flex-col gap-4 rounded-[14px] bg-paper p-5 sm:p-6 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
                <div className="flex items-center justify-between gap-2">
                  {r.rating ? <Stars value={r.rating} /> : <span />}
                  {r.source && <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{r.source}</span>}
                </div>
                <blockquote className="text-pretty text-[13.5px] leading-relaxed text-ink-2 sm:text-[14px]">
                  <Quote text={r.quote} highlight={r.highlight} />
                </blockquote>
                <figcaption className="flex items-center gap-2.5">
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                    {initials(r.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-ink">{r.name}</span>
                    {r.title && <span className="block truncate text-[12px] text-mute">{r.title}</span>}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        {!shown.length && <p className="py-10 text-center text-[13.5px] text-mute">No reviews from {seg.toLowerCase()} yet.</p>}
        {!all && list.length > shown.length && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(to_bottom,transparent,var(--color-paper)_85%)]" aria-hidden />
        )}
      </div>
      {list.length > initial && (
        <div className="mt-2 flex justify-center">
          <Button variant="outline" size="sm" aria-expanded={all} onClick={() => setAll((a) => !a)}>
            {all ? "Show fewer reviews" : `Show ${list.length - shown.length} more reviews`}
          </Button>
        </div>
      )}
    </section>
  );
}

export default TestimonialWall;
