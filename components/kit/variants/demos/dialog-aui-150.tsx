"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";
import { StepDialog } from "@/components/kit/variants/dialog-aui-150";

const ROLES = [
  { id: "viewer", label: "Viewer", note: "Sees projects and comments." },
  { id: "editor", label: "Editor", note: "Edits projects and invites viewers." },
  { id: "admin", label: "Admin", note: "Everything, including billing." },
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const parse = (s: string) => s.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState("");
  const [emailError, setEmailError] = useState("");
  const [role, setRole] = useState("editor");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(0);
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const emails = parse(raw);

  const validEmails = () => {
    const bad = emails.filter((e) => !EMAIL.test(e));
    const msg = emails.length === 0 ? "Add at least one email address." : bad.length ? `Fix ${bad.join(", ")}. It doesn't look like an email address.` : "";
    setEmailError(msg);
    return !msg;
  };
  const onRoleKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + ROLES.length) % ROLES.length;
    setRole(ROLES[n].id);
    radios.current[n]?.focus();
  };

  const field = "w-full rounded-[8px] bg-paper px-3 text-[16px] text-ink outline-none sm:text-[14px] focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <section className="w-full max-w-[480px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-6">
        <p className="text-[12.5px] text-mute">Astabyte · Members</p>
        <h3 className="mt-1 text-[16px] font-medium tracking-[-0.015em] text-ink">18 people in this workspace</h3>
        <p className="mt-1 text-[13.5px] text-ink-2">{sent ? `${sent} invites sent. They show up here once accepted.` : "Bring the rest of your team in."}</p>
        <Button className="mt-4" onClick={() => setOpen(true)}>
          Invite people
        </Button>
      </section>

      <StepDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) {
            setRaw("");
            setEmailError("");
            setNote("");
          }
        }}
        finishLabel={`Send ${emails.length} ${emails.length === 1 ? "invite" : "invites"}`}
        onFinish={async () => {
          await new Promise((r) => setTimeout(r, 1000));
          setSent(emails.length);
        }}
        done={{ title: "Invites sent", description: `${emails.length} ${emails.length === 1 ? "person gets" : "people get"} an email with a link that works for 7 days.`, action: "Back to members" }}
        steps={[
          {
            label: "People",
            title: "Who should join?",
            description: "Paste emails separated by commas or new lines.",
            validate: validEmails,
            content: (
              <>
                <label htmlFor="sd-emails" className="text-[13px] font-medium text-ink">
                  Email addresses
                </label>
                <textarea
                  id="sd-emails"
                  name="emails"
                  rows={3}
                  autoComplete="off"
                  inputMode="email"
                  placeholder="rani@astabyte.com, dimas@astabyte.com"
                  value={raw}
                  aria-invalid={!!emailError || undefined}
                  aria-describedby="sd-emails-e"
                  onChange={(e) => setRaw(e.target.value)}
                  onBlur={() => raw && validEmails()}
                  className={`${field} mt-1.5 resize-none py-2.5 ${emailError ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]"}`}
                />
                <p id="sd-emails-e" className="mt-1.5 min-h-[18px] text-[12.5px]">
                  {emailError ? <span className="text-ink">{emailError}</span> : <span className="text-mute">{emails.length ? `${emails.length} found` : ""}</span>}
                </p>
              </>
            ),
          },
          {
            label: "Role",
            title: "What can they do?",
            description: "Everyone in this batch gets the same role. You can change it later.",
            content: (
              <div role="radiogroup" aria-label="Role" className="space-y-2">
                {ROLES.map((r, i) => {
                  const on = r.id === role;
                  return (
                    <button
                      key={r.id}
                      ref={(el) => {
                        radios.current[i] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      tabIndex={on ? 0 : -1}
                      onClick={() => setRole(r.id)}
                      onKeyDown={(e) => onRoleKey(e, i)}
                      className={`flex w-full items-center gap-3 rounded-[10px] px-3.5 py-3 text-left outline-none transition-[box-shadow,background-color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 ${on ? "shadow-[inset_0_0_0_1.5px_var(--color-brand)]" : "bg-paper-2"}`}
                    >
                      <span aria-hidden className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${on ? "bg-brand" : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_25%,transparent)]"}`}>
                        {on && <span className="h-1.5 w-1.5 rounded-full bg-paper" />}
                      </span>
                      <span>
                        <span className="block text-[14px] font-medium text-ink">{r.label}</span>
                        <span className="block text-[12.5px] text-ink-2">{r.note}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ),
          },
          {
            label: "Review",
            title: "Check and send",
            content: (
              <>
                <dl className="divide-y divide-line rounded-[10px] bg-paper-2 px-3.5 text-[13px]">
                  <div className="flex justify-between gap-3 py-2.5">
                    <dt className="text-ink-2">People</dt>
                    <dd className="min-w-0 truncate text-right text-ink">{emails.join(", ")}</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2.5">
                    <dt className="text-ink-2">Role</dt>
                    <dd className="text-ink">{ROLES.find((r) => r.id === role)?.label}</dd>
                  </div>
                </dl>
                <label htmlFor="sd-note" className="mt-4 block text-[13px] font-medium text-ink">
                  Note in the email <span className="font-normal text-mute">(optional)</span>
                </label>
                <input id="sd-note" name="note" type="text" autoComplete="off" placeholder="Welcome aboard, see you at standup" value={note} onChange={(e) => setNote(e.target.value)} className={`${field} mt-1.5 h-10 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]`} />
              </>
            ),
          },
        ]}
      />
    </div>
  );
}
