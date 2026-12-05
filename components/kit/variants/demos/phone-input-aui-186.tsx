"use client";

import { useState, type FormEvent } from "react";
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
        className="w-full max-w-[520px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)] sm:p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-paper-2 text-[13px] font-medium text-ink-2">
            RP
          </span>
          <div>
            <h3 className="text-[15px] font-medium tracking-[-0.01em] text-ink">Rani Putri</h3>
            <p className="text-[12.5px] text-mute">Rani Putri Design · Client since 2024</p>
          </div>
        </div>
        <PhoneListInput defaultValue={START} onChange={(v) => setPhones(v)} />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="min-h-[18px] flex-1 text-[12.5px] text-mute" aria-live="polite">
            {note}
          </p>
          <button type="submit" className="h-9 rounded-[8px] bg-ink px-3.5 text-[13px] font-medium text-paper outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand/50">
            Save contact
          </button>
        </div>
      </form>
    </div>
  );
}
