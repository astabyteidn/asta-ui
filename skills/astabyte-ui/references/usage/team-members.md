# Team members (`team-members`)

Install: `pnpm dlx asta-ui@latest add team-members`. Import from `@/components/astabyte/team-members`. Page: https://ui.astabyte.com/team-members

## API

```tsx
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  src?: string;
  /** The signed-in person. Their role is locked and they can't be removed. */
  you?: boolean;
}

export interface TeamMemberInvite {
  id: string;
  email: string;
  role: string;
  /** Already formatted, e.g. "2d ago". */
  sent?: string;
}

export interface TeamMemberRoleOption {
  value: string;
  label: string;
  hint?: string;
}

export interface TeamMembersProps {
  defaultMembers: TeamMember[];
  defaultInvites?: TeamMemberInvite[];
  roles?: TeamMemberRoleOption[];
  /** Role picked for new invites. Defaults to the last role. */
  defaultInviteRole?: string;
  /** Send invites. Reject to keep the addresses and show an error. */
  onInvite?: (emails: string[], role: string) => Promise<unknown> | void;
  onRoleChange?: (memberId: string, role: string) => void;
  /** Called once the undo window has passed. */
  onRemove?: (memberId: string) => void;
  onRevoke?: (inviteId: string) => void;
  onResend?: (inviteId: string) => void;
  /** How long a removal can be undone, in ms. */
  undoMs?: number;
  title?: string;
  className?: string;
}

export function TeamMembers({
  defaultMembers,
  defaultInvites = [],
  roles = DEFAULT_ROLES,
  defaultInviteRole,
  onInvite,
  onRoleChange,
  onRemove,
  onRevoke,
  onResend,
  undoMs = 5000,
  title = "Team",
  className,
}: TeamMembersProps)
```

## Example

```tsx
"use client";

import { TeamMembers, type TeamMember, type TeamMemberInvite } from "@/components/astabyte/team-members";

const MEMBERS: TeamMember[] = [
  { id: "u1", name: "Rani Pratama", email: "rani@studio.dev", role: "owner", you: true },
  { id: "u2", name: "Dimas Arya", email: "dimas@studio.dev", role: "admin" },
  { id: "u3", name: "Sekar Ayu", email: "sekar@studio.dev", role: "member" },
  { id: "u4", name: "Bayu Nugroho", email: "bayu@studio.dev", role: "viewer" },
];

const INVITES: TeamMemberInvite[] = [{ id: "v1", email: "laras@studio.dev", role: "member", sent: "2d ago" }];

/** Fake send: fails if any address is on example.org, so the error path is easy to see. */
const invite = (emails: string[]) =>
  new Promise<void>((resolve, reject) => setTimeout(() => (emails.some((e) => e.endsWith("@example.org")) ? reject(new Error("blocked")) : resolve()), 900));

export default function TeamMembersDemo() {
  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-4 sm:p-8">
      <div className="w-full max-w-[640px]">
        <TeamMembers defaultMembers={MEMBERS} defaultInvites={INVITES} defaultInviteRole="member" onInvite={invite} />
      </div>
      <p className="text-center text-[12.5px] text-mute">Paste a few addresses to invite them. Remove someone and you get a few seconds to undo.</p>
    </div>
  );
}
```
