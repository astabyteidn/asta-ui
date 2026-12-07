"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";
import { ErrorSummaryAlert, type SummaryError } from "@/components/kit/variants/alert-aui-107";

type Values = { name: string; email: string; role: string; seats: string };
const EMPTY: Values = { name: "", email: "", role: "", seats: "" };

function check(v: Values): SummaryError[] {
  const out: SummaryError[] = [];
  if (!v.name.trim()) out.push({ field: "inv-name", message: "Enter their full name" });
  if (!v.email.trim()) out.push({ field: "inv-email", message: "Enter a work email" });
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) out.push({ field: "inv-email", message: "Enter an email like rani@astabyte.com" });
  if (!v.role) out.push({ field: "inv-role", message: "Choose a role for this person" });
  const n = Number(v.seats);
  if (!v.seats || !Number.isInteger(n) || n < 1 || n > 5) out.push({ field: "inv-seats", message: "Give them between 1 and 5 project seats" });
  return out;
}

const FIELD =
  "h-11 w-full rounded-[9px] bg-paper px-3 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),inset_0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] transition-[box-shadow] duration-150 placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_22%,transparent)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)] sm:h-10 sm:text-[14px]";

export default function Demo() {
  const [v, setV] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [tries, setTries] = useState(0);
  const [errors, setErrors] = useState<SummaryError[]>([]);
  const [sent, setSent] = useState(false);

  const live = check(v);
  const errFor = (field: string) => (touched[field] || tries > 0 ? live.find((e) => e.field === field)?.message : undefined);
  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setV((p) => ({ ...p, [k]: e.target.value }));
    setSent(false);
  };
  // The summary only updates on submit, but it drops fixed rows as people correct them.
  const shown = errors.filter((e) => live.some((l) => l.field === e.field));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = check(v);
    setErrors(next);
    setTries((t) => t + 1);
    if (!next.length) {
      setSent(true);
      setV(EMPTY);
      setTouched({});
      setTries(0);
    }
  };

  const field = (id: string, label: string, hint?: string) => {
    const msg = errFor(id);
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-[12.5px] font-medium text-ink">
          {label}
        </label>
        {hint && <p className="-mt-1 text-[12px] text-mute">{hint}</p>}
        {msg && (
          <p id={`${id}-err`} className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
            <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5" />
              <path d="M12 16.25h.01" />
            </svg>
            {msg}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form
        noValidate
        onSubmit={submit}
        className="flex w-full max-w-[460px] flex-col gap-5 rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6"
      >
        <div>
          <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Invite a teammate</p>
          <p className="mt-0.5 text-[13px] text-mute">They get an email to join Astabyte Studio.</p>
        </div>

        <ErrorSummaryAlert errors={shown} focusKey={tries} />

        {sent && (
          <p role="status" className="flex items-center gap-2 rounded-[10px] bg-paper-2 px-3.5 py-3 text-[13px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 16 16" className="h-4 w-4 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
            Invite sent. You can send another.
          </p>
        )}

        <div className="flex flex-col gap-1.5">
          {field("inv-name", "Full name")}
          <input id="inv-name" name="name" autoComplete="name" placeholder="Rani Putri" value={v.name} onChange={set("name")} onBlur={() => setTouched((t) => ({ ...t, "inv-name": true }))} aria-invalid={!!errFor("inv-name")} aria-describedby={errFor("inv-name") ? "inv-name-err" : undefined} className={FIELD} />
        </div>
        <div className="flex flex-col gap-1.5">
          {field("inv-email", "Work email")}
          <input id="inv-email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="rani@astabyte.com" value={v.email} onChange={set("email")} onBlur={() => setTouched((t) => ({ ...t, "inv-email": true }))} aria-invalid={!!errFor("inv-email")} aria-describedby={errFor("inv-email") ? "inv-email-err" : undefined} className={FIELD} />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-1.5">
            {field("inv-role", "Role")}
            <select id="inv-role" name="role" value={v.role} onChange={set("role")} onBlur={() => setTouched((t) => ({ ...t, "inv-role": true }))} aria-invalid={!!errFor("inv-role")} aria-describedby={errFor("inv-role") ? "inv-role-err" : undefined} className={FIELD}>
              <option value="">Choose a role</option>
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            {field("inv-seats", "Project seats")}
            <input id="inv-seats" name="seats" type="text" inputMode="numeric" autoComplete="off" placeholder="2" value={v.seats} onChange={set("seats")} onBlur={() => setTouched((t) => ({ ...t, "inv-seats": true }))} aria-invalid={!!errFor("inv-seats")} aria-describedby={errFor("inv-seats") ? "inv-seats-err" : undefined} className={FIELD} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-[12px] text-mute">Submit empty to see the summary.</p>
          <Button type="submit" variant="solid">
            Send invite
          </Button>
        </div>
      </form>
    </div>
  );
}
