"use client";

import { useState, type FormEvent } from "react";
import { FloatingField } from "@/components/kit/variants/field-aui-140";

type Key = "name" | "email" | "company" | "tax";

const RULES: Record<Key, (v: string) => string | null> = {
  name: (v) => (v.trim() ? null : "Enter the name that goes on the invoice."),
  email: (v) => (!v.trim() ? "Enter an email for invoices." : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : "Check the email. It needs an @ and a domain, e.g. rani@astabyte.com."),
  company: () => null,
  tax: (v) => (!v || /^\d{15,16}$/.test(v.replace(/[.\-\s]/g, "")) ? null : "A tax number has 15 or 16 digits."),
};

export default function Demo() {
  const [vals, setVals] = useState<Record<Key, string>>({ name: "Rani Putri", email: "", company: "", tax: "" });
  const [errs, setErrs] = useState<Partial<Record<Key, string | null>>>({});
  const [saved, setSaved] = useState(false);

  const field = (k: Key) => ({
    name: k,
    value: vals[k],
    error: errs[k] ?? undefined,
    onChange: (e: { target: { value: string } }) => {
      setVals((s) => ({ ...s, [k]: e.target.value }));
      setSaved(false);
      // Once an error shows, clear it as soon as the value is fixed, but don't add new ones while typing.
      if (errs[k]) setErrs((s) => ({ ...s, [k]: RULES[k](e.target.value) }));
    },
    onBlur: () => setErrs((s) => ({ ...s, [k]: RULES[k](vals[k]) })),
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = Object.fromEntries((Object.keys(RULES) as Key[]).map((k) => [k, RULES[k](vals[k])])) as Record<Key, string | null>;
    setErrs(next);
    const first = (Object.keys(next) as Key[]).find((k) => next[k]);
    if (first) (e.currentTarget.elements.namedItem(first) as HTMLInputElement | null)?.focus();
    else setSaved(true);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form
        noValidate
        onSubmit={submit}
        className="w-full max-w-[440px] rounded-[14px] bg-paper p-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]"
      >
        <h3 className="text-[16px] font-medium tracking-[-0.015em] text-ink">Billing details</h3>
        <p className="mb-5 mt-1 text-[13px] text-ink-2">Shown on every Astabyte invoice.</p>
        <div className="grid gap-3">
          <FloatingField label="Full name" required autoComplete="name" {...field("name")} />
          <FloatingField label="Billing email" type="email" inputMode="email" autoComplete="email" required example="finance@astabyte.com" {...field("email")} />
          <div className="grid gap-3 sm:grid-cols-2">
            <FloatingField label="Company" autoComplete="organization" hint="Optional" {...field("company")} />
            <FloatingField label="Tax number" inputMode="numeric" autoComplete="off" example="0123456789012345" {...field("tax")} />
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-[12.5px] text-ink-2" aria-live="polite">
            {saved ? "✓ Billing details saved." : ""}
          </p>
          <button
            type="submit"
            className="h-10 rounded-lg bg-ink px-4 text-[14px] font-medium text-paper outline-none transition-[background-color,transform] duration-150 hover:bg-ink-2 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 active:scale-[0.97]"
          >
            Save details
          </button>
        </div>
      </form>
    </div>
  );
}
