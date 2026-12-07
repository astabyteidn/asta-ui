"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-deal-in { from { opacity: 0; transform: translateY(6px) scale(.98) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-pipe * { animation: none !important; transition: none !important } }
`;
const rp = (n: number) => `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(n))}`;
const short = (n: number) => (n >= 1e9 ? `Rp ${(n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 1 })} M` : n >= 1e6 ? `Rp ${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt` : rp(n));

export interface PipelineStage {
  id: string;
  title: string;
  /** Most deals that should sit here at once. Over it, the column says so. */
  limit?: number;
}

export interface Deal {
  id: string;
  company: string;
  /** Rupiah. */
  value: number;
  stage: string;
  owner?: string;
  /** Days since it entered this stage. */
  days?: number;
}

export interface PipelineBoardProps {
  stages?: PipelineStage[];
  defaultDeals?: Deal[];
  /** Called after a deal is added, moved or marked lost. */
  onChange?: (deals: Deal[]) => void;
  /** Initials stamped on deals added from the form. */
  me?: string;
  className?: string;
}

const STAGES: PipelineStage[] = [
  { id: "lead", title: "Lead" },
  { id: "qualified", title: "Qualified" },
  { id: "proposal", title: "Proposal", limit: 3 },
  { id: "won", title: "Won" },
];
const DEALS: Deal[] = [
  { id: "d1", company: "Kopi Senja", value: 18000000, stage: "lead", owner: "RP", days: 2 },
  { id: "d2", company: "Batik Laras", value: 42000000, stage: "qualified", owner: "DA", days: 6 },
  { id: "d3", company: "Toko Rempah Nusa", value: 27500000, stage: "proposal", owner: "RP", days: 9 },
  { id: "d4", company: "Klinik Sehat Kita", value: 96000000, stage: "won", owner: "NL", days: 1 },
];

/** Tracks whether a horizontal scroller has more content to the left or right, for the edge fades. */
function useEdgeFade<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const l = el.scrollLeft > 2;
      const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      setEdge((p) => (p.l === l && p.r === r ? p : { l, r }));
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, []);
  return [ref, edge] as const;
}

/**
 * aui-210 · A sales pipeline instead of a task board: each stage totals its rupiah value, a stage over its
 * limit says "Over limit" in words, deals move forward with one button (or back, or out as lost), and a quick
 * form adds a lead with checks on submit.
 */
export function PipelineBoard({ stages = STAGES, defaultDeals = DEALS, onChange, me = "NL", className }: PipelineBoardProps) {
  const uid = useId();
  const [deals, setDeals] = useState(defaultDeals);
  const [fresh, setFresh] = useState<string | null>(null);
  const [say, setSay] = useState("");
  const [company, setCompany] = useState("");
  const [value, setValue] = useState("");
  const [errors, setErrors] = useState<{ company?: string; value?: string }>({});
  const companyRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const refocus = useRef<string | null>(null);
  const [scroller, edge] = useEdgeFade<HTMLDivElement>();

  useEffect(() => {
    if (!refocus.current) return;
    root.current?.querySelector<HTMLElement>(`[data-advance="${refocus.current}"]`)?.focus();
    refocus.current = null;
  }, [deals]);

  const commit = (next: Deal[]) => {
    setDeals(next);
    onChange?.(next);
  };
  const shift = (d: Deal, by: 1 | -1) => {
    const i = stages.findIndex((s) => s.id === d.stage);
    const to = stages[i + by];
    if (!to) return;
    commit(deals.map((x) => (x.id === d.id ? { ...x, stage: to.id, days: 0 } : x)));
    setFresh(d.id);
    refocus.current = d.id;
    setSay(`${d.company} moved to ${to.title}.`);
  };
  const lose = (d: Deal) => {
    commit(deals.filter((x) => x.id !== d.id));
    setSay(`${d.company} marked as lost.`);
  };
  const parsed = Number(value.replace(/[^\d]/g, ""));
  const add = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!company.trim()) next.company = "Enter the company name.";
    if (!parsed) next.value = "Enter a deal value in rupiah, e.g. 15000000.";
    setErrors(next);
    if (next.company) return companyRef.current?.focus();
    if (next.value) return valueRef.current?.focus();
    const deal: Deal = { id: `d${Date.now()}`, company: company.trim(), value: parsed, stage: stages[0].id, owner: me, days: 0 };
    commit([deal, ...deals]);
    setFresh(deal.id);
    setCompany("");
    setValue("");
    setSay(`${deal.company} added to ${stages[0].title}.`);
  };

  const field = "h-9 w-full rounded-[7px] bg-paper-2 px-2.5 text-[16px] text-ink outline-none transition-[box-shadow,background-color] duration-150 placeholder:text-mute focus-visible:bg-paper focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] sm:text-[13px]";
  const iconBtn = "flex h-7 w-7 items-center justify-center rounded-[6px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper-2 hover:text-ink active:scale-95 focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <div ref={root} className={cx("asta-pipe w-full", className)}>
      <style href="asta-pipeline" precedence="asta">
        {CSS}
      </style>
      {/* Columns scroll sideways inside the board on narrow screens, snapping to each stage. */}
      <div className="relative">
      <span aria-hidden className={cx("pointer-events-none absolute inset-y-0 right-0 z-[2] w-10 bg-gradient-to-l from-[var(--color-paper)] to-transparent transition-opacity duration-200", edge.r ? "opacity-100" : "opacity-0")} />
      <div ref={scroller} className="-mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain px-1 pb-2 pt-1">
        {stages.map((s, si) => {
          const here = deals.filter((d) => d.stage === s.id);
          const total = here.reduce((a, d) => a + d.value, 0);
          const over = s.limit !== undefined && here.length > s.limit;
          const lastStage = si === stages.length - 1;
          return (
            <section key={s.id} aria-labelledby={`${uid}-${s.id}`} className="flex w-[78%] max-w-[260px] shrink-0 snap-start flex-col rounded-[12px] bg-paper-2 p-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:w-auto sm:min-w-[172px] sm:max-w-none sm:flex-1">
              <header className="px-1.5 pb-2.5 pt-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 id={`${uid}-${s.id}`} className="flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.005em] text-ink">
                    <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", lastStage ? "bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" : "bg-[color-mix(in_srgb,var(--color-ink)_24%,transparent)]")} />
                    {s.title}
                  </h4>
                  <span className={cx("inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[11px] font-medium leading-none tabular-nums", over ? "bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]" : "text-mute")}>
                    {over && (
                      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7.5v5" />
                        <path d="M12 16.25h.01" />
                      </svg>
                    )}
                    {here.length}
                    {s.limit !== undefined && ` / ${s.limit}`}
                    {over && <span className="sr-only"> Over limit</span>}
                  </span>
                </div>
                <p className="mt-1.5 whitespace-nowrap text-[18px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">{short(total)}</p>
                {over && <p className="mt-1 text-[11.5px] font-medium text-ink-2">Over limit</p>}
              </header>

              <ul className="flex flex-1 flex-col gap-1.5">
                {here.map((d) => (
                  <li
                    key={d.id}
                    className={cx("rounded-[9px] bg-paper p-3 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]", fresh === d.id && "animate-[asta-deal-in_.32s_cubic-bezier(.16,1,.3,1)]")}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 truncate text-[13.5px] font-medium tracking-[-0.01em] text-ink">{d.company}</p>
                      {d.owner && (
                        <span aria-label={`Owner ${d.owner}`} className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper-2 text-[10px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                          {d.owner}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 flex items-baseline justify-between gap-2 text-[12.5px]">
                      <span className="whitespace-nowrap tabular-nums text-ink-2">{rp(d.value)}</span>
                      {d.days !== undefined && <span className="whitespace-nowrap text-[11.5px] tabular-nums text-mute">{d.days === 0 ? "Today" : `${d.days}d`}</span>}
                    </p>
                    <div className="mt-2.5 flex items-center justify-end gap-1 border-t border-line pt-2.5">
                      <span className="flex items-center gap-0.5">
                        {si > 0 && (
                          <button type="button" aria-label={`Move ${d.company} back to ${stages[si - 1].title}`} onClick={() => shift(d, -1)} className={iconBtn}>
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                              <path d="m15 6-6 6 6 6" />
                            </svg>
                          </button>
                        )}
                        {!lastStage && (
                          <button type="button" aria-label={`Mark ${d.company} as lost`} onClick={() => lose(d)} className={iconBtn}>
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                              <path d="m5 5 14 14" />
                              <path d="M19 5 5 19" />
                            </svg>
                          </button>
                        )}
                        {!lastStage && (
                          <Button
                            size="xs"
                            variant="outline"
                            data-advance={d.id}
                            onClick={() => shift(d, 1)}
                            nudge
                            className="ml-0.5"
                            iconRight={
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                <path d="m9 6 6 6-6 6" />
                              </svg>
                            }
                          >
                            {stages[si + 1].title}
                            <span className="sr-only">, move {d.company}</span>
                          </Button>
                        )}
                        {lastStage && (
                          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-brand" data-advance={d.id} tabIndex={-1}>
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                              <path d="m4 12 5.5 5.5L20 7" />
                            </svg>
                            Won
                          </span>
                        )}
                      </span>
                    </div>
                  </li>
                ))}
                {here.length === 0 && <li className="rounded-[9px] border border-dashed border-[color-mix(in_srgb,var(--color-ink)_14%,transparent)] px-1.5 py-6 text-center text-[12px] text-mute">No deals here yet.</li>}
              </ul>

              {si === 0 && (
                <form onSubmit={add} noValidate className="mt-2 space-y-1.5 rounded-[9px] bg-paper p-2.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                  <label htmlFor={`${uid}-co`} className="block text-[12px] font-medium text-ink">
                    Company
                  </label>
                  <input
                    ref={companyRef}
                    id={`${uid}-co`}
                    name="organization"
                    autoComplete="organization"
                    placeholder="Warung Pintar"
                    value={company}
                    aria-invalid={!!errors.company || undefined}
                    aria-describedby={errors.company ? `${uid}-coe` : undefined}
                    onChange={(e) => setCompany(e.target.value)}
                    className={cx(field, errors.company ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]")}
                  />
                  {errors.company && (
                    <p id={`${uid}-coe`} className="text-[11.5px] text-ink">
                      {errors.company}
                    </p>
                  )}
                  <label htmlFor={`${uid}-v`} className="block pt-0.5 text-[12px] font-medium text-ink">
                    Value in rupiah
                  </label>
                  <input
                    ref={valueRef}
                    id={`${uid}-v`}
                    name="deal-value"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="15.000.000"
                    value={value}
                    aria-invalid={!!errors.value || undefined}
                    aria-describedby={errors.value ? `${uid}-ve` : undefined}
                    onChange={(e) => setValue(e.target.value)}
                    className={cx(field, "tabular-nums", errors.value ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]")}
                  />
                  {errors.value && (
                    <p id={`${uid}-ve`} className="text-[11.5px] text-ink">
                      {errors.value}
                    </p>
                  )}
                  <Button type="submit" size="sm" className="!mt-2.5 w-full">
                    Add lead
                  </Button>
                </form>
              )}
            </section>
          );
        })}
      </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {say}
      </p>
    </div>
  );
}

export default PipelineBoard;
