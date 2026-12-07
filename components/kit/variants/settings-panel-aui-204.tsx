"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { buttonClass } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface DangerMember {
  id: string;
  name: string;
  email: string;
}

export interface DangerZoneSettingsProps {
  /** The workspace name. Typing it confirms a delete. */
  workspace?: string;
  /** Admins who can become the owner. */
  members?: DangerMember[];
  /** Hand the workspace to another admin. Reject with an Error to show its message. */
  onTransfer?: (memberId: string) => Promise<void> | void;
  /** Archive or restore. */
  onArchive?: (archived: boolean) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
  /** Start archived. */
  defaultArchived?: boolean;
  className?: string;
}

type Row = "transfer" | "archive" | "delete";

const CSS = `
@keyframes aui204-in { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui204 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";
// The kit Button's look on native buttons, so refs work for focus return.
const OUTLINE = buttonClass({ variant: "outline", size: "sm" });
const SOLID = buttonClass({ variant: "solid", size: "sm" });
const FIELD =
  "h-10 w-full min-w-0 rounded-[8px] bg-paper px-3 text-[16px] text-ink outline-none transition-[box-shadow] duration-150 placeholder:text-mute sm:text-[14px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_20%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]";

const MEMBERS: DangerMember[] = [
  { id: "u1", name: "Dimas Arya", email: "dimas@astabyte.com" },
  { id: "u2", name: "Nadia Rahma", email: "nadia@astabyte.com" },
];

const Spin = () => (
  <svg viewBox="0 0 16 16" className="absolute h-4 w-4 animate-spin motion-reduce:animate-none" fill="none" aria-hidden>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
    <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * aui-204 · The risky end of workspace settings. Transfer, archive and delete each open an inline confirm in
 * their own row: pick the new owner, say what archiving keeps, or type the workspace name before delete is allowed.
 * Black and white only, with an icon and plain words for what can't be undone.
 */
export function DangerZoneSettings({ workspace = "astabyte-studio", members = MEMBERS, onTransfer, onArchive, onDelete, defaultArchived = false, className }: DangerZoneSettingsProps) {
  const uid = useId();
  const [open, setOpen] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ row: Row; text: string } | null>(null);
  const [archived, setArchived] = useState(defaultArchived);
  const [owner, setOwner] = useState("");
  const [typed, setTyped] = useState("");
  const [deleted, setDeleted] = useState(false);
  const first = useRef<HTMLElement | null>(null);
  const triggers = useRef<Partial<Record<Row, HTMLButtonElement | null>>>({});

  // Focus the first control when a confirm opens.
  useEffect(() => {
    if (open) first.current?.focus();
  }, [open]);

  const start = (r: Row) => {
    setOpen(open === r ? null : r);
    setError(null);
    setDone(null);
    setTyped("");
    setOwner("");
  };
  const cancel = () => {
    const r = open;
    setOpen(null);
    setError(null);
    if (r) triggers.current[r]?.focus();
  };

  const run = async (e: FormEvent, r: Row) => {
    e.preventDefault();
    if (r === "transfer" && !owner) {
      setError("Pick who becomes the owner.");
      first.current?.focus();
      return;
    }
    if (r === "delete" && typed !== workspace) {
      setError(`Type ${workspace} exactly to confirm.`);
      first.current?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (r === "transfer") {
        await onTransfer?.(owner);
        setDone({ row: r, text: `${members.find((m) => m.id === owner)?.name} is now the owner. You stay on as an admin.` });
      } else if (r === "archive") {
        await onArchive?.(!archived);
        setDone({ row: r, text: archived ? "Workspace restored. Sites are back online." : "Workspace archived. Sites are offline, data is kept." });
        setArchived(!archived);
      } else {
        await onDelete?.();
        setDeleted(true);
      }
      setOpen(null);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "That didn't go through. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const card =
    "w-full rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

  if (deleted) {
    return (
      <section className={cx("aui204 px-5 py-12 text-center sm:px-6", card, className)} role="status">
        <span aria-hidden className="mx-auto mb-4 grid h-10 w-10 place-items-center rounded-[10px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 12 5.5 5.5L20 7" />
          </svg>
        </span>
        <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">{workspace} was deleted</p>
        <p className="mx-auto mt-1 max-w-[360px] text-pretty text-[13px] text-mute">We sent a receipt to the owner&apos;s email. Backups are removed within 30 days.</p>
      </section>
    );
  }

  const rows: { id: Row; title: string; text: string; action: string; permanent?: boolean }[] = [
    { id: "transfer", title: "Transfer ownership", text: "Make another admin the owner. Billing moves to them.", action: "Transfer" },
    archived
      ? { id: "archive", title: "Restore workspace", text: "Bring the sites back online with everything as it was.", action: "Restore" }
      : { id: "archive", title: "Archive workspace", text: "Take every site offline and stop billing. You can restore it later.", action: "Archive" },
    { id: "delete", title: "Delete workspace", text: "Remove all sites, files and members for good.", action: "Delete", permanent: true },
  ];

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui204", card, className)}>
      <style href="asta-settings-panel-aui-204" precedence="asta">
        {CSS}
      </style>
      <header className="flex items-center gap-3 px-5 pb-2 pt-5 sm:px-6 sm:pt-6">
        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7.1 2.6 1.9 11.8A1 1 0 0 0 2.8 13.3h10.4a1 1 0 0 0 .9-1.5L8.9 2.6a1 1 0 0 0-1.8 0ZM8 6.5v3M8 11.5h.01" />
          </svg>
        </span>
        <div>
          <h2 id={`${uid}-h`} className="text-[15px] font-medium tracking-[-0.015em] text-ink">
            Danger zone
          </h2>
          <p className="text-[13px] text-mute">
            Owner-only actions for <span className="font-mono text-[12px] text-ink-2">{workspace}</span>
          </p>
        </div>
      </header>

      <ul className="px-2 pb-2 sm:px-3 sm:pb-3">
        {rows.map((r) => {
          const on = open === r.id;
          return (
            <li key={r.id} className={cx("rounded-[10px] px-3 py-4 transition-[background-color] duration-150 [&+&]:mt-px", on ? "bg-paper-2/60" : "hover:bg-paper-2/50")}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  <h3 className="flex flex-wrap items-center gap-2 text-[14px] font-medium tracking-[-0.01em] text-ink">
                    {r.title}
                    {r.permanent && (
                      <span className="inline-flex items-center gap-1 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]">
                        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
                          <circle cx="12" cy="12" r="9" />
                          <path d="M12 7.5v5" />
                          <path d="M12 16.25h.01" />
                        </svg>
                        Can&apos;t be undone
                      </span>
                    )}
                    {r.id === "archive" && archived && <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Archived</span>}
                  </h3>
                  <p className="mt-1 text-pretty text-[13px] leading-snug text-mute">{r.text}</p>
                </div>
                <button
                  ref={(el) => {
                    triggers.current[r.id] = el;
                  }}
                  type="button"
                  aria-expanded={on}
                  aria-controls={`${uid}-${r.id}`}
                  onClick={() => start(r.id)}
                  disabled={busy}
                  className={cx(on ? buttonClass({ variant: "ghost", size: "sm" }) : r.permanent ? SOLID : OUTLINE, "self-start sm:self-auto")}
                >
                  {on ? "Cancel" : `${r.action}…`}
                </button>
              </div>

              {done?.row === r.id && !on && (
                <p role="status" className="mt-3 flex items-center gap-1.5 text-[12.5px] text-ink" style={{ animation: `aui204-in .3s ${EASE} both` }}>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m4 12 5.5 5.5L20 7" />
                  </svg>
                  {done.text}
                </p>
              )}

              {on && (
                <form id={`${uid}-${r.id}`} onSubmit={(e) => run(e, r.id)} onKeyDown={(e) => e.key === "Escape" && !busy && cancel()} noValidate className="mt-4 rounded-[10px] bg-paper p-4 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)]" style={{ animation: `aui204-in .3s ${EASE} both` }}>
                  {r.id === "transfer" && (
                    <>
                      <label htmlFor={`${uid}-owner`} className="text-[13px] font-medium text-ink">
                        New owner
                      </label>
                      <select
                        ref={(el) => {
                          first.current = el;
                        }}
                        id={`${uid}-owner`}
                        name="owner"
                        value={owner}
                        onChange={(e) => (setOwner(e.target.value), setError(null))}
                        aria-invalid={!!error || undefined}
                        aria-describedby={error ? `${uid}-err` : undefined}
                        className={cx(FIELD, "mt-1.5")}
                      >
                        <option value="">Pick an admin</option>
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} · {m.email}
                          </option>
                        ))}
                      </select>
                    </>
                  )}
                  {r.id === "archive" && (
                    <ul className="flex flex-col gap-1.5 text-[13px] text-ink-2">
                      {(archived ? ["Sites go back online within a minute", "Billing restarts today, prorated"] : ["Sites go offline, visitors see a notice", "Files, pages and members are kept", "Billing stops at the end of this period"]).map((t) => (
                        <li key={t} className="flex gap-2">
                          <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ink-2" />
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                  {r.id === "delete" && (
                    <>
                      <label htmlFor={`${uid}-confirm`} className="text-[13px] text-ink">
                        Type <span className="rounded-[4px] bg-paper-2 px-1 py-0.5 font-mono text-[12.5px] font-medium shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{workspace}</span> to confirm
                      </label>
                      <input
                        ref={(el) => {
                          first.current = el;
                        }}
                        id={`${uid}-confirm`}
                        name="confirm"
                        autoComplete="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        value={typed}
                        onChange={(e) => (setTyped(e.target.value), setError(null))}
                        aria-invalid={!!error || undefined}
                        aria-describedby={error ? `${uid}-err` : undefined}
                        placeholder={workspace}
                        className={cx(FIELD, "mt-1.5 font-mono")}
                      />
                    </>
                  )}

                  {error && (
                    <p id={`${uid}-err`} role="alert" className="mt-2 flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7.5v5" />
                        <path d="M12 16.25h.01" />
                      </svg>
                      {error}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <button type="button" onClick={cancel} disabled={busy} className={buttonClass({ variant: "ghost", size: "sm" })}>
                      Keep it
                    </button>
                    <button
                      ref={(el) => {
                        if (r.id === "archive") first.current = el;
                      }}
                      type="submit"
                      disabled={busy || (r.id === "delete" && typed !== workspace)}
                      className={SOLID}
                    >
                      <span className={busy ? "opacity-0" : ""}>
                        {r.id === "transfer" ? "Transfer ownership" : r.id === "archive" ? (archived ? "Restore workspace" : "Archive workspace") : "Delete forever"}
                      </span>
                      {busy && <Spin />}
                    </button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default DangerZoneSettings;
