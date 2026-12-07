"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui074-row { from { opacity: 0; transform: translateX(-4px) } }
@keyframes aui074-msg { from { opacity: 0; transform: translateY(-3px) } }
@media (prefers-reduced-motion: reduce) { .aui074 * { animation: none !important; transition-duration: 0s !important } }`;

export interface AccessPermission {
  id: string;
  label: string;
}

export interface AccessRole {
  id: string;
  name: string;
  /** One short line on the role card. */
  blurb?: string;
  /** Permission ids this role has. */
  can: string[];
}

export interface RoleAccessPreviewProps {
  permissions?: AccessPermission[];
  roles?: AccessRole[];
  defaultRole?: string;
  /** Prefills the email, e.g. when promoting a guest. */
  defaultEmail?: string;
  /** The role someone has today. When set, the list marks what they gain and lose. */
  fromRole?: string;
  title?: string;
  /** Called with the email and role id. Throw to show an error. */
  onInvite?: (email: string, role: string) => Promise<void> | void;
  className?: string;
}

const PERMS: AccessPermission[] = [
  { id: "view", label: "View projects and files" },
  { id: "comment", label: "Comment and react" },
  { id: "edit", label: "Create and edit projects" },
  { id: "publish", label: "Publish to the live site" },
  { id: "invite", label: "Invite and remove people" },
  { id: "billing", label: "Change plan and payment" },
];

const ROLES: AccessRole[] = [
  { id: "viewer", name: "Viewer", blurb: "Reads and comments", can: ["view", "comment"] },
  { id: "editor", name: "Editor", blurb: "Builds the work", can: ["view", "comment", "edit", "publish"] },
  { id: "admin", name: "Admin", blurb: "Runs the workspace", can: ["view", "comment", "edit", "publish", "invite", "billing"] },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * aui-074 · Invite someone and see exactly what the role allows before you send it. Each permission says
 * "Can" or "Can't", and against a current role the changes are marked as gained or lost.
 */
export function RoleAccessPreview({ permissions = PERMS, roles = ROLES, defaultRole, defaultEmail = "", fromRole, title = "Invite to workspace", onInvite, className }: RoleAccessPreviewProps) {
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const [role, setRole] = useState(defaultRole ?? roles[0]?.id ?? "");
  const [email, setEmail] = useState(defaultEmail);
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sentTo, setSentTo] = useState("");

  const picked = roles.find((r) => r.id === role);
  const from = fromRole ? roles.find((r) => r.id === fromRole) : undefined;
  const bad = touched && !EMAIL.test(email.trim());

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!EMAIL.test(email.trim())) {
      input.current?.focus();
      return;
    }
    setState("sending");
    try {
      await onInvite?.(email.trim(), role);
      setSentTo(email.trim());
      setEmail("");
      setTouched(false);
      setState("sent");
    } catch {
      setState("error");
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-labelledby={`${uid}-t`}
      className={cx(
        "aui074 w-full overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui074" precedence="asta">{CSS}</style>
      <div className="border-b border-line p-5 sm:p-6">
        <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em]">
          {title}
        </h3>
        <p className="mt-0.5 text-[13px] text-mute">Pick a role and check what it allows before you send.</p>
        <label htmlFor={`${uid}-e`} className="mt-4 block text-[12px] font-medium text-ink-2">
          Email address
        </label>
        <input
          ref={input}
          id={`${uid}-e`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state !== "sending") setState("idle");
          }}
          onBlur={() => email && setTouched(true)}
          aria-invalid={bad || undefined}
          aria-describedby={bad ? `${uid}-err` : undefined}
          placeholder="rani@astabyte.com"
          className={cx(
            "mt-1.5 h-10 w-full rounded-[9px] bg-paper px-3 text-[16px] text-ink outline-none transition-[box-shadow] duration-150 placeholder:text-mute sm:text-[14px]",
            "shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]",
            bad && "shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
          )}
        />
        {bad && (
          <p id={`${uid}-err`} className="mt-1.5 text-[12.5px] font-medium text-ink" style={{ animation: "aui074-msg .3s cubic-bezier(.16,1,.3,1) both" }}>
            ! Enter a full email address, like name@company.com.
          </p>
        )}
      </div>

      <div className="grid gap-0 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <fieldset className="border-b border-line p-5 sm:border-b-0 sm:border-r sm:p-6">
          <legend className="sr-only">Role</legend>
          <p aria-hidden className="mb-2 text-[12px] font-medium text-ink-2">
            Role
          </p>
          <div className="grid gap-1 rounded-[12px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {roles.map((r) => {
              const on = r.id === role;
              return (
                <label
                  key={r.id}
                  className={cx(
                    "relative flex cursor-pointer items-start gap-3 rounded-[9px] p-3 transition-[background-color,box-shadow] duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                    on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper/60",
                  )}
                >
                  <input type="radio" name="role" value={r.id} checked={on} onChange={() => setRole(r.id)} className="peer sr-only" />
                  <span aria-hidden className={cx("mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full transition-[box-shadow] duration-150", on ? "shadow-[inset_0_0_0_5px_var(--color-brand)]" : "bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]")} />
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-medium tracking-[-0.005em]">
                      {r.name}
                      {r.id === fromRole && <span className="ml-1.5 rounded-[5px] bg-paper-2 px-1.5 py-px text-[11px] font-medium text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Current</span>}
                    </span>
                    {r.blurb && <span className="mt-0.5 block text-[12px] text-mute">{r.blurb}</span>}
                  </span>
                  <span className="ml-auto shrink-0 text-[11px] tabular-nums text-mute">
                    {r.can.length}/{permissions.length}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="p-5 sm:p-6">
          <p className="mb-2 text-[12px] font-medium text-ink-2" aria-live="polite">
            What {picked?.name ?? "this role"} can do
          </p>
          <ul key={role} className="grid gap-0.5">
            {permissions.map((p, i) => {
              const can = picked?.can.includes(p.id) ?? false;
              const had = from?.can.includes(p.id);
              const diff = from && from.id !== role ? (can && !had ? "gain" : !can && had ? "lose" : null) : null;
              return (
                <li
                  key={p.id}
                  className={cx("flex min-h-[34px] items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-[13px]", diff === "gain" && "bg-[color-mix(in_srgb,var(--color-brand)_7%,transparent)]")}
                  style={{ animation: `aui074-row .35s cubic-bezier(.16,1,.3,1) ${i * 30}ms both` }}
                >
                  <span aria-hidden className={cx("grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full", can ? "bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]" : "bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
                    <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d={can ? "m3.5 8.5 3 3 6-7" : "M4.5 8h7"} />
                    </svg>
                  </span>
                  <span className={cx("min-w-0 flex-1", can ? "text-ink" : "text-mute line-through decoration-[color-mix(in_srgb,var(--color-ink)_25%,transparent)]")}>{p.label}</span>
                  <span className="sr-only">{can ? "Can" : "Can't"}</span>
                  {diff && (
                    <span className={cx("shrink-0 rounded-[6px] px-1.5 py-0.5 text-[11px] font-medium", diff === "gain" ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
                      {diff === "gain" ? "+ Gains" : "− Loses"}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-[color-mix(in_srgb,var(--color-paper-2)_50%,var(--color-paper))] px-5 py-3.5 sm:px-6">
        <p className="min-h-[20px] min-w-0 text-pretty text-[12.5px] text-mute" aria-live="polite">
          {state === "sent" ? (
            <span className="text-ink-2">✓ Invite sent to {sentTo}</span>
          ) : state === "error" ? (
            <span className="font-medium text-ink">! Couldn&apos;t send the invite. Try again.</span>
          ) : (
            "They get an email with a link that works for 7 days."
          )}
        </p>
        <Button type="submit" variant="solid" size="sm" loading={state === "sending"}>
          Send invite as {picked?.name ?? "member"}
        </Button>
      </div>
    </form>
  );
}

export default RoleAccessPreview;
