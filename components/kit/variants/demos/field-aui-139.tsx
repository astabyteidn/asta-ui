"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";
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
        className="w-full max-w-[460px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-[12px] text-mute">Step 2 of 3</p>
          <div className="flex gap-1" aria-hidden>
            <span className="h-1 w-6 rounded-full bg-brand" />
            <span className="h-1 w-6 rounded-full bg-brand" />
            <span className="h-1 w-6 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]" />
          </div>
        </div>
        <h3 className="mt-4 text-balance text-[18px] font-medium tracking-[-0.02em] text-ink">Pick your workspace address</h3>
        <p className="mb-6 mt-1 text-pretty text-[13px] text-mute">Teammates use it to sign in. Try “astabyte” to see a taken name.</p>
        <AvailabilityField
          onAvailabilityChange={(a) => {
            setAvailable(a);
            setDone("");
          }}
        />
        <Button type="submit" variant="solid" size="md" aria-disabled={!available || undefined} className="mt-4 w-full">
          Create workspace
        </Button>
        <p className="mt-3 min-h-[18px] text-center text-[12.5px] text-ink-2" aria-live="polite">
          {done}
        </p>
      </form>
    </div>
  );
}
