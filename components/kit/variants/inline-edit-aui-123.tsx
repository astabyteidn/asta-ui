"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type InlineFieldType = "text" | "email" | "number" | "select";

export interface InlineField {
  id: string;
  label: string;
  type?: InlineFieldType;
  value: string;
  /** Choices for `select`. */
  options?: string[];
  /** Shown before a number, e.g. "Rp". */
  prefix?: string;
  required?: boolean;
  /** Browser autofill hint, e.g. "organization". */
  autoComplete?: string;
  /** Read-only rows show the value with a lock. */
  readOnly?: boolean;
  /** Return an error message, or nothing when the value is fine. */
  validate?: (value: string) => string | undefined;
}

export interface InlineFieldListProps {
  fields?: InlineField[];
  /** Persist one field. Reject with an Error to keep the editor open and show its message. */
  onSave?: (id: string, value: string) => Promise<void> | void;
  title?: string;
  className?: string;
}

const CSS = `
@keyframes aui123-in { from { opacity: 0; transform: translateY(-3px) } to { opacity: 1; transform: none } }
@keyframes aui123-flash { 0% { opacity: 0; transform: translateX(-4px) } 15%, 75% { opacity: 1; transform: none } 100% { opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .aui123 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELDS: InlineField[] = [
  { id: "company", label: "Company", value: "Kopi Senja", required: true, autoComplete: "organization" },
  { id: "email", label: "Billing email", type: "email", value: "finance@kopisenja.id", required: true, autoComplete: "email" },
  { id: "plan", label: "Plan", type: "select", value: "Growth", options: ["Starter", "Growth", "Scale"] },
  { id: "budget", label: "Monthly budget", type: "number", value: "2500000", prefix: "Rp" },
  { id: "id", label: "Customer ID", value: "cus_8KQ2ZL", readOnly: true },
];

const nf = new Intl.NumberFormat("id-ID");
const show = (f: InlineField) => (f.type === "number" && f.value ? `${f.prefix ? `${f.prefix} ` : ""}${nf.format(Number(f.value))}` : f.value);

function check(f: InlineField, v: string) {
  const t = v.trim();
  if (f.required && !t) return `${f.label} can't be empty.`;
  if (f.type === "email" && t && !EMAIL.test(t)) return "Enter an email like name@company.com.";
  if (f.type === "number" && t && !/^\d+$/.test(t)) return "Use whole numbers only, no dots or commas.";
  return f.validate?.(t);
}

/**
 * aui-123 · A record's details as rows you edit in place, one at a time. Each row opens the right control (text,
 * email, number with a prefix, or a select) with Save and Cancel, checks the value on save and keeps the editor
 * open with the server's message if saving fails.
 */
export function InlineFieldList({ fields = FIELDS, onSave, title = "Customer details", className }: InlineFieldListProps) {
  const uid = useId();
  const [rows, setRows] = useState(fields);
  const [source, setSource] = useState(fields);
  if (source !== fields) {
    setSource(fields);
    setRows(fields);
  }
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<{ id: string; n: number } | null>(null);
  const control = useRef<HTMLInputElement & HTMLSelectElement>(null);
  const trigger = useRef<Record<string, HTMLButtonElement | null>>({});
  const back = useRef<string | null>(null);

  // Focus the control when a row opens, and the row's button when it closes.
  useEffect(() => {
    if (editing) {
      control.current?.focus();
      if (control.current instanceof HTMLInputElement) control.current.select();
    } else if (back.current) {
      trigger.current[back.current]?.focus();
      back.current = null;
    }
  }, [editing]);

  const open = (f: InlineField) => {
    if (f.readOnly || saving) return;
    setEditing(f.id);
    setDraft(f.value);
    setError(null);
  };
  const cancel = () => {
    if (saving) return;
    back.current = editing;
    setEditing(null);
    setError(null);
  };

  const submit = async (e: FormEvent, f: InlineField) => {
    e.preventDefault();
    const next = draft.trim();
    const msg = check(f, next);
    if (msg) {
      setError(msg);
      control.current?.focus();
      return;
    }
    if (next === f.value) return cancel();
    setSaving(true);
    try {
      await onSave?.(f.id, next);
      setRows((r) => r.map((x) => (x.id === f.id ? { ...x, value: next } : x)));
      setSaved((s) => ({ id: f.id, n: (s?.n ?? 0) + 1 }));
      back.current = f.id;
      setEditing(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Couldn't save. Try again.");
      // The field is disabled while saving. Focus it once the re-render has enabled it again.
      setTimeout(() => control.current?.focus(), 0);
    } finally {
      setSaving(false);
    }
  };

  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    }
  };

  const fieldCls = (bad: boolean) =>
    cx(
      "h-10 w-full min-w-0 rounded-[9px] bg-paper text-[16px] tracking-[-0.005em] text-ink outline-none transition-[box-shadow] duration-150 sm:text-[14px]",
      bad
        ? "shadow-[inset_0_0_0_1.5px_var(--color-ink),0_0_0_3px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]"
        : "shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] focus:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]",
    );

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui123 w-full rounded-[14px] bg-paper pb-2 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-inline-edit-aui-123" precedence="asta">
        {CSS}
      </style>
      <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <h2 id={`${uid}-h`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-[13px] text-mute">Click a value to change it.</p>
        </div>
      </div>
      <dl className="mx-5 divide-y divide-line sm:mx-6">
        {rows.map((f) => {
          const on = editing === f.id;
          const err = on && error;
          const ctl = `${uid}-${f.id}`;
          return (
            <div key={f.id} className="grid min-h-[52px] grid-cols-[minmax(0,1fr)] gap-1 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center sm:gap-4">
              <dt className="text-[12.5px] text-mute">{on ? <label htmlFor={ctl}>{f.label}</label> : f.label}</dt>
              <dd className="min-w-0">
                {on ? (
                  <form onSubmit={(e) => submit(e, f)} onKeyDown={keys} noValidate style={{ animation: `aui123-in .25s ${EASE} both` }}>
                    <div className="flex items-center gap-1.5">
                      {f.type === "select" ? (
                        <select ref={control} id={ctl} name={f.id} value={draft} onChange={(e) => setDraft(e.target.value)} disabled={saving} className={cx(fieldCls(false), "px-2.5")}>
                          {f.options?.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                      ) : (
                        <div className="relative min-w-0 flex-1">
                          {f.prefix && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[14px] text-mute">{f.prefix}</span>}
                          <input
                            ref={control}
                            id={ctl}
                            name={f.id}
                            type={f.type === "email" ? "email" : "text"}
                            inputMode={f.type === "number" ? "numeric" : f.type === "email" ? "email" : undefined}
                            autoComplete={f.autoComplete ?? "off"}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            disabled={saving}
                            aria-invalid={!!err || undefined}
                            aria-describedby={err ? `${ctl}-e` : undefined}
                            className={cx(fieldCls(!!err), f.prefix ? "pl-10 pr-3" : "px-3", f.type === "number" && "tabular-nums")}
                          />
                        </div>
                      )}
                      <Button type="submit" iconOnly loading={saving} aria-label={`Save ${f.label}`}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="m4 12 5.5 5.5L20 7" />
                        </svg>
                      </Button>
                      <Button variant="ghost" iconOnly onClick={cancel} disabled={saving} aria-label={`Cancel editing ${f.label}`}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                          <path d="m5 5 14 14" />
                          <path d="M19 5 5 19" />
                        </svg>
                      </Button>
                    </div>
                    {err ? (
                      <p id={`${ctl}-e`} role="alert" className="mt-2 flex items-start gap-1.5 text-pretty text-[12.5px] font-medium text-ink">
                        <svg viewBox="0 0 24 24" className="mt-px h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                          <circle cx="12" cy="12" r="9" />
                          <path d="M12 7.5v5" />
                          <path d="M12 16.25h.01" />
                        </svg>
                        {error}
                      </p>
                    ) : (
                      <p className="mt-2 flex items-center gap-1 text-[12px] text-mute">
                        <kbd className="rounded-[4px] bg-paper-2 px-1 font-sans text-[11px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">Enter</kbd> to save,
                        <kbd className="rounded-[4px] bg-paper-2 px-1 font-sans text-[11px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">Esc</kbd> to cancel.
                      </p>
                    )}
                  </form>
                ) : (
                  <div className="flex items-center gap-2">
                    {f.readOnly ? (
                      <span className="flex min-h-10 min-w-0 items-center gap-2 text-[14px] text-ink-2">
                        <span className="truncate rounded-[6px] bg-paper-2 px-1.5 py-0.5 font-mono text-[12px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{f.value}</span>
                        <svg strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" aria-label="Read-only">
                          <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" />
                          <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                          <path d="M12 14.75v2" />
                        </svg>
                      </span>
                    ) : (
                      <button
                        ref={(el) => {
                          trigger.current[f.id] = el;
                        }}
                        type="button"
                        onClick={() => open(f)}
                        disabled={saving}
                        aria-label={`${f.label}: ${show(f) || "empty"}. Edit`}
                        className="group -mx-2.5 flex min-h-10 min-w-0 flex-1 items-center justify-between gap-3 rounded-[8px] px-2.5 text-left text-[14px] tracking-[-0.005em] text-ink outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50"
                      >
                        <span className={cx("truncate", f.type === "number" && "whitespace-nowrap tabular-nums", !f.value && "text-mute")}>{show(f) || "Add a value"}</span>
                        <span className="flex shrink-0 items-center gap-2">
                          {saved?.id === f.id && (
                            <span key={saved.n} className="inline-flex items-center gap-1 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand" style={{ animation: `aui123-flash 2.4s ${EASE} both` }}>
                              <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                <path d="m4 12 5.5 5.5L20 7" />
                              </svg>
                              Saved
                            </span>
                          )}
                          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-mute opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:opacity-100" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M10.5 3 13 5.5 6 12.5H3.5V10Z" />
                          </svg>
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="sr-only" aria-live="polite">
        {saved ? `${rows.find((r) => r.id === saved.id)?.label} saved.` : ""}
      </p>
    </section>
  );
}

export default InlineFieldList;
