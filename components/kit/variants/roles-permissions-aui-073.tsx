"use client";

import { useId, useMemo, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui073-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes aui073-bar { from { opacity: 0; transform: translateY(10px) scale(.98) } }
@media (prefers-reduced-motion: reduce) { .aui073 * { animation: none !important; transition-duration: 0s !important } }`;

export interface MemberRole {
  id: string;
  name: string;
  /** One line under the role in the picker, e.g. "Can edit, can't invite". */
  description?: string;
}

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  /** A role id from `roles`. */
  role: string;
  /** Marks the signed-in person. They can't remove themselves. */
  you?: boolean;
  /** Invited but not joined yet. */
  pending?: boolean;
}

export interface MemberRoleChanges {
  /** Member id to new role id. */
  roles: Record<string, string>;
  /** Member ids to remove. */
  removed: string[];
}

export interface MemberRoleListProps {
  members?: WorkspaceMember[];
  roles?: MemberRole[];
  /** The role that must always have at least one member. Default "owner". */
  ownerRole?: string;
  title?: string;
  /** Called with the pending changes. Throw to show an error and keep them. */
  onSave?: (changes: MemberRoleChanges) => Promise<void> | void;
  className?: string;
}

const ROLES: MemberRole[] = [
  { id: "owner", name: "Owner", description: "Everything, including billing" },
  { id: "admin", name: "Admin", description: "Manage people and settings" },
  { id: "editor", name: "Editor", description: "Create and edit projects" },
  { id: "viewer", name: "Viewer", description: "View and comment only" },
];

const MEMBERS: WorkspaceMember[] = [
  { id: "m1", name: "Nadia Rahma", email: "nadia@astabyte.com", role: "owner", you: true },
  { id: "m2", name: "Dimas Arya", email: "dimas@astabyte.com", role: "admin" },
  { id: "m3", name: "Rani Putri", email: "rani@astabyte.com", role: "editor" },
  { id: "m4", name: "Bayu Pratama", email: "bayu@astabyte.com", role: "viewer", pending: true },
];

const initials = (n: string) =>
  n
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/**
 * aui-073 · People and their roles, changed one row at a time. Changes stay as a draft with an undo per row,
 * the last owner can't be demoted, and one save bar sends everything at once.
 */
export function MemberRoleList({ members = MEMBERS, roles = ROLES, ownerRole = "owner", title = "Members", onSave, className }: MemberRoleListProps) {
  const uid = useId();
  const [base, setBase] = useState(members);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [removed, setRemoved] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [blocked, setBlocked] = useState<string | null>(null);

  const roleOf = (m: WorkspaceMember) => draft[m.id] ?? m.role;
  const roleName = (id: string) => roles.find((r) => r.id === id)?.name ?? id;
  const dirty = Object.keys(draft).length + removed.length;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? base.filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(q)) : base;
  }, [base, query]);

  const owners = (next: Record<string, string>, gone: string[]) => base.filter((m) => !gone.includes(m.id) && (next[m.id] ?? m.role) === ownerRole).length;

  const change = (m: WorkspaceMember, role: string) => {
    const next = { ...draft };
    if (role === m.role) delete next[m.id];
    else next[m.id] = role;
    if (owners(next, removed) === 0) {
      setBlocked(m.id);
      return;
    }
    setBlocked(null);
    setDraft(next);
    setState("idle");
  };

  const remove = (m: WorkspaceMember) => {
    const gone = [...removed, m.id];
    if (owners(draft, gone) === 0) {
      setBlocked(m.id);
      return;
    }
    setBlocked(null);
    setRemoved(gone);
    setState("idle");
  };

  const undo = (m: WorkspaceMember) => {
    setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => k !== m.id)));
    setRemoved((r) => r.filter((x) => x !== m.id));
    setBlocked(null);
  };

  const discard = () => {
    setDraft({});
    setRemoved([]);
    setBlocked(null);
    setState("idle");
  };

  const save = async () => {
    setState("saving");
    try {
      await onSave?.({ roles: draft, removed });
      setBase((b) => b.filter((m) => !removed.includes(m.id)).map((m) => ({ ...m, role: draft[m.id] ?? m.role })));
      setDraft({});
      setRemoved([]);
      setState("saved");
    } catch {
      setState("error");
    }
  };

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "aui073 relative w-full overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui073" precedence="asta">{CSS}</style>
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
        <div className="min-w-0">
          <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em]">
            {title}
          </h3>
          <p className="mt-0.5 text-[13px] tabular-nums text-mute">
            {base.length} people · {base.filter((m) => m.pending).length} invited
          </p>
        </div>
        <label className="relative w-full sm:w-[220px]">
          <span className="sr-only">Search members</span>
          <svg viewBox="0 0 16 16" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            name="member-search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name or email"
            className="h-9 w-full rounded-[9px] bg-paper-2 pl-8 pr-3 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color,box-shadow] duration-150 placeholder:text-mute focus:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50 sm:text-[13.5px]"
          />
        </label>
      </header>

      <ul className={cx("border-t border-line px-2 py-1.5 sm:px-3", dirty > 0 && "pb-[76px]")}>
        {shown.length === 0 && (
          <li className="px-5 py-10 text-center text-[13.5px] text-mute">
            No one matches “{query}”.{" "}
            <button type="button" onClick={() => setQuery("")} className="font-medium text-ink underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
              Clear search
            </button>
          </li>
        )}
        {shown.map((m, i) => {
          const gone = removed.includes(m.id);
          const changed = draft[m.id] !== undefined;
          const current = roleOf(m);
          const desc = roles.find((r) => r.id === current)?.description;
          return (
            <li key={m.id} className="rounded-[10px] px-3 py-3 transition-[background-color] duration-150 hover:bg-paper-2/70" style={{ animation: `aui073-in .5s cubic-bezier(.16,1,.3,1) ${i * 40}ms both` }}>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  aria-hidden
                  className={cx(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-medium transition-opacity duration-200",
                    m.pending ? "bg-paper text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] [background-image:repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-ink)_5%,transparent)_0_2px,transparent_2px_5px)]" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
                    gone && "opacity-40",
                  )}
                >
                  {initials(m.name)}
                </span>
                <div className={cx("min-w-0 flex-1 transition-opacity duration-200", gone && "opacity-50")}>
                  <p className={cx("flex min-w-0 items-center text-[13.5px] font-medium tracking-[-0.005em]", gone && "line-through")}>
                    <span className="truncate">
                    {m.name}</span>
                    {m.you && <span className="ml-1.5 shrink-0 font-normal text-mute">(you)</span>}
                    {m.pending && <span className="ml-2 shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Invited</span>}
                  </p>
                  <p className="mt-0.5 truncate text-[12.5px] text-mute">{m.email}</p>
                </div>
                {gone ? (
                  <span className="flex items-center gap-2 text-[12.5px] text-ink-2">
                    Will be removed
                    <button type="button" onClick={() => undo(m)} className="rounded-[6px] px-2 py-1 font-medium text-brand outline-none transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50">
                      Undo
                    </button>
                  </span>
                ) : (
                  <div className="flex w-full items-center gap-1.5 sm:w-auto">
                    <label className="relative flex-1 sm:flex-none">
                      <span className="sr-only">Role for {m.name}</span>
                      <select
                        name={`role-${m.id}`}
                        value={current}
                        onChange={(e) => change(m, e.target.value)}
                        aria-describedby={blocked === m.id ? `${uid}-${m.id}-err` : undefined}
                        className={cx(
                          "h-9 w-full cursor-pointer appearance-none rounded-[8px] bg-paper pl-3 pr-8 text-[16px] font-medium text-ink outline-none transition-[box-shadow] duration-150 sm:w-[136px] sm:text-[13px] focus-visible:ring-2 focus-visible:ring-brand/50",
                          changed
                            ? "shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1.5px_var(--color-brand),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
                            : "shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_18%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
                        )}
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                      <svg viewBox="0 0 16 16" className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                        <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </label>
                    <button
                      type="button"
                      aria-label={`Remove ${m.name}`}
                      disabled={m.you}
                      onClick={() => remove(m)}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-35"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                        <path d="M4 6.5h16" />
                        <path d="M9.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v1.5" />
                        <path d="m6 6.5.9 12.6a2 2 0 0 0 2 1.9h6.2a2 2 0 0 0 2-1.9L18 6.5" />
                        <path d="M10 10.5v6" />
                        <path d="M14 10.5v6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
              {(changed || blocked === m.id || (desc && !gone)) && (
                <p className="mt-1.5 pl-12 text-pretty text-[12px] text-mute" aria-live="polite">
                  {blocked === m.id ? (
                    <span id={`${uid}-${m.id}-err`} className="font-medium text-ink">
                      ! Keep at least one {roleName(ownerRole)}. Make someone else {roleName(ownerRole)} first.
                    </span>
                  ) : changed ? (
                    <>
                      <span className="text-ink-2">
                        {roleName(m.role)} → <span className="font-medium text-brand">{roleName(current)}</span>
                      </span>
                      <button type="button" onClick={() => undo(m)} className="ml-2 rounded-[5px] font-medium text-ink underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
                        Undo
                      </button>
                    </>
                  ) : (
                    desc
                  )}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {(dirty > 0 || state === "saved") && (
        <div
          role="region"
          aria-label="Unsaved changes"
          className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-[12px] bg-ink py-2 pl-4 pr-2 text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12),inset_0_0_0_1px_rgb(0_0_0/0.2),0_2px_4px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_50%,transparent)]"
          style={{ animation: "aui073-bar .4s cubic-bezier(.16,1,.3,1) both" }}
        >
          <p className="min-w-0 text-[13px] tabular-nums" aria-live="polite">
            {state === "saved" && dirty === 0 ? "✓ Changes saved" : state === "error" ? "Couldn't save. Check your connection and try again." : `${dirty} unsaved ${dirty === 1 ? "change" : "changes"}`}
          </p>
          {dirty > 0 && (
            <div className="flex shrink-0 items-center gap-1.5">
              <button type="button" onClick={discard} className="h-8 rounded-[7px] px-2.5 text-[13px] font-medium text-paper/80 outline-none transition-[background-color,color] duration-150 hover:bg-white/10 hover:text-paper focus-visible:ring-2 focus-visible:ring-brand/60">
                Discard
              </button>
              <Button size="sm" variant="accent" loading={state === "saving"} onClick={save}>
                Save changes
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default MemberRoleList;
