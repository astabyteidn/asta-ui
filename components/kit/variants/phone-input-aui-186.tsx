"use client";

import { useId, useRef, useState } from "react";
import { PHONE_COUNTRIES, formatPhone, type PhoneCountry } from "@/components/kit/phone-input";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui186-in { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui186 * { animation: none !important; transition: none !important } }`;

export type PhoneKind = "mobile" | "whatsapp" | "office" | "home";

export interface PhoneEntry {
  id: string;
  kind: PhoneKind;
  /** ISO country code. */
  country: string;
  /** National digits only. */
  digits: string;
  primary?: boolean;
}

export interface PhoneListInputProps {
  value?: PhoneEntry[];
  defaultValue?: PhoneEntry[];
  /** Gets every row, plus each complete number in E.164 as `e164`. */
  onChange?: (value: (PhoneEntry & { e164: string })[]) => void;
  /** Rows allowed. Default 4. */
  max?: number;
  countries?: PhoneCountry[];
  /** Country for a new row. */
  defaultCountry?: string;
  /** Heading for the group. */
  label?: string;
  className?: string;
}

const KINDS: Record<PhoneKind, string> = { mobile: "Mobile", whatsapp: "WhatsApp", office: "Office", home: "Home" };

const SAMPLE: PhoneEntry[] = [
  { id: "p1", kind: "mobile", country: "ID", digits: "81234567890", primary: true },
  { id: "p2", kind: "office", country: "SG", digits: "6123" },
];

const slots = (mask: string) => mask.split("").filter((c) => c === "#").length;
const field =
  "h-11 w-full rounded-[8px] bg-paper text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] transition-shadow duration-200 focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] sm:h-9 sm:text-[13.5px]";
const select = `${field} appearance-none pl-2.5 pr-7`;

/** A native select with a chevron drawn in the ink colour. */
const Chevron = () => (
  <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/**
 * aui-186 · A contact's phone numbers as an editable list: a type, a country and a number per row, one marked
 * primary. Rows add and remove, numbers format to each country's pattern and a half-typed one is flagged on blur.
 */
export function PhoneListInput({
  value,
  defaultValue = SAMPLE,
  onChange,
  max = 4,
  countries = PHONE_COUNTRIES,
  defaultCountry = "ID",
  label = "Phone numbers",
  className,
}: PhoneListInputProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const seq = useRef(0);
  const list = value ?? inner;
  const root = useRef<HTMLFieldSetElement>(null);

  const country = (code: string) => countries.find((c) => c.code === code) ?? countries[0];
  const set = (next: PhoneEntry[]) => {
    if (!next.some((r) => r.primary) && next[0]) next = next.map((r, i) => ({ ...r, primary: i === 0 }));
    if (value === undefined) setInner(next);
    onChange?.(next.map((r) => ({ ...r, e164: r.digits.length === slots(country(r.country).mask) ? `+${country(r.country).dial}${r.digits}` : "" })));
  };
  const patch = (id: string, p: Partial<PhoneEntry>) => set(list.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const add = () => {
    seq.current += 1;
    const id = `new-${seq.current}`;
    set([...list, { id, kind: list.some((r) => r.kind === "mobile") ? "whatsapp" : "mobile", country: defaultCountry, digits: "" }]);
    window.setTimeout(() => root.current?.querySelector<HTMLInputElement>(`[data-row="${id}"]`)?.focus(), 0);
  };
  const remove = (i: number) => {
    const next = list.filter((_, k) => k !== i);
    set(next);
    // Keep focus in the list: the row that took its place, or the add button.
    window.setTimeout(() => {
      const inputs = root.current?.querySelectorAll<HTMLInputElement>("input[data-row]");
      (inputs?.[Math.min(i, (inputs?.length ?? 1) - 1)] ?? root.current?.querySelector<HTMLButtonElement>("[data-add]"))?.focus();
    }, 0);
  };

  return (
    <fieldset ref={root} className={cx("aui186 w-full min-w-0", className)}>
      <style href="asta-aui186" precedence="asta">{CSS}</style>
      <legend className="text-[13px] font-medium text-ink">{label}</legend>
      <ul className="mt-2.5 flex flex-col gap-2.5">
        {list.map((r, i) => {
          const c = country(r.country);
          const need = slots(c.mask);
          const bad = touched[r.id] && r.digits.length > 0 && r.digits.length < need;
          const empty = touched[r.id] && r.digits.length === 0;
          const msg = bad ? `Enter all ${need} digits for ${c.name}.` : empty ? "Enter a number or remove this row." : "";
          const base = `${uid}-${r.id}`;
          return (
            <li
              key={r.id}
              className={cx(
                "rounded-[10px] p-3.5 transition-[background-color,box-shadow] duration-200",
                r.primary
                  ? "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
                  : "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
              )}
              style={{ animation: `aui186-in .35s ${EASE} both` }}
            >
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-[112px_96px_minmax(0,1fr)]">
                <div>
                  <label htmlFor={`${base}-k`} className="mb-1.5 block text-[12px] text-mute">
                    Type
                  </label>
                  <div className="relative">
                    <select id={`${base}-k`} value={r.kind} onChange={(e) => patch(r.id, { kind: e.target.value as PhoneKind })} className={select}>
                      {(Object.keys(KINDS) as PhoneKind[]).map((k) => (
                        <option key={k} value={k}>
                          {KINDS[k]}
                        </option>
                      ))}
                    </select>
                    <Chevron />
                  </div>
                </div>
                <div>
                  <label htmlFor={`${base}-c`} className="mb-1.5 block text-[12px] text-mute">
                    Country
                  </label>
                  <div className="relative">
                    <select
                      id={`${base}-c`}
                      value={r.country}
                      autoComplete="tel-country-code"
                      onChange={(e) => {
                        const n = slots(country(e.target.value).mask);
                        patch(r.id, { country: e.target.value, digits: r.digits.slice(0, n) });
                      }}
                      className={cx(select, "tabular-nums")}
                    >
                      {countries.map((x) => (
                        <option key={x.code} value={x.code}>
                          {x.code} +{x.dial}
                        </option>
                      ))}
                    </select>
                    <Chevron />
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor={`${base}-n`} className="mb-1.5 block text-[12px] text-mute">
                    Number
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id={`${base}-n`}
                      data-row={r.id}
                      name={`phone_${i}`}
                      type="tel"
                      inputMode="tel"
                      autoComplete={i === 0 ? "tel-national" : "off"}
                      placeholder={formatPhone("".padEnd(need, "1"), c.mask)}
                      value={formatPhone(r.digits, c.mask)}
                      aria-invalid={!!msg || undefined}
                      aria-describedby={msg ? `${base}-e` : undefined}
                      onChange={(e) => patch(r.id, { digits: e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, need) })}
                      onBlur={() => setTouched((t) => ({ ...t, [r.id]: true }))}
                      className={cx(field, "min-w-0 flex-1 px-3 tabular-nums placeholder:text-mute", msg && "!shadow-[inset_0_0_0_1.5px_var(--color-ink)]")}
                    />
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      disabled={list.length === 1}
                      aria-label={`Remove ${KINDS[r.kind]} number ${i + 1}`}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-[8px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:text-ink active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-35 sm:h-9 sm:w-9"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M4 6.5h16" />
                        <path d="M9.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v1.5" />
                        <path d="m6 6.5.9 12.6a2 2 0 0 0 2 1.9h6.2a2 2 0 0 0 2-1.9L18 6.5" />
                        <path d="M10 10.5v6" />
                        <path d="M14 10.5v6" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-ink-2">
                  <input
                    type="radio"
                    name={`${uid}-primary`}
                    checked={!!r.primary}
                    onChange={() => set(list.map((x) => ({ ...x, primary: x.id === r.id })))}
                    className="h-4 w-4 accent-[var(--color-brand)] outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  />
                  {r.primary ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                      Primary number
                      <span className="rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">Default</span>
                    </span>
                  ) : (
                    "Make primary"
                  )}
                </label>
                {msg && (
                  <p id={`${base}-e`} className="text-[12px] font-medium text-ink">
                    <span aria-hidden>! </span>
                    {msg}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          data-add
          onClick={add}
          disabled={list.length >= max}
          className="-ml-2 text-brand hover:text-brand"
          iconLeft={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M12 4v16" />
              <path d="M4 12h16" />
            </svg>
          }
        >
          Add number
        </Button>
        <span className="text-[12px] tabular-nums text-mute">
          {list.length} of {max}
        </span>
      </div>
    </fieldset>
  );
}

export default PhoneListInput;
