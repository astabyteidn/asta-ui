"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui233-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes aui233-form { from { opacity: 0; transform: translateY(-4px) } }
@media (prefers-reduced-motion: reduce) { .aui233 * { animation: none !important; transition-duration: 0s !important } }`;

export type CardBrand = "visa" | "mastercard" | "amex" | "jcb" | "card";

export interface SavedCard {
  id: string;
  brand: CardBrand;
  last4: string;
  /** "MM/YY". */
  exp: string;
  holder?: string;
}

export interface NewCard {
  name: string;
  number: string;
  exp: string;
  cvc: string;
  brand: CardBrand;
}

export interface PaymentMethodsProps {
  defaultCards?: SavedCard[];
  defaultCardId?: string;
  /** This month, to flag cards that expire within two months. Leave it out to skip the check. */
  today?: { month: number; year: number };
  /** Save a new card. Return the stored card, or throw with a message to show. */
  onAdd?: (card: NewCard) => Promise<SavedCard>;
  onRemove?: (id: string) => Promise<void> | void;
  onMakeDefault?: (id: string) => Promise<void> | void;
  className?: string;
}

const BRAND: Record<CardBrand, { label: string; name: string; tile: string }> = {
  visa: { label: "VISA", name: "Visa", tile: "bg-brand text-on-brand" },
  mastercard: { label: "MC", name: "Mastercard", tile: "bg-ink text-paper" },
  amex: { label: "AMEX", name: "American Express", tile: "bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_18%,transparent)]" },
  jcb: { label: "JCB", name: "JCB", tile: "bg-paper-2 text-ink" },
  card: { label: "CARD", name: "Card", tile: "bg-paper-2 text-ink-2" },
};

export const detectBrand = (n: string): CardBrand => (/^4/.test(n) ? "visa" : /^(5[1-5]|2[2-7])/.test(n) ? "mastercard" : /^3[47]/.test(n) ? "amex" : /^35/.test(n) ? "jcb" : "card");

const luhn = (n: string) => {
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return n.length >= 13 && sum % 10 === 0;
};

const groupNumber = (digits: string, brand: CardBrand) =>
  brand === "amex" ? [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)].filter(Boolean).join(" ") : digits.match(/.{1,4}/g)?.join(" ") ?? "";

const monthsLeft = (exp: string, t: { month: number; year: number }) => {
  const [m, y] = exp.split("/").map(Number);
  return (2000 + (y ?? 0) - t.year) * 12 + ((m ?? 0) - t.month);
};

type Field = "name" | "number" | "exp" | "cvc";

/**
 * aui-233 · Saved cards for a workspace. Pick the default, remove a card after a one-line confirm, and add a
 * new one in a form that formats the number as you type, spots the brand and checks it before sending.
 */
export function PaymentMethods({ defaultCards = [], defaultCardId, today, onAdd, onRemove, onMakeDefault, className }: PaymentMethodsProps) {
  const uid = useId();
  const [cards, setCards] = useState(defaultCards);
  const [def, setDef] = useState(defaultCardId ?? defaultCards[0]?.id);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [adding, setAdding] = useState(defaultCards.length === 0);
  const [form, setForm] = useState({ name: "", number: "", exp: "", cvc: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const digits = form.number.replace(/\D/g, "");
  const brand = detectBrand(digits);
  const errors: Partial<Record<Field, string>> = {};
  if (!form.name.trim()) errors.name = "Enter the name printed on the card.";
  if (!luhn(digits)) errors.number = digits.length < 13 ? "Enter the full card number." : "That number doesn't look right. Check the digits.";
  const [mm, yy] = form.exp.split("/").map((s) => Number(s.trim()));
  if (!mm || mm > 12 || !yy) errors.exp = "Use MM / YY, like 08 / 28.";
  else if (today && monthsLeft(`${mm}/${yy}`, today) < 0) errors.exp = "This card has expired.";
  if (!/^\d{3,4}$/.test(form.cvc)) errors.cvc = brand === "amex" ? "4 digits on the front." : "3 digits on the back.";

  const show = (f: Field) => touched[f] && errors[f];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, number: true, exp: true, cvc: true });
    const first = (["name", "number", "exp", "cvc"] as Field[]).find((f) => errors[f]);
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    setSaving(true);
    setNotice("");
    try {
      const saved = (await onAdd?.({ ...form, number: digits, brand })) ?? { id: `card-${digits.slice(-4)}-${cards.length}`, brand, last4: digits.slice(-4), exp: `${String(mm).padStart(2, "0")}/${String(yy).padStart(2, "0")}`, holder: form.name };
      setCards((c) => [...c, saved]);
      if (!def) setDef(saved.id);
      setForm({ name: "", number: "", exp: "", cvc: "" });
      setTouched({});
      setAdding(false);
      setNotice(`✓ ${BRAND[saved.brand].name} ending ${saved.last4} added`);
    } catch (err) {
      setNotice(`! ${err instanceof Error && err.message ? err.message : "The card was declined. Try another card."}`);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c: SavedCard) => {
    setBusy(c.id);
    try {
      await onRemove?.(c.id);
      setCards((list) => list.filter((x) => x.id !== c.id));
      setNotice(`Card ending ${c.last4} removed`);
    } catch {
      setNotice("! Couldn't remove the card. Try again.");
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };

  const makeDefault = async (c: SavedCard) => {
    setBusy(c.id);
    try {
      await onMakeDefault?.(c.id);
      setDef(c.id);
      setNotice(`✓ Card ending ${c.last4} is now the default`);
    } catch {
      setNotice("! Couldn't change the default card.");
    } finally {
      setBusy(null);
    }
  };

  const input = (f: Field) =>
    cx(
      "mt-1 h-10 w-full rounded-[8px] bg-paper px-3 text-[16px] tabular-nums text-ink outline-none placeholder:text-mute sm:text-[14px]",
      show(f) ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand)]",
    );
  const err = (f: Field) =>
    show(f) ? (
      <span id={`${uid}-${f}-e`} className="mt-1 block text-[12px] font-medium text-ink">
        ! {errors[f]}
      </span>
    ) : null;
  const field = (f: Field) => ({
    id: `${uid}-${f}`,
    onBlur: () => form[f] && setTouched((t) => ({ ...t, [f]: true })),
    "aria-invalid": show(f) ? true : undefined,
    "aria-describedby": show(f) ? `${uid}-${f}-e` : undefined,
    className: input(f),
  });

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx("aui233 w-full overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]", className)}
    >
      <style href="asta-aui233" precedence="asta">{CSS}</style>
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
        <div>
          <h3 id={`${uid}-t`} className="text-[15px] font-medium tracking-[-0.01em]">
            Payment methods
          </h3>
          <p className="text-[12.5px] text-mute">The default card pays every invoice.</p>
        </div>
        {!adding && (
          <Button size="sm" variant="outline" onClick={() => setAdding(true)}>
            Add card
          </Button>
        )}
      </header>

      <ul className="divide-y divide-line">
        {cards.length === 0 && !adding && <li className="px-5 py-8 text-center text-[13.5px] text-mute">No cards yet. Add one to pay invoices.</li>}
        {cards.map((c, i) => {
          const isDef = c.id === def;
          const left = today ? monthsLeft(c.exp, today) : 99;
          return (
            <li key={c.id} className="px-4 py-3 sm:px-5" style={{ animation: `aui233-in .4s cubic-bezier(.16,1,.3,1) ${i * 40}ms both` }}>
              <div className="flex flex-wrap items-center gap-3">
                <span aria-hidden className={cx("grid h-8 w-12 shrink-0 place-items-center rounded-[6px] text-[10px] font-bold tracking-[0.04em]", BRAND[c.brand].tile)}>
                  {BRAND[c.brand].label}
                </span>
                <div className="min-w-0 flex-[1_1_190px]">
                  <p className="text-[13.5px] font-medium tabular-nums">
                    <span className="sr-only">{BRAND[c.brand].name} ending </span>
                    <span aria-hidden>•••• </span>
                    {c.last4}
                    {isDef && <span className="ml-2 rounded-full bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-2 py-0.5 text-[11px] font-medium text-brand">Default</span>}
                  </p>
                  <p className="text-[12.5px] tabular-nums text-mute">
                    {left < 0 ? <span className="font-medium text-ink">! Expired {c.exp}</span> : left <= 2 ? <span className="whitespace-nowrap font-medium text-ink">! Expires soon · {c.exp}</span> : `Expires ${c.exp}`}
                    {c.holder && ` · ${c.holder}`}
                  </p>
                </div>
                {confirm === c.id ? (
                  <div className="flex w-full items-center justify-end gap-2 sm:w-auto" role="group" aria-label={`Confirm removing card ending ${c.last4}`}>
                    <span className="text-[12.5px] text-ink-2">Remove this card?</span>
                    <Button size="xs" variant="ghost" onClick={() => setConfirm(null)}>
                      Keep it
                    </Button>
                    <Button size="xs" variant="danger" loading={busy === c.id} onClick={() => remove(c)}>
                      Remove card
                    </Button>
                  </div>
                ) : (
                  <div className="ml-auto flex items-center gap-1">
                    {!isDef && (
                      <Button size="xs" variant="ghost" loading={busy === c.id} onClick={() => makeDefault(c)}>
                        Make default
                      </Button>
                    )}
                    <Button
                      size="xs"
                      variant="ghost"
                      disabled={isDef && cards.length > 1}
                      title={isDef && cards.length > 1 ? "Make another card the default first" : undefined}
                      onClick={() => setConfirm(c.id)}
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {adding && (
        <form onSubmit={submit} noValidate className="border-t border-line bg-paper-2 p-4 sm:p-5" style={{ animation: "aui233-form .3s cubic-bezier(.16,1,.3,1) both" }} aria-label="Add a card">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-[12.5px] font-medium text-ink-2 sm:col-span-2" htmlFor={`${uid}-name`}>
              Name on card
              <input {...field("name")} type="text" name="cc-name" autoComplete="cc-name" placeholder="Rani Putri" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              {err("name")}
            </label>
            <label className="relative block text-[12.5px] font-medium text-ink-2 sm:col-span-2" htmlFor={`${uid}-number`}>
              Card number
              <span className="relative block">
                <input
                  {...field("number")}
                  type="text"
                  name="cc-number"
                  autoComplete="cc-number"
                  inputMode="numeric"
                  placeholder="4242 4242 4242 4242"
                  value={form.number}
                  onChange={(e) => {
                    const d = e.target.value.replace(/\D/g, "").slice(0, detectBrand(e.target.value.replace(/\D/g, "")) === "amex" ? 15 : 19);
                    setForm({ ...form, number: groupNumber(d, detectBrand(d)) });
                  }}
                />
                {digits.length > 0 && (
                  <span className={cx("absolute right-2 top-1/2 mt-0.5 grid h-6 w-10 -translate-y-1/2 place-items-center rounded-[5px] text-[9px] font-bold tracking-[0.04em]", BRAND[brand].tile)} aria-live="polite">
                    <span className="sr-only">Detected </span>
                    {BRAND[brand].label}
                  </span>
                )}
              </span>
              {err("number")}
            </label>
            <label className="block text-[12.5px] font-medium text-ink-2" htmlFor={`${uid}-exp`}>
              Expiry
              <input
                {...field("exp")}
                type="text"
                name="cc-exp"
                autoComplete="cc-exp"
                inputMode="numeric"
                placeholder="MM / YY"
                value={form.exp}
                onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                  setForm({ ...form, exp: d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d });
                }}
              />
              {err("exp")}
            </label>
            <label className="block text-[12.5px] font-medium text-ink-2" htmlFor={`${uid}-cvc`}>
              Security code
              <input {...field("cvc")} type="text" name="cc-csc" autoComplete="cc-csc" inputMode="numeric" placeholder={brand === "amex" ? "1234" : "123"} value={form.cvc} onChange={(e) => setForm({ ...form, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
              {err("cvc")}
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            {cards.length > 0 && (
              <Button type="button" size="sm" variant="ghost" onClick={() => {
                  setAdding(false);
                  setTouched({});
                }}>
                Cancel
              </Button>
            )}
            <Button type="submit" size="sm" loading={saving}>
              Save card
            </Button>
          </div>
        </form>
      )}

      <p className="min-h-0 px-4 text-[12.5px] sm:px-5" aria-live="polite">
        {notice && <span className={cx("block py-3", notice.startsWith("!") ? "font-medium text-ink" : "text-ink-2")}>{notice}</span>}
      </p>
    </section>
  );
}

export default PaymentMethods;
