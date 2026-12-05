"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface FaqItem {
  id: string;
  question: string;
  /** Plain text, so search can find and mark words in it. */
  answer: string;
  category: string;
}

export interface SearchableFaqProps {
  items?: FaqItem[];
  title?: string;
  /** Called by the empty state's button. Left out, the button is hidden. */
  onContact?: (query: string) => void;
  /** Called when someone answers "Was this helpful?". */
  onFeedback?: (id: string, helpful: boolean) => void;
  className?: string;
}

const CSS = `
@keyframes aui143-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui143 * { animation: none !important; transition: none !important } }
`;

const ITEMS: FaqItem[] = [
  { id: "trial", category: "Billing", question: "How long is the free trial?", answer: "Every workspace gets 14 days of the Growth plan. No card is needed, and you drop to Starter when it ends unless you pick a plan." },
  { id: "invoice", category: "Billing", question: "Can I get an invoice with our tax ID?", answer: "Yes. Add your NPWP under Settings, Billing. Every invoice after that shows it, and you can download older ones again with the new details." },
  { id: "cancel", category: "Billing", question: "What happens to my data if I cancel?", answer: "Your sites stay online until the end of the paid period. After that we keep a read-only copy for 30 days so you can export it." },
  { id: "domain", category: "Domains", question: "How do I connect a custom domain?", answer: "Open the site, choose Domains and add the name. Point a CNAME record to edge.astabyte.com. Certificates are issued within a few minutes." },
  { id: "dns", category: "Domains", question: "Why does my domain still show the old site?", answer: "DNS changes can take up to 24 hours to reach every network. Clear your browser cache, or check the record with a DNS lookup tool." },
  { id: "seats", category: "Team", question: "Do viewers count as paid seats?", answer: "No. Only editors and admins are billed. Invite as many viewers as you like on any plan." },
  { id: "sso", category: "Team", question: "Do you support single sign-on?", answer: "SAML single sign-on is on the Scale plan. It works with Google Workspace, Microsoft Entra and Okta." },
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function Mark({ text, q }: { text: string; q: string }): ReactNode {
  if (!q) return text;
  const parts = text.split(new RegExp(`(${esc(q)})`, "ig"));
  return parts.map((p, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-[3px] bg-brand/15 px-0.5 text-ink underline decoration-brand decoration-1 underline-offset-2">
        {p}
      </mark>
    ) : (
      p
    ),
  );
}

/**
 * aui-143 · A help centre FAQ. Search marks the words it found and opens answers that match, chips narrow it to a
 * topic, the count is read out, and a miss offers a way to contact support. Each answer asks whether it helped.
 */
export function SearchableFaq({ items = ITEMS, title = "Frequently asked questions", onContact, onFeedback, className }: SearchableFaqProps) {
  const uid = useId();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [open, setOpen] = useState<string[]>([items[0]?.id].filter(Boolean) as string[]);
  const [voted, setVoted] = useState<Record<string, boolean>>({});

  const q = query.trim();
  const cats = [...new Set(items.map((i) => i.category))];
  const lower = q.toLowerCase();
  const shown = items.filter((i) => (!cat || i.category === cat) && (!q || i.question.toLowerCase().includes(lower) || i.answer.toLowerCase().includes(lower)));
  // While searching, an answer that holds the words opens by itself.
  const isOpen = (i: FaqItem) => open.includes(i.id) || (q.length > 1 && i.answer.toLowerCase().includes(lower) && !open.includes(`-${i.id}`));
  const toggle = (i: FaqItem) => {
    const on = isOpen(i);
    setOpen((o) => (on ? [...o.filter((x) => x !== i.id), `-${i.id}`] : [...o.filter((x) => x !== `-${i.id}`), i.id]));
  };

  const move = (e: KeyboardEvent<HTMLButtonElement>) => {
    const list = [...(e.currentTarget.closest("[data-faq]")?.querySelectorAll<HTMLButtonElement>("[data-faq-trigger]") ?? [])];
    const at = list.indexOf(e.currentTarget);
    const to = e.key === "ArrowDown" ? at + 1 : e.key === "ArrowUp" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : -2;
    if (to === -2) return;
    e.preventDefault();
    list[(to + list.length) % list.length]?.focus();
  };

  const chip = (on: boolean) =>
    cx(
      "h-8 shrink-0 rounded-[7px] px-3 text-[13px] outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
      on ? "bg-ink font-medium text-paper" : "text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:bg-paper-2 hover:text-ink",
    );

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui143 w-full", className)}>
      <style href="asta-accordion-aui-143" precedence="asta">
        {CSS}
      </style>
      <h2 id={`${uid}-h`} className="text-[20px] font-normal tracking-[-0.02em] text-ink">
        {title}
      </h2>

      <label htmlFor={`${uid}-q`} className="mt-4 block text-[13px] font-medium text-ink">
        Search questions
      </label>
      <div className="relative mt-1.5">
        <svg viewBox="0 0 16 16" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
          <circle cx="7" cy="7" r="4.5" />
          <path d="m10.5 10.5 3 3" />
        </svg>
        <input
          id={`${uid}-q`}
          type="search"
          name="q"
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && query && (e.preventDefault(), setQuery(""))}
          placeholder="e.g. invoice, domain, seats"
          className="h-10 w-full rounded-[9px] bg-paper pl-9 pr-3 text-[16px] text-ink outline-none transition-[box-shadow] duration-150 placeholder:text-mute sm:text-[14px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] [&::-webkit-search-cancel-button]:hidden"
        />
      </div>

      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" role="group" aria-label="Topic">
        <button type="button" aria-pressed={!cat} onClick={() => setCat(null)} className={chip(!cat)}>
          All topics
        </button>
        {cats.map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)} className={chip(cat === c)}>
            {c}
          </button>
        ))}
      </div>

      <p className="mt-2 text-[12.5px] text-mute" aria-live="polite">
        {q || cat ? `${shown.length} ${shown.length === 1 ? "question" : "questions"}${q ? ` for “${q}”` : ""}${cat ? ` in ${cat}` : ""}` : `${items.length} questions`}
      </p>

      {shown.length === 0 ? (
        <div className="mt-3 rounded-[12px] bg-paper-2 px-5 py-8 text-center" style={{ animation: "aui143-in .35s cubic-bezier(.16,1,.3,1) both" }}>
          <p className="text-[14px] font-medium text-ink">No answers match “{q}”</p>
          <p className="mt-1 text-[13px] text-mute">Try a shorter word, or pick another topic.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => (setQuery(""), setCat(null))} className="h-9 rounded-[8px] px-3 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] outline-none transition-[background-color] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50">
              Clear search
            </button>
            {onContact && (
              <button type="button" onClick={() => onContact(q)} className="h-9 rounded-[8px] bg-ink px-3 text-[13px] font-medium text-paper outline-none transition-[opacity] duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand/50">
                Ask support
              </button>
            )}
          </div>
        </div>
      ) : (
        <div data-faq className="mt-3 divide-y divide-line border-y border-line">
          {shown.map((i) => {
            const on = isOpen(i);
            const t = `${uid}-${i.id}-t`;
            const p = `${uid}-${i.id}-p`;
            return (
              <div key={i.id} data-state={on ? "open" : "closed"} className="group/faq">
                <h3>
                  <button
                    id={t}
                    type="button"
                    data-faq-trigger
                    aria-expanded={on}
                    aria-controls={p}
                    onClick={() => toggle(i)}
                    onKeyDown={move}
                    className="flex w-full items-start justify-between gap-4 rounded-[8px] py-3.5 text-left text-[14.5px] font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  >
                    <span>
                      <span className="mb-0.5 block text-[11.5px] font-normal text-mute">{i.category}</span>
                      <Mark text={i.question} q={q} />
                    </span>
                    <svg viewBox="0 0 16 16" className="mt-5 h-4 w-4 shrink-0 text-mute transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-data-[state=open]/faq:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                      <path d="m4 6 4 4 4-4" />
                    </svg>
                  </button>
                </h3>
                <div
                  id={p}
                  role="region"
                  aria-labelledby={t}
                  inert={!on}
                  // perf-ok: an accordion panel. The row eases from 0fr to 1fr, so nothing is measured.
                  className="grid transition-[grid-template-rows] duration-[400ms] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
                  style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className={cx("pb-4 pr-8 transition-opacity duration-300", on ? "opacity-100" : "opacity-0")}>
                      <p className="text-[14px] leading-relaxed text-ink-2">
                        <Mark text={i.answer} q={q} />
                      </p>
                      <div className="mt-3 flex items-center gap-2 text-[12.5px] text-mute">
                        {i.id in voted ? (
                          <span role="status">Thanks, that helps us improve this answer.</span>
                        ) : (
                          <>
                            <span>Was this helpful?</span>
                            {[true, false].map((yes) => (
                              <button
                                key={String(yes)}
                                type="button"
                                onClick={() => {
                                  setVoted((v) => ({ ...v, [i.id]: yes }));
                                  onFeedback?.(i.id, yes);
                                }}
                                className="h-7 rounded-[6px] px-2 font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
                              >
                                {yes ? "Yes" : "No"}
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default SearchableFaq;
