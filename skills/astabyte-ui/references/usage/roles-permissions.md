# Roles and permissions (`roles-permissions`)

Install: `pnpm dlx asta-ui@latest add roles-permissions`. Import from `@/components/astabyte/roles-permissions`. Page: https://ui.astabyte.com/roles-permissions

## API

```tsx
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
}: RolesPermissionsProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { RolesPermissions, type PermissionGroup, type RoleGrants, type WorkspaceRole } from "@/components/astabyte/roles-permissions";

const GROUPS: PermissionGroup[] = [
  {
    id: "projects",
    label: "Projects",
    permissions: [
      { id: "projects.view", label: "View projects" },
      { id: "projects.create", label: "Create projects" },
      { id: "projects.edit", label: "Edit project settings", hint: "Domains, environment variables and build settings" },
      { id: "projects.delete", label: "Delete projects" },
    ],
  },
  {
    id: "billing",
    label: "Billing",
    permissions: [
      { id: "billing.view", label: "View invoices" },
      { id: "billing.plan", label: "Change plan" },
      { id: "billing.payment", label: "Update payment method" },
    ],
  },
  {
    id: "members",
    label: "Members",
    permissions: [
      { id: "members.invite", label: "Invite people" },
      { id: "members.roles", label: "Change roles" },
      { id: "members.remove", label: "Remove people" },
    ],
  },
  {
    id: "api",
    label: "API",
    permissions: [
      { id: "api.view", label: "View API keys" },
      { id: "api.keys", label: "Create and revoke keys" },
      { id: "api.webhooks", label: "Manage webhooks" },
    ],
  },
];

const ROLES: WorkspaceRole[] = [
  { id: "owner", name: "Owner", locked: true, members: 1 },
  { id: "admin", name: "Admin", members: 3 },
  { id: "member", name: "Member", members: 14 },
  { id: "viewer", name: "Viewer", members: 6 },
  { id: "finance", name: "Finance", custom: true, members: 2, description: "Billing team at Astabyte" },
];

const GRANTS: RoleGrants = {
  admin: ["projects.view", "projects.create", "projects.edit", "projects.delete", "billing.view", "members.invite", "members.roles", "members.remove", "api.view", "api.keys", "api.webhooks"],
  member: ["projects.view", "projects.create", "projects.edit", "members.invite", "api.view"],
  viewer: ["projects.view"],
  finance: ["projects.view", "billing.view", "billing.plan", "billing.payment"],
};

const VIEWS = ["Roles", "Save fails", "Loading", "Error"] as const;

export default function RolesPermissionsDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Roles");

  // Pretend server: waits a moment, and fails in the "Save fails" preview.
  const save = async () => {
    await new Promise((r) => setTimeout(r, 900));
    if (view === "Save fails") throw new Error("Network");
  };

  return (
    <div className="flex min-h-[620px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <RolesPermissions
        key={view}
        defaultRoles={ROLES}
        groups={GROUPS}
        defaultGrants={GRANTS}
        loading={view === "Loading"}
        error={view === "Error" ? "Couldn't load roles" : null}
        onRetry={() => setView("Roles")}
        onSave={save}
        className="max-w-[880px]"
      />
      <div role="group" aria-label="Preview state" className="flex gap-1 rounded-lg bg-paper-2 p-1">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className="h-7 rounded-md px-2.5 text-[12.5px] text-mute outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
```
