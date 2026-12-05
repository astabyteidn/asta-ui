"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type InputHTMLAttributes, type SelectHTMLAttributes, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

export interface RolePermission {
  id: string;
  label: string;
  hint?: string;
}

export interface PermissionGroup {
  id: string;
  label: string;
  permissions: RolePermission[];
}

export interface WorkspaceRole {
  id: string;
  name: string;
  description?: string;
  /** Head count, shown under the name. */
  members?: number;
  /** Every permission, not editable (Owner). */
  locked?: boolean;
  /** Made by the workspace, so it can be removed. */
  custom?: boolean;
}

/** Permission ids granted to each role id. */
export type RoleGrants = Record<string, string[]>;

export interface RolesPermissionsChange {
  roles: WorkspaceRole[];
  grants: RoleGrants;
}

export interface RolesPermissionsProps {
  defaultRoles: WorkspaceRole[];
  groups: PermissionGroup[];
  defaultGrants?: RoleGrants;
  /** Save the whole matrix. Reject to keep the changes and show an error. */
  onSave?: (change: RolesPermissionsChange) => Promise<unknown> | void;
  /** Placeholder matrix in the final layout. */
  loading?: boolean;
  /** Load error, with a retry button when `onRetry` is set. */
  error?: string | null;
  onRetry?: () => void;
  lockedHint?: string;
  title?: string;
  description?: ReactNode;
  className?: string;
}

const KEYFRAMES = `@keyframes kit-rp-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes kit-rp-bar { from { opacity: 0; transform: translateY(12px) } }
@keyframes kit-rp-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .kit-rp, .kit-rp * { animation-duration: 0s !important; transition-duration: 0s !important } }`;

const BTN =
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium tracking-[-0.01em] outline-none transition-[background-color,color,box-shadow,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-45";
const SM = `${BTN} h-8 px-3 text-[13px]`;
const SOLID = `${SM} bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.16),0_6px_14px_-8px_rgb(0_0_0/0.45)] hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]`;
const GHOST = `${SM} text-ink-2 hover:bg-paper-2 hover:text-ink`;
const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50";
const LBL = "text-[13px] font-medium";
const FIELD = `h-10 w-full rounded-lg bg-paper px-3 text-[16px] text-ink outline-none transition-shadow duration-200 placeholder:text-mute sm:text-[14px] ${LINE} hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_24%,transparent)] focus:!shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_var(--color-ink)]`;
const BOX =
  "peer col-start-1 row-start-1 h-[18px] w-[18px] cursor-pointer appearance-none rounded-[6px] bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)] outline-none transition-[background-color,box-shadow] duration-150 checked:bg-brand checked:shadow-none indeterminate:bg-brand indeterminate:shadow-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper aria-disabled:cursor-not-allowed aria-disabled:checked:bg-[color-mix(in_srgb,var(--color-ink)_45%,var(--color-paper))]";

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const PLUS = "M12 5v14M5 12h14";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";
const LOCK = "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const X = "M6 6l12 12M18 6 6 18";

/** Locked boxes stay focusable (aria-disabled). */
function Box({ checked, mixed, locked, onToggle, ...rest }: { checked: boolean; mixed?: boolean; locked?: boolean; onToggle: () => void } & Omit<InputHTMLAttributes<HTMLInputElement>, "checked" | "onChange">) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!mixed;
  }, [mixed]);
  return (
    <span className="relative grid h-[18px] w-[18px] shrink-0 place-items-center">
      <input ref={ref} type="checkbox" checked={checked} aria-disabled={locked || undefined} onChange={() => !locked && onToggle()} className={BOX} {...rest} />
      <Icon d={CHECK} className="pointer-events-none col-start-1 row-start-1 h-3 w-3 scale-50 text-on-brand opacity-0 transition-[opacity,scale] duration-200 peer-checked:scale-100 peer-checked:opacity-100 peer-indeterminate:opacity-0" />
      <span aria-hidden className="pointer-events-none col-start-1 row-start-1 h-0.5 w-2 rounded-full bg-on-brand opacity-0 peer-indeterminate:opacity-100" />
    </span>
  );
}

const Select = ({ className, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) => (
  <span className={cx("relative block", className)}>
    <select {...rest} className={cx(FIELD, "cursor-pointer appearance-none pr-9")} />
    <Icon d="M6 9.5l6 6 6-6" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
  </span>
);
const Chevron = ({ open }: { open: boolean }) => <Icon d="M9.5 6l6 6-6 6" className={cx("size-3.5 shrink-0 text-mute transition-transform", open && "rotate-90")} />;

let seq = 0;
const uid = () => `r${Date.now().toString(36)}${(seq++).toString(36)}`;

type Row = { g: PermissionGroup; p?: RolePermission };
type Phase = "idle" | "saving" | "saved" | "failed";

/**
 * A permission matrix: roles are columns, permissions are rows grouped by resource, with collapsible groups and a
 * tri-state box per role. Owners are locked on. Changes wait in a sticky save bar. Arrow keys move across the grid.
 * On phones it becomes a role picker and one list.
 */
export function RolesPermissions({
  defaultRoles,
  groups,
  defaultGrants = {},
  onSave,
  loading,
  error,
  onRetry,
  lockedHint = "Owners can do everything",
  title = "Roles and permissions",
  description = "Choose what each role can do. Changes apply to everyone with that role.",
  className,
}: RolesPermissionsProps) {
  const [saved, setSaved] = useState<RolesPermissionsChange>({ roles: defaultRoles, grants: defaultGrants });
  const [roles, setRoles] = useState(defaultRoles);
  const [grants, setGrants] = useState(defaultGrants);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [status, setStatus] = useState("");
  const [active, setActive] = useState({ r: 0, c: 0 });
  const [picked, setPicked] = useState(defaultRoles.find((r) => !r.locked)?.id ?? defaultRoles[0]?.id ?? "");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", copy: "" });
  const [nameError, setNameError] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const focusRef = useRef<string | null>(null);
  const [focusTick, setFocusTick] = useState(0);
  const savedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();

  useEffect(() => () => clearTimeout(savedTimer.current), []);

  const setFocusTo = (key: string) => {
    focusRef.current = key;
    setFocusTick((t) => t + 1);
  };
  useEffect(() => {
    if (!focusRef.current) return;
    // First visible target wins: wide and narrow layouts differ.
    const sel = focusRef.current.split(",").map((k) => `[data-rp-focus="${k}"]`).join(",");
    const all = [...(root.current?.querySelectorAll<HTMLElement>(sel) ?? [])];
    all.find((n) => n.getClientRects().length > 0)?.focus();
    focusRef.current = null;
  }, [focusTick]);

  const allPerms = useMemo(() => groups.flatMap((g) => g.permissions.map((p) => p.id)), [groups]);
  const savedSets = useMemo(() => new Map(saved.roles.map((r) => [r.id, new Set(saved.grants[r.id] ?? [])])), [saved]);
  const has = (r: WorkspaceRole, p: string) => !!r.locked || !!grants[r.id]?.includes(p);
  const dirty = (r: WorkspaceRole, p: string) => !r.locked && savedSets.has(r.id) && savedSets.get(r.id)!.has(p) !== has(r, p);

  const changes = useMemo(() => {
    let n = saved.roles.filter((s) => !roles.some((r) => r.id === s.id)).length;
    for (const r of roles) {
      const before = savedSets.get(r.id);
      if (!before) n++;
      else if (!r.locked) for (const p of allPerms) if (before.has(p) !== !!grants[r.id]?.includes(p)) n++;
    }
    return n;
  }, [roles, grants, saved, savedSets, allPerms]);

  // An edit after a save starts a fresh round.
  const edit = (fn: () => void) => {
    fn();
    if (phase === "saved" || phase === "failed") setPhase("idle");
  };
  const setMany = (r: WorkspaceRole, ids: string[], on: boolean) =>
    edit(() => setGrants((g) => ({ ...g, [r.id]: on ? [...new Set([...(g[r.id] ?? []), ...ids])] : (g[r.id] ?? []).filter((x) => !ids.includes(x)) })));
  const toggle = (r: WorkspaceRole, p: RolePermission) => {
    const on = !has(r, p.id);
    setMany(r, [p.id], on);
    setStatus(`${p.label} ${on ? "allowed" : "removed"} for ${r.name}.`);
  };
  const groupState = (r: WorkspaceRole, g: PermissionGroup) => {
    const n = g.permissions.filter((p) => has(r, p.id)).length;
    return { all: n === g.permissions.length && n > 0, mixed: n > 0 && n < g.permissions.length, n };
  };
  const toggleGroup = (r: WorkspaceRole, g: PermissionGroup) => {
    const on = !groupState(r, g).all;
    setMany(r, g.permissions.map((p) => p.id), on);
    setStatus(`${on ? "All" : "No"} ${g.label} permissions for ${r.name}.`);
  };
  const toggleCollapse = (g: PermissionGroup) => setCollapsed((c) => (c.includes(g.id) ? c.filter((x) => x !== g.id) : [...c, g.id]));

  const discard = () => {
    setRoles(saved.roles);
    setGrants(saved.grants);
    setPhase("idle");
    setFocusTo("grid,pick,add");
    if (!saved.roles.some((r) => r.id === picked)) setPicked(saved.roles.find((r) => !r.locked)?.id ?? "");
    setStatus("Changes discarded.");
  };
  const save = async () => {
    const next = { roles, grants };
    setPhase("saving");
    setStatus("Saving changes…");
    try {
      await onSave?.(next);
      setSaved(next);
      setPhase("saved");
      setStatus("Changes saved.");
      setFocusTo("grid,pick,add");
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setPhase((p) => (p === "saved" ? "idle" : p)), 2400);
    } catch {
      setPhase("failed");
      setStatus("Couldn't save. Your changes are still here.");
    }
  };

  const openAdd = () => {
    setAdding(true);
    setNameError("");
    setFocusTo("name");
  };
  const closeAdd = () => {
    setAdding(false);
    setNameError("");
    setForm({ name: "", copy: "" });
    setFocusTo("add");
  };
  const checkName = (name: string) =>
    !name ? "Name the role so your team can pick it." : roles.some((r) => r.name.toLowerCase() === name.toLowerCase()) ? "A role with this name already exists." : "";
  const addRole = (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const err = checkName(name);
    setNameError(err);
    if (err) return setFocusTo("name");
    const from = roles.find((r) => r.id === form.copy);
    const role: WorkspaceRole = { id: uid(), name, custom: true };
    edit(() => {
      setRoles((rs) => [...rs, role]);
      setGrants((g) => ({ ...g, [role.id]: from ? (from.locked ? allPerms : [...(g[from.id] ?? [])]) : [] }));
    });
    setPicked(role.id);
    setAdding(false);
    setForm({ name: "", copy: "" });
    setStatus(`${name} role added${from ? ` with the permissions of ${from.name}` : ""}.`);
    setFocusTo(`role-${role.id},pick`);
  };
  const removeRole = (r: WorkspaceRole) => {
    edit(() => setRoles((rs) => rs.filter((x) => x.id !== r.id)));
    if (picked === r.id) setPicked(roles.find((x) => !x.locked && x.id !== r.id)?.id ?? "");
    setStatus(`${r.name} role removed. Discard to bring it back.`);
    setFocusTo("add");
  };

  // Visible rows. Column 0 is the group toggle, 1… are roles.
  const rows: Row[] = groups.flatMap((g) => [{ g }, ...(collapsed.includes(g.id) ? [] : g.permissions.map((p) => ({ g, p })))]);
  const valid = (r: number, c: number) => r >= 0 && r < rows.length && c >= 0 && c <= roles.length && (c > 0 || !rows[r].p);
  const cur = valid(active.r, active.c) ? active : { r: 0, c: 0 };
  const cell = (r: number, c: number) => ({ "data-rp-r": r, "data-rp-c": c, tabIndex: cur.r === r && cur.c === c ? 0 : -1, "data-rp-focus": cur.r === r && cur.c === c ? "grid" : undefined, onFocus: () => setActive({ r, c }) });

  const onGridKey = (e: KeyboardEvent<HTMLTableElement>) => {
    const t = e.target as HTMLElement;
    if (t.dataset.rpR === undefined) return;
    let r = Number(t.dataset.rpR);
    let c = Number(t.dataset.rpC);
    const step = ({ ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] } as Record<string, number[]>)[e.key];
    if (e.key === "Home") [r, c] = e.ctrlKey ? [0, 0] : [r, rows[r].p ? 1 : 0];
    else if (e.key === "End") [r, c] = [e.ctrlKey ? rows.length - 1 : r, roles.length];
    else if (!step) return;
    e.preventDefault();
    if (step) {
      // Vertical moves skip rows without that column.
      do {
        r += step[0];
        c += step[1];
      } while (step[0] && r >= 0 && r < rows.length && !valid(r, c));
    }
    if (!valid(r, c)) return;
    setActive({ r, c });
    root.current?.querySelector<HTMLElement>(`[data-rp-r="${r}"][data-rp-c="${c}"]`)?.focus();
  };

  const meta = (r: WorkspaceRole) => (!savedSets.has(r.id) ? "New, not saved" : r.members != null ? `${r.members} ${r.members === 1 ? "person" : "people"}` : r.custom ? "Custom" : "Built in");
  const busy = phase === "saving";
  const [barIcon, barText] = phase === "saved" ? [CHECK, "Changes saved"] : phase === "failed" ? [WARN, "Couldn't save. Your changes are still here."] : ["", `${changes} unsaved ${changes === 1 ? "change" : "changes"}`];
  const visible = busy || phase === "saved" || changes > 0;
  const pickedRole = roles.find((r) => r.id === picked) ?? roles[0];
  const tipId = `${id}-lock`;

  const tip = (
    <span aria-hidden className="pointer-events-none absolute left-full top-1/2 z-40 ml-2 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[12px] font-normal text-paper opacity-0 transition-[opacity,translate] duration-150 ease-[cubic-bezier(.16,1,.3,1)] group-hover/tip:translate-x-0 group-hover/tip:opacity-100 group-has-[:focus-visible]/tip:translate-x-0 group-has-[:focus-visible]/tip:opacity-100">
      {lockedHint}
    </span>
  );
  // One matrix cell. Locked roles get the tooltip and point their box at its text.
  const boxCell = (r: WorkspaceRole, ri: number, ci: number, box: { checked: boolean; mixed?: boolean; onToggle: () => void; "aria-label": string }, mark?: boolean) => (
    <td key={r.id} className={cx("relative border-b border-line px-2 py-2 text-center", mark && "bg-brand/6")}>
      <span className="group/tip relative inline-grid">
        <Box {...cell(ri, ci + 1)} {...box} locked={r.locked} aria-describedby={r.locked ? tipId : undefined} />
        {r.locked && tip}
      </span>
      {mark && <span aria-hidden className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand" />}
    </td>
  );

  const lockBadge = (r: WorkspaceRole) => (
    <span className="group/tip relative inline-flex">
      <button type="button" aria-label={`${r.name} is locked`} aria-describedby={tipId} className={`grid h-5 w-5 cursor-default place-items-center rounded text-mute ${RING}`}>
        <Icon d={LOCK} className="h-3.5 w-3.5" />
      </button>
      {tip}
    </span>
  );

  // Wide: the matrix, with a sticky header row and first column.
  const matrix = (
    <div className={cx("hidden max-h-[560px] overflow-auto overscroll-contain rounded-[12px] @min-[600px]:block", LINE)}>
      <table role="grid" aria-label={title} onKeyDown={onGridKey} className="w-full border-separate border-spacing-0 text-[13px]">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 top-0 z-30 min-w-[220px] border-b border-line bg-paper px-4 py-3 text-left text-[12px] font-normal text-mute">Permission</th>
            {roles.map((r) => (
              <th key={r.id} scope="col" className={cx("sticky top-0 min-w-[112px] border-b border-line bg-paper px-2 py-2.5 font-normal", r.locked ? "z-[25]" : "z-20")} style={{ animation: savedSets.has(r.id) ? undefined : `kit-rp-in .3s ${CURVE}` }}>
                <span className="flex items-center justify-center gap-1">
                  {r.locked && lockBadge(r)}
                  <span data-rp-focus={`role-${r.id}`} tabIndex={-1} title={r.description ?? r.name} className={`max-w-[120px] truncate rounded text-[13px] font-medium text-ink ${RING}`}>
                    {r.name}
                  </span>
                  {r.custom && (
                    <button type="button" aria-label={`Remove ${r.name} role`} onClick={() => removeRole(r)} disabled={busy} className={`grid h-5 w-5 place-items-center rounded text-mute transition-colors hover:bg-ink/7 hover:text-ink disabled:opacity-45 ${RING}`}>
                      <Icon d={X} className="h-3 w-3" />
                    </button>
                  )}
                </span>
                <span className="mt-0.5 block text-[11.5px] text-mute">{meta(r)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ g, p }, ri) => {
            if (!p) {
              const open = !collapsed.includes(g.id);
              return (
                <tr key={g.id} className="bg-paper-2">
                  <th scope="row" className="sticky left-0 z-10 border-b border-line bg-paper-2 px-2 py-1.5 text-left font-medium">
                    <button type="button" {...cell(ri, 0)} aria-expanded={open} onClick={() => toggleCollapse(g)} className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-[13px] hover:bg-ink/5 ${RING}`}>
                      <Chevron open={open} />
                      {g.label}
                      <span className="font-normal text-mute">{g.permissions.length}</span>
                    </button>
                  </th>
                  {roles.map((r, ci) => {
                    const s = groupState(r, g);
                    return boxCell(r, ri, ci, { checked: s.all, mixed: s.mixed, onToggle: () => toggleGroup(r, g), "aria-label": `All ${g.label} permissions for ${r.name}, ${s.n} of ${g.permissions.length} on` });
                  })}
                </tr>
              );
            }
            return (
              <tr key={p.id}>
                <th scope="row" className="sticky left-0 z-10 border-b border-line bg-paper py-2 pl-10 pr-4 text-left font-normal">
                  <span className="block text-[13px] text-ink">{p.label}</span>
                  {p.hint && <span className="block text-[12px] text-mute">{p.hint}</span>}
                </th>
                {roles.map((r, ci) => boxCell(r, ri, ci, { checked: has(r, p.id), onToggle: () => toggle(r, p), "aria-label": `${p.label} for ${r.name}` }, dirty(r, p.id)))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  // Narrow: pick a role, then one list.
  const list = pickedRole && (
    <div className="@min-[600px]:hidden">
      <label htmlFor={`${id}-pick`} className={LBL}>Role</label>
      <Select id={`${id}-pick`} data-rp-focus="pick" name="role" value={pickedRole.id} onChange={(e) => setPicked(e.target.value)} className="mt-1.5">
        {roles.map((r) => <option key={r.id} value={r.id}>{`${r.name} · ${meta(r)}`}</option>)}
      </Select>
      {pickedRole.locked ? (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-paper-2 px-3 py-2 text-[13px] text-ink-2">
          <Icon d={LOCK} className="h-4 w-4 shrink-0" />
          {lockedHint}. This role can&apos;t be changed.
        </p>
      ) : (
        pickedRole.custom && (
          <button type="button" onClick={() => removeRole(pickedRole)} disabled={busy} className={cx(GHOST, "mt-2 -ml-3")}>
            <Icon d={X} className="h-3.5 w-3.5" />
            Remove {pickedRole.name} role
          </button>
        )
      )}
      <div className="mt-4 flex flex-col gap-2">
        {groups.map((g) => {
          const open = !collapsed.includes(g.id);
          const s = groupState(pickedRole, g);
          return (
            <section key={g.id} aria-label={g.label} className={cx("overflow-hidden rounded-[12px]", LINE)}>
              <div className="flex items-center gap-2 bg-paper-2 py-1.5 pl-1.5 pr-4">
                <button type="button" aria-expanded={open} onClick={() => toggleCollapse(g)} className={`flex min-h-10 flex-1 items-center gap-2 rounded-md px-2 text-left text-[14px] font-medium ${RING}`}>
                  <Chevron open={open} />
                  {g.label}
                  <span className="text-[12.5px] font-normal text-mute">
                    {s.n} of {g.permissions.length}
                  </span>
                </button>
                <Box checked={s.all} mixed={s.mixed} locked={pickedRole.locked} onToggle={() => toggleGroup(pickedRole, g)} aria-label={`All ${g.label} permissions for ${pickedRole.name}`} />
              </div>
              {open && (
                <ul>
                  {g.permissions.map((p) => (
                    <li key={p.id} className="border-t border-line">
                      <label className={cx("flex min-h-12 cursor-pointer items-center gap-3 py-2.5 pl-10 pr-4", dirty(pickedRole, p.id) && "bg-brand/6")}>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] text-ink">{p.label}</span>
                          {p.hint && <span className="block text-[12px] text-mute">{p.hint}</span>}
                        </span>
                        <Box checked={has(pickedRole, p.id)} locked={pickedRole.locked} onToggle={() => toggle(pickedRole, p)} />
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );

  return (
    <div ref={root} className={cx("kit-rp @container w-full text-ink", className)}>
      <style href="asta-roles-permissions" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">{status}</p>
      <p id={tipId} className="sr-only">{lockedHint}</p>

      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-[520px]">
          <h3 className="text-[17px] font-medium tracking-[-0.02em]">{title}</h3>
          {description && <p className="mt-1 text-[13px] leading-relaxed text-mute">{description}</p>}
        </div>
        <button type="button" data-rp-focus="add" aria-expanded={adding} aria-controls={`${id}-form`} onClick={openAdd} disabled={loading || !!error || busy} className={SOLID}>
          <Icon d={PLUS} className="h-3.5 w-3.5" />
          Add role
        </button>
      </header>

      {adding && (
        <form id={`${id}-form`} onSubmit={addRole} noValidate onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), closeAdd())} className="mt-5 rounded-[12px] bg-paper-2 p-4 sm:p-5" style={{ animation: `kit-rp-in .3s ${CURVE}` }}>
          <div className="grid gap-5 @min-[600px]:grid-cols-[1fr_220px]">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-name`} className={LBL}>Role name</label>
              <input id={`${id}-name`} data-rp-focus="name" name="roleName" type="text" autoComplete="off" maxLength={40} placeholder="e.g. Finance" value={form.name} aria-invalid={!!nameError} aria-describedby={`${id}-name-msg`} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} onBlur={() => nameError && setNameError(checkName(form.name.trim()))} className={FIELD} />
              <p id={`${id}-name-msg`} className={cx("flex min-h-4 items-center gap-1.5 text-[12px]", nameError ? "font-medium text-ink" : "text-mute")}>
                {nameError && <Icon d={WARN} className="h-3.5 w-3.5 shrink-0" />}
                {nameError || "People see this name when you invite them."}
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-copy`} className={LBL}>Copy permissions from</label>
              <Select id={`${id}-copy`} name="copyFrom" value={form.copy} onChange={(e) => setForm((f) => ({ ...f, copy: e.target.value }))}>
                <option value="">None</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={closeAdd} className={GHOST}>Cancel</button>
            <button type="submit" className={SOLID}>Add role</button>
          </div>
        </form>
      )}

      <div className="mt-6">
        {loading ? (
          <div aria-busy="true" aria-label="Loading roles" className={cx("overflow-hidden rounded-[12px]", LINE)}>
            <div className="h-14 border-b border-line" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={cx("flex h-11 items-center gap-4 px-4", i % 3 === 0 && "bg-paper-2")} style={{ animation: `kit-rp-pulse 1.6s ease-in-out ${i * 120}ms infinite` }}>
                <span className={cx("h-3 rounded-full bg-ink/8", i % 3 === 0 ? "w-20" : "w-40")} />
                <span className="ml-auto h-[18px] w-[18px] rounded-[6px] bg-ink/8" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex flex-col items-center rounded-[12px] bg-paper-2 px-6 py-10 text-center">
            <Icon d={WARN} className="h-5 w-5 text-ink" />
            <p className="mt-3 text-[14px] font-medium">{error}</p>
            <p className="mt-1 text-[12.5px] text-mute">Everyone keeps their current access.</p>
            {onRetry && (
              <button type="button" onClick={onRetry} className={cx(GHOST, "mt-4 bg-paper", LINE)}>Try again</button>
            )}
          </div>
        ) : !groups.length || !roles.length ? (
          <div className="rounded-[12px] bg-paper-2 px-6 py-12 text-center">
            <p className="text-[14px] font-medium">No permissions to show</p>
            <p className="mt-1 text-[12.5px] text-mute">Add permission groups to edit them here.</p>
          </div>
        ) : (
          <>
            {matrix}
            {list}
          </>
        )}
      </div>

      {visible && (
        <div role="region" aria-label="Unsaved changes" className="sticky bottom-3 z-40 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-ink px-4 py-2.5 text-paper shadow-[0_12px_28px_-12px_rgb(0_0_0/0.5)]" style={{ animation: `kit-rp-bar .35s ${CURVE}` }}>
          <p className="flex min-w-0 items-center gap-2 text-[13px]">
            {barIcon ? <Icon d={barIcon} className="h-4 w-4 shrink-0" /> : <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-brand" />}
            {barText}
          </p>
          {phase !== "saved" && (
            <div className="flex gap-2">
              <button type="button" onClick={discard} disabled={busy} className={`${SM} text-paper/85 hover:bg-paper/10 hover:text-paper focus-visible:ring-offset-ink`}>Discard</button>
              <button type="button" onClick={save} disabled={busy} aria-busy={busy || undefined} className={`${SM} bg-paper text-ink hover:bg-paper-2 focus-visible:ring-offset-ink disabled:opacity-70`}> {busy ? "Saving…" : phase === "failed" ? "Try again" : "Save changes"}</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default RolesPermissions;
