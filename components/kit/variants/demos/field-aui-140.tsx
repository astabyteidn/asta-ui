"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";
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
        className="w-full max-w-[480px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6"
      >
        <div className="mb-6 flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" aria-hidden>
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 1.5h9v13l-2-1.2-2.5 1.2-2.5-1.2-2 1.2zM6 5.5h4M6 8.5h4" />
            </svg>
          </span>
          <div>
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Billing details</h3>
            <p className="mt-0.5 text-[13px] text-mute">Shown on every Astabyte invoice.</p>
          </div>
        </div>
        <div className="grid gap-3">
          <FloatingField label="Full name" required autoComplete="name" {...field("name")} />
          <FloatingField label="Billing email" type="email" inputMode="email" autoComplete="email" required example="finance@astabyte.com" {...field("email")} />
          <div className="grid gap-3 sm:grid-cols-2">
            <FloatingField label="Company" autoComplete="organization" hint="Optional" {...field("company")} />
            <FloatingField label="Tax number" inputMode="numeric" autoComplete="off" example="0123456789012345" {...field("tax")} />
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
          <p className="flex items-center gap-2 text-[12.5px] text-ink-2" aria-live="polite">
            {saved && (
              <>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
                Billing details saved.
              </>
            )}
          </p>
          <Button type="submit" variant="solid">
            Save details
          </Button>
        </div>
      </form>
    </div>
  );
}
