"use client";

import { useId, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui192-rise { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes aui192-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
.aui192-rise { animation: aui192-rise .55s ${EASE} backwards }
.aui192-pop { animation: aui192-pop .3s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui192-rise, .aui192-pop { animation: none } .aui192 * { transition: none !important } }
`;

export interface CompareModel {
  id: string;
  name: string;
  /** One line on what it's for. */
  tagline: string;
  /** Context window in tokens. */
  context: number;
  /** Price per million input tokens. */
  inputPrice: number;
  /** Price per million output tokens. */
  outputPrice: number;
  /** Output speed in tokens per second. */
  speed: number;
  recommended?: boolean;
}

export interface ModelCompareCardsProps {
  models?: CompareModel[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Monthly usage in millions of tokens the estimate starts at. */
  defaultUsage?: number;
  /** Share of usage that's input, 0–1. The rest is output. */
  inputShare?: number;
  /** Currency sign for prices. */
  currency?: string;
  title?: string;
  className?: string;
}

const MODELS: CompareModel[] = [
  { id: "mini", name: "Astra 3 Mini", tagline: "Classify, tag and route at volume", context: 128_000, inputPrice: 0.15, outputPrice: 0.6, speed: 210 },
  { id: "std", name: "Astra 3", tagline: "Support replies, drafts and summaries", context: 200_000, inputPrice: 1.2, outputPrice: 4.8, speed: 95, recommended: true },
  { id: "pro", name: "Astra 3 Pro", tagline: "Contracts, code review, long research", context: 1_000_000, inputPrice: 6, outputPrice: 24, speed: 42 },
];

const ctx = (n: number) => (n >= 1_000_000 ? `${n / 1_000_000}M` : `${Math.round(n / 1000)}k`);

/**
 * Models side by side as cards you pick from: context, input and output price, and speed, with the best in each
 * row marked in words. A usage box turns the prices into a monthly estimate per model, so the choice is about
 * the bill and not only the spec sheet. Native radios underneath, so arrow keys and forms work.
 */
export function ModelCompareCards({
  models = MODELS,
  value,
  defaultValue,
  onChange,
  defaultUsage = 40,
  inputShare = 0.75,
  currency = "$",
  title = "Choose a model",
  className,
}: ModelCompareCardsProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue ?? models.find((m) => m.recommended)?.id ?? models[0]?.id);
  const [usage, setUsage] = useState(String(defaultUsage));
  const [touched, setTouched] = useState(false);
  const picked = value ?? inner;
  const n = Number(usage.replace(",", "."));
  const valid = usage.trim() !== "" && Number.isFinite(n) && n >= 0 && n <= 100_000;

  const best = {
    context: Math.max(...models.map((m) => m.context)),
    input: Math.min(...models.map((m) => m.inputPrice)),
    output: Math.min(...models.map((m) => m.outputPrice)),
    speed: Math.max(...models.map((m) => m.speed)),
  };
  const money = (x: number) => `${currency}${x < 10 ? x.toFixed(2) : Math.round(x).toLocaleString("en-US")}`;
  const monthly = (m: CompareModel) => n * (inputShare * m.inputPrice + (1 - inputShare) * m.outputPrice);
  const cheapest = Math.min(...models.map(monthly));

  const pick = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };

  return (
    <section aria-labelledby={`${uid}-t`} className={cx("aui192 w-full min-w-0", className)}>
      <style href="asta-aui192" precedence="asta">
        {CSS}
      </style>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h3 id={`${uid}-t`} className="text-balance text-[17px] font-medium tracking-[-0.02em] text-ink">
          {title}
        </h3>
        <div>
          <label htmlFor={`${uid}-u`} className="block text-[12px] font-medium text-ink-2">
            Monthly usage
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              id={`${uid}-u`}
              name="monthlyTokens"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={usage}
              aria-invalid={touched && !valid}
              aria-describedby={`${uid}-ue`}
              onChange={(e) => setUsage(e.target.value)}
              onBlur={() => setTouched(true)}
              className="h-9 w-[92px] rounded-[8px] bg-paper-2 px-2.5 text-right text-[16px] tabular-nums text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] transition-[box-shadow,background-color] duration-150 focus-visible:bg-paper focus-visible:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_55%,transparent),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)] aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_var(--color-ink)] sm:text-[13.5px]"
            />
            <span className="text-[12.5px] text-mute">million tokens</span>
          </div>
          <p id={`${uid}-ue`} className={cx("mt-1 text-[11.5px]", touched && !valid ? "font-medium text-ink" : "sr-only")}>
            {touched && !valid ? "Type a number of millions, like 40." : `About ${Math.round(inputShare * 100)}% input, the rest output.`}
          </p>
        </div>
      </div>

      <div role="radiogroup" aria-labelledby={`${uid}-t`} className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
        {models.map((m, k) => {
          const on = picked === m.id;
          const est = monthly(m);
          const rows = [
            { t: "Context", v: `${ctx(m.context)} tokens`, b: m.context === best.context, w: "Largest" },
            { t: "Input", v: `${money(m.inputPrice)} / 1M`, b: m.inputPrice === best.input, w: "Lowest" },
            { t: "Output", v: `${money(m.outputPrice)} / 1M`, b: m.outputPrice === best.output, w: "Lowest" },
            { t: "Speed", v: `${m.speed} tok/s`, b: m.speed === best.speed, w: "Fastest" },
          ];
          return (
            <label
              key={m.id}
              className={cx(
                "aui192-rise relative flex min-w-0 cursor-pointer flex-col rounded-[12px] bg-paper p-4 transition-[box-shadow,transform] duration-200 active:scale-[0.99] sm:p-[18px]",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                on
                  ? "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1.5px_var(--color-brand),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_14px_32px_-16px_color-mix(in_srgb,var(--color-brand)_45%,transparent)]"
                  : "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-18px_color-mix(in_srgb,var(--color-ink)_18%,transparent)] hover:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_12px_32px_-16px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]",
              )}
              style={{ animationDelay: `${k * 60}ms` }}
            >
              <input type="radio" name={`${uid}-model`} value={m.id} checked={on} onChange={() => pick(m.id)} className="sr-only" />
              <span className="flex items-start justify-between gap-2">
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium tracking-[-0.015em] text-ink">{m.name}</span>
                  {m.recommended && (
                    <span className="mt-1.5 inline-flex items-center rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">Recommended</span>
                  )}
                </span>
                <span
                  aria-hidden
                  className={cx(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-full transition-[background-color,box-shadow] duration-200",
                    on ? "bg-brand text-on-brand" : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
                  )}
                >
                  {on && (
                    <svg viewBox="0 0 24 24" className="aui192-pop h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m4 12 5.5 5.5L20 7" />
                    </svg>
                  )}
                </span>
              </span>
              <span className="mt-1.5 block text-pretty text-[12.5px] leading-snug text-mute">{m.tagline}</span>
              <span className="mt-4 block rounded-[10px] bg-paper-2 px-3 py-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                {rows.map((r) => (
                  <span key={r.t} className="flex items-center justify-between gap-2 py-[5px] text-[12.5px]">
                    <span className="text-mute">{r.t}</span>
                    <span className="flex min-w-0 items-center gap-1.5 whitespace-nowrap tabular-nums text-ink">
                      {r.b && <span className="rounded-[5px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1 text-[10.5px] font-medium text-brand">{r.w}</span>}
                      {r.v}
                    </span>
                  </span>
                ))}
              </span>
              <span className="mt-auto flex items-end justify-between gap-2 pt-4">
                <span className="text-[12px] leading-tight text-mute">
                  Est. per month
                  {valid && est === cheapest && models.length > 1 && <span className="block text-[11px] font-medium text-ink-2">Cheapest here</span>}
                </span>
                <span className="whitespace-nowrap text-[24px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink" aria-live={on ? "polite" : undefined}>
                  {valid ? (
                    <>
                      <span className="mr-px text-[0.6em] text-mute">{currency}</span>
                      {money(est).slice(currency.length)}
                    </>
                  ) : (
                    "—"
                  )}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

export default ModelCompareCards;
