"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";
import { PhoneListInput, type PhoneEntry } from "@/components/kit/variants/phone-input-aui-186";

const START: PhoneEntry[] = [
  { id: "a", kind: "mobile", country: "ID", digits: "81234567890", primary: true },
  { id: "b", kind: "office", country: "SG", digits: "6123" },
];

export default function Demo() {
  const [phones, setPhones] = useState<(PhoneEntry & { e164: string })[]>(() => START.map((p) => ({ ...p, e164: p.country === "ID" ? `+62${p.digits}` : "" })));
  const [note, setNote] = useState("");

  const save = (e: FormEvent) => {
    e.preventDefault();
    const missing = phones.filter((p) => !p.e164).length;
    if (missing) {
      setNote(`${missing} ${missing === 1 ? "number is" : "numbers are"} incomplete. Finish or remove ${missing === 1 ? "it" : "them"} to save.`);
      const first = phones.find((p) => !p.e164);
      if (first) (document.querySelector(`[data-row="${first.id}"]`) as HTMLInputElement | null)?.focus();
      return;
    }
    const primary = phones.find((p) => p.primary);
    setNote(`Saved ${phones.length} ${phones.length === 1 ? "number" : "numbers"}. Primary: ${primary?.e164}.`);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form
        noValidate
        onSubmit={save}
        className="w-full max-w-[540px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            RP
          </span>
          <div>
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Rani Putri</h3>
            <p className="text-[13px] text-mute">Rani Putri Design · Client since 2024</p>
          </div>
        </div>
        <PhoneListInput defaultValue={START} onChange={(v) => setPhones(v)} />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="min-h-[18px] flex-[1_1_220px] text-pretty text-[12px] text-mute" aria-live="polite">
            {note}
          </p>
          <Button type="submit" variant="solid" size="sm">
            Save contact
          </Button>
        </div>
      </form>
    </div>
  );
}
