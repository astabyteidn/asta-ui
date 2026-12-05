"use client";

import { useState, type FormEvent } from "react";
import { AvailabilityField } from "@/components/kit/variants/field-aui-139";

export default function Demo() {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [done, setDone] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = new FormData(e.currentTarget).get("subdomain");
    if (available) setDone(`Workspace created at ${v}.astabyte.app.`);
    else e.currentTarget.querySelector<HTMLInputElement>("input[name=subdomain]")?.focus();
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form
        onSubmit={submit}
        noValidate
        className="w-full max-w-[440px] rounded-[14px] bg-paper p-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]"
      >
        <p className="text-[12px] font-medium text-mute">Step 2 of 3</p>
        <h3 className="mt-1 text-[18px] font-medium tracking-[-0.015em] text-ink">Pick your workspace address</h3>
        <p className="mb-5 mt-1 text-[13px] text-ink-2">Teammates use it to sign in. Try “astabyte” to see a taken name.</p>
        <AvailabilityField
          onAvailabilityChange={(a) => {
            setAvailable(a);
            setDone("");
          }}
        />
        <button
          type="submit"
          aria-disabled={!available || undefined}
          className="mt-3 h-10 w-full rounded-lg bg-ink text-[14px] font-medium text-paper outline-none transition-[background-color,opacity,transform] duration-150 hover:bg-ink-2 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 active:scale-[0.98] aria-disabled:opacity-45"
        >
          Create workspace
        </button>
        <p className="mt-3 min-h-[18px] text-center text-[12.5px] text-ink-2" aria-live="polite">
          {done}
        </p>
      </form>
    </div>
  );
}
