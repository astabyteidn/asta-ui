"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";
import { StepDialog } from "@/components/kit/variants/dialog-aui-150";

const ROLES = [
  { id: "viewer", label: "Viewer", note: "Sees projects and comments." },
  { id: "editor", label: "Editor", note: "Edits projects and invites viewers." },
  { id: "admin", label: "Admin", note: "Everything, including billing." },
];
const MEMBERS = [
  { name: "Rani Putri", email: "rani@astabyte.com", role: "Admin" },
  { name: "Dimas Arya", email: "dimas@astabyte.com", role: "Editor" },
  { name: "Nadia Safitri", email: "nadia@astabyte.com", role: "Editor" },
  { name: "Bayu Pratama", email: "bayu@astabyte.com", role: "Viewer" },
];
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);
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
      <section className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Members</h3>
            <p className="text-pretty text-[13px] text-mute">{sent ? `${sent} invites sent. They show up once accepted.` : "18 people in Astabyte"}</p>
          </div>
          <Button size="sm" onClick={() => setOpen(true)} className="shrink-0">
            Invite people
          </Button>
        </header>

        <div className="mt-5 rounded-[10px] bg-paper-2 px-3.5 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <div className="flex items-baseline justify-between gap-3 text-[12px]">
            <span className="text-mute">Seats on Growth plan</span>
            <span className="whitespace-nowrap font-medium tabular-nums text-ink">
              {18 + sent} <span className="font-normal text-mute">/ 25</span>
            </span>
          </div>
          <span aria-hidden className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
            <span className="block h-full origin-left rounded-full bg-brand transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]" style={{ transform: `scaleX(${Math.min(1, (18 + sent) / 25)})` }} />
          </span>
        </div>

        <ul className="mt-3 flex flex-col">
          {MEMBERS.map((m) => (
            <li key={m.email} className="flex h-[52px] items-center gap-3 rounded-[10px] px-2 transition-[background-color] duration-150 hover:bg-paper-2/70">
              <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                {initials(m.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-medium tracking-[-0.01em] text-ink">{m.name}</span>
                <span className="block truncate text-[12px] text-mute">{m.email}</span>
              </span>
              <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{m.role}</span>
            </li>
          ))}
        </ul>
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
                  className={`${field} mt-1.5 resize-none py-2.5 ${emailError ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_13%,transparent)]"}`}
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
              <div role="radiogroup" aria-label="Role" className="space-y-1 rounded-[12px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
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
                      className={`flex w-full items-center gap-3 rounded-[9px] px-3.5 py-3 text-left outline-none transition-[box-shadow,background-color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 ${on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper/60"}`}
                    >
                      <span aria-hidden className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${on ? "bg-brand" : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_25%,transparent)]"}`}>
                        {on && <span className="h-1.5 w-1.5 rounded-full bg-paper" />}
                      </span>
                      <span>
                        <span className="block text-[14px] font-medium tracking-[-0.01em] text-ink">{r.label}</span>
                        <span className="block text-[12.5px] text-mute">{r.note}</span>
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
                <dl className="divide-y divide-line rounded-[10px] bg-paper-2 px-3.5 text-[13px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                  <div className="flex justify-between gap-3 py-2.5">
                    <dt className="text-mute">People</dt>
                    <dd className="min-w-0 truncate text-right text-ink">{emails.join(", ")}</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2.5">
                    <dt className="text-mute">Role</dt>
                    <dd className="text-ink">{ROLES.find((r) => r.id === role)?.label}</dd>
                  </div>
                </dl>
                <label htmlFor="sd-note" className="mt-4 block text-[13px] font-medium text-ink">
                  Note in the email <span className="font-normal text-mute">· optional</span>
                </label>
                <input id="sd-note" name="note" type="text" autoComplete="off" placeholder="Welcome aboard, see you at standup" value={note} onChange={(e) => setNote(e.target.value)} className={`${field} mt-1.5 h-10 shadow-[inset_0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_13%,transparent)]`} />
              </>
            ),
          },
        ]}
      />
    </div>
  );
}
