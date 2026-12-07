"use client";

import { useEffect, useId, useRef, useState } from "react";
import { avatarFill, initials } from "@/components/kit/avatar";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui222-bar { from { opacity: 0; transform: translateY(6px) } }
@keyframes aui222-spin { to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: reduce) { .aui222 * { animation: none !important; transition-duration: 0s !important } }`;

export interface BulkMember {
  id: string;
  name: string;
  email: string;
  role: string;
  /** In words, e.g. "2 h ago". */
  lastActive?: string;
  /** The owner can't be selected, changed or removed. */
  owner?: boolean;
}

export interface MemberBulkTableProps {
  defaultMembers?: BulkMember[];
  roles?: string[];
  /** Change the role of several people. Reject with an Error to keep things as they were and show it. */
  onRoleChange?: (ids: string[], role: string) => Promise<void> | void;
  /** Remove several people. Reject with an Error to keep them and show it. */
  onRemove?: (ids: string[]) => Promise<void> | void;
  className?: string;
}

const MEMBERS: BulkMember[] = [
  { id: "1", name: "Nadia Halim", email: "nadia@astabyte.com", role: "Admin", lastActive: "Now", owner: true },
  { id: "2", name: "Rani Putri", email: "rani@astabyte.com", role: "Admin", lastActive: "12 min ago" },
  { id: "3", name: "Dimas Arya", email: "dimas@astabyte.com", role: "Member", lastActive: "1 h ago" },
  { id: "4", name: "Bayu Pratama", email: "bayu@astabyte.com", role: "Member", lastActive: "Yesterday" },
  { id: "5", name: "Sekar Ayu", email: "sekar@astabyte.com", role: "Viewer", lastActive: "3 days ago" },
  { id: "6", name: "Galih Saputra", email: "galih@astabyte.com", role: "Member", lastActive: "2 weeks ago" },
  { id: "7", name: "Wulan Sari", email: "wulan@kopikita.id", role: "Viewer", lastActive: "Never signed in" },
];

/** Tracks whether a horizontal scroller has more content to the right, for the edge fade. */
function useEdgeFade<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [right, setRight] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, []);
  return [ref, right] as const;
}

const BTN =
  "inline-flex h-8 shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13px] font-medium outline-none transition-[background-color,color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-45";

function Box({ checked, mixed, label, onChange, disabled }: { checked: boolean; mixed?: boolean; label: string; onChange: () => void; disabled?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!mixed;
  }, [mixed]);
  return (
    <label className={cx("relative grid h-8 w-8 place-items-center", disabled ? "cursor-not-allowed" : "cursor-pointer")}>
      <input ref={ref} type="checkbox" checked={checked} disabled={disabled} onChange={onChange} aria-label={label} className="peer sr-only" />
      <span
        aria-hidden
        className={cx(
          "grid h-4 w-4 place-items-center rounded-[4px] transition-[background-color,box-shadow] duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50 peer-disabled:opacity-35",
          checked || mixed ? "bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_color-mix(in_srgb,var(--color-brand)_40%,transparent)]" : "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_24%,transparent),0_1px_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
        )}
      >
        {(checked || mixed) && (
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={mixed && !checked ? "M4 8h8" : "m3.5 8.5 3 3 6-7"} />
          </svg>
        )}
      </span>
    </label>
  );
}

/**
 * A member directory for bigger teams: search, role filters with counts and a checkbox per row. Select a few (or
 * all that match) and a bar slides up to change their role or remove them, with a confirm step for removal.
 * Selection survives filtering, and the owner can never be selected.
 */
export function MemberBulkTable({ defaultMembers = MEMBERS, roles = ["Admin", "Member", "Viewer"], onRoleChange, onRemove, className }: MemberBulkTableProps) {
  const uid = useId();
  const [members, setMembers] = useState(defaultMembers);
  const [q, setQ] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  // A failed bulk action, shown inside the bar so it sits next to the buttons.
  const [err, setErr] = useState("");
  const [scroller, fade] = useEdgeFade<HTMLDivElement>();
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const needle = q.trim().toLowerCase();
  const rows = members.filter((m) => (!role || m.role === role) && (!needle || `${m.name} ${m.email}`.toLowerCase().includes(needle)));
  const selectable = rows.filter((m) => !m.owner);
  const allOn = selectable.length > 0 && selectable.every((m) => picked.has(m.id));
  const someOn = selectable.some((m) => picked.has(m.id));
  const n = picked.size;
  const people = (k: number) => `${k} ${k === 1 ? "person" : "people"}`;

  const toggle = (id: string) => {
    setErr("");
    setPicked((s) => {
      const x = new Set(s);
      if (x.has(id)) x.delete(id);
      else x.add(id);
      return x;
    });
  };
  const toggleAll = () => {
    setErr("");
    setPicked((s) => {
      const x = new Set(s);
      selectable.forEach((m) => (allOn ? x.delete(m.id) : x.add(m.id)));
      return x;
    });
  };
  const clear = () => {
    setPicked(new Set());
    setConfirm(false);
    setErr("");
  };

  async function changeRole(r: string) {
    const ids = [...picked];
    setBusy(true);
    setErr("");
    try {
      await (onRoleChange ?? (() => new Promise<void>((res) => setTimeout(res, 600))))(ids, r);
      if (!alive.current) return;
      setMembers((ms) => ms.map((m) => (picked.has(m.id) ? { ...m, role: r } : m)));
      setMsg(`${people(ids.length)} now ${r}.`);
      clear();
    } catch (e) {
      if (alive.current) setErr(e instanceof Error && e.message ? e.message : "Roles weren't changed. Try again.");
    } finally {
      if (alive.current) setBusy(false);
    }
  }
  async function remove() {
    const ids = [...picked];
    setBusy(true);
    setErr("");
    try {
      await (onRemove ?? (() => new Promise<void>((res) => setTimeout(res, 700))))(ids);
      if (!alive.current) return;
      setMembers((ms) => ms.filter((m) => !picked.has(m.id)));
      setMsg(`Removed ${people(ids.length)}. They lost access right away.`);
      clear();
    } catch (e) {
      if (alive.current) {
        setErr(e instanceof Error && e.message ? e.message : "Nobody was removed. Try again.");
        setConfirm(false);
      }
    } finally {
      if (alive.current) setBusy(false);
    }
  }

  const count = (r: string | null) => members.filter((m) => !r || m.role === r).length;

  return (
    <section aria-labelledby={`${uid}-t`} className={cx("aui222 relative w-full overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-team-members-aui-222" precedence="asta">{CSS}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-6">
        <h3 id={`${uid}-t`} className="flex items-center gap-2 text-[15px] font-medium tracking-[-0.015em] text-ink">
          Members
          <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{members.length}</span>
        </h3>
        <span className="relative w-full sm:w-[220px]">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="10.75" cy="10.75" r="6.75" />
            <path d="m15.75 15.75 4.75 4.75" />
          </svg>
        <input
          type="search"
          name="member-search"
          autoComplete="off"
          aria-label="Search members"
          placeholder="Search name or email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="h-9 w-full rounded-[9px] bg-paper-2 pl-8 pr-3 text-[16px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none transition-[box-shadow,background-color] duration-150 placeholder:text-mute focus-visible:bg-paper focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] sm:h-8 sm:text-[13px]"
        />
        </span>
      </div>
      <div className="px-5 pb-4 sm:px-6">
      <div role="group" aria-label="Filter by role" className="flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {[null, ...roles].map((r) => (
          <button
            key={r ?? "all"}
            type="button"
            aria-pressed={role === r}
            onClick={() => setRole(r)}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-200 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
          >
            {r ?? "Everyone"}
            <span className="tabular-nums text-mute">{count(r)}</span>
          </button>
        ))}
      </div>
      </div>

      <div className="relative">
      <span aria-hidden className={cx("pointer-events-none absolute inset-y-0 right-0 z-[2] w-10 bg-gradient-to-l from-paper to-transparent transition-opacity duration-200", fade ? "opacity-100" : "opacity-0")} />
      <div ref={scroller} className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-t border-line text-[13px]">
          <thead>
            <tr className="border-b border-line bg-paper-2/50 text-left text-[12px] text-mute">
              <th scope="col" className="w-12 pl-3 sm:pl-4">
                <Box checked={allOn} mixed={someOn && !allOn} label={allOn ? "Deselect all shown" : "Select all shown"} onChange={toggleAll} disabled={!selectable.length} />
              </th>
              <th scope="col" className="h-9 font-medium">
                Name
              </th>
              <th scope="col" className="font-medium">
                Role
              </th>
              <th scope="col" className="pr-5 text-right font-medium sm:pr-6">
                Last active
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-mute">
                  Nobody matches{needle ? ` “${q.trim()}”` : ""}
                  {role ? ` in ${role}` : ""}.
                </td>
              </tr>
            )}
            {rows.map((m) => {
              const on = picked.has(m.id);
              return (
                <tr key={m.id} className={cx("h-[52px] border-b border-line transition-[background-color] duration-150 last:border-0", on ? "bg-[color-mix(in_srgb,var(--color-brand)_5%,transparent)]" : "hover:bg-paper-2/70")}>
                  <td className="pl-3 sm:pl-4">
                    <Box checked={on} label={`Select ${m.name}`} onChange={() => toggle(m.id)} disabled={m.owner} />
                  </td>
                  <td className="py-2.5">
                    <span className="flex items-center gap-2.5">
                      <span aria-hidden className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-medium", avatarFill(m.name))}>
                        {initials(m.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-ink">
                          {m.name}
                          {m.owner && <span className="ml-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">Owner</span>}
                        </span>
                        <span className="block truncate text-[12px] text-mute">{m.email}</span>
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{m.role}</span>
                  </td>
                  <td className="whitespace-nowrap pr-5 text-right text-[12.5px] tabular-nums text-mute sm:pr-6">{m.lastActive}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      </div>

      <p className={cx("border-t border-line px-5 py-3 text-[12.5px] tabular-nums text-mute sm:px-6", n ? "min-h-[76px]" : "min-h-[44px]")} aria-live="polite">
        {n ? `${people(n)} selected` : msg}
      </p>

      {n > 0 && (
        <div
          role="toolbar"
          aria-label="Bulk actions"
          className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-2 rounded-[12px] bg-ink px-3 py-2 text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_0_0_1px_rgb(0_0_0/0.2),0_16px_36px_-12px_rgb(0_0_0/0.5)]"
          style={{ animation: "aui222-bar .3s cubic-bezier(.16,1,.3,1) both" }}
          onKeyDown={(e) => e.key === "Escape" && (confirm ? setConfirm(false) : clear())}
        >
          {confirm ? (
            <>
              <span className="flex-1 text-[13px]">Remove {people(n)}? They lose access now.</span>
              <button type="button" className={cx(BTN, "h-7 px-2.5 text-[12.5px] hover:bg-paper/10 focus-visible:ring-paper/60")} onClick={() => setConfirm(false)} disabled={busy}>
                Keep them
              </button>
              <button type="button" className={cx(BTN, "h-7 bg-paper px-2.5 text-[12.5px] text-ink hover:bg-paper-2 focus-visible:ring-paper/60")} onClick={remove} disabled={busy} autoFocus>
                {busy && (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden style={{ animation: "aui222-spin .8s linear infinite" }}>
                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" />
                    <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
                Remove {people(n)}
              </button>
            </>
          ) : (
            <>
              <span className="min-w-0 flex-1 text-[13px] tabular-nums" role={err ? "alert" : undefined}>
                {err || `${n} selected`}
              </span>
              <label className="sr-only" htmlFor={`${uid}-role`}>
                Change role to
              </label>
              <select
                id={`${uid}-role`}
                value=""
                disabled={busy}
                onChange={(e) => e.target.value && changeRole(e.target.value)}
                className="h-7 rounded-[6px] bg-paper/10 px-2 text-[16px] text-paper outline-none focus-visible:ring-2 focus-visible:ring-paper/60 sm:text-[12.5px] [&>option]:text-ink"
              >
                <option value="">{busy ? "Saving…" : "Change role…"}</option>
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <button type="button" className={cx(BTN, "h-7 px-2.5 text-[12.5px] hover:bg-paper/10 focus-visible:ring-paper/60")} onClick={() => setConfirm(true)} disabled={busy}>
                Remove
              </button>
              <button type="button" aria-label="Clear selection" className={cx(BTN, "h-7 w-7 px-0 hover:bg-paper/10 focus-visible:ring-paper/60")} onClick={clear}>
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}

export default MemberBulkTable;
