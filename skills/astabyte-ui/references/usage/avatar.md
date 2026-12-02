# Avatar (`avatar`)

Install: `pnpm dlx asta-ui@latest add avatar`. Import from `@/components/astabyte/avatar`. Page: https://ui.astabyte.com/avatar

## API

```tsx
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export type AvatarStatus = "online" | "away" | "busy" | "offline";

export const initials

export const avatarFill

export interface AvatarProps {
  name: string;
  /** Image URL. Falls back to initials if missing or it fails to load. */
  src?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  /** `circle` (default) or a soft `square` for teams and workspaces. */
  shape?: "circle" | "square";
  className?: string;
}

export function Avatar({ name, src, size = "md", status, shape = "circle", className }: AvatarProps)

export function AvatarGroup({ people, max = 4, size = "md", children }: { people: { name: string; src?: string }[]; max?: number; size?: AvatarSize; children?: ReactNode })
```

## Example

```tsx
"use client";

import { Avatar, AvatarGroup } from "@/components/astabyte/avatar";

// A tiny inline image, so the demo needs no network.
const PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dfe5fb"/><circle cx="32" cy="26" r="11" fill="#2f54eb"/><path d="M12 64c2-14 10-20 20-20s18 6 20 20z" fill="#2f54eb"/></svg>`,
  );

const TEAM = [
  { name: "Maya Putri" },
  { name: "Rizky Ananda", src: PHOTO },
  { name: "Lena Ortiz" },
  { name: "Kenji Sato" },
  { name: "Sara Bloom" },
  { name: "Omar Haddad" },
  { name: "Ines Duarte" },
];

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
    <span className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-wider text-mute">{label}</span>
    <div className="flex flex-wrap items-center gap-3">{children}</div>
  </div>
);

export default function AvatarDemo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex flex-col gap-7">
        <Row label="Size">
          <Avatar name="Maya Putri" size="xs" />
          <Avatar name="Maya Putri" size="sm" />
          <Avatar name="Maya Putri" size="md" />
          <Avatar name="Maya Putri" size="lg" />
          <Avatar name="Maya Putri" size="xl" />
        </Row>
        <Row label="Fallback">
          <Avatar name="Rizky Ananda" src={PHOTO} size="lg" />
          <Avatar name="Lena Ortiz" size="lg" />
          <Avatar name="Kenji Sato" size="lg" />
          <Avatar name="Broken Image" src="/missing.png" size="lg" />
          <Avatar name="Astabyte" shape="square" size="lg" />
        </Row>
        <Row label="Status">
          <Avatar name="Sara Bloom" status="online" size="lg" />
          <Avatar name="Omar Haddad" status="away" size="lg" />
          <Avatar name="Ines Duarte" status="busy" size="lg" />
          <Avatar name="Kenji Sato" status="offline" size="lg" />
        </Row>
        <Row label="Group">
          <AvatarGroup people={TEAM} max={4}>
            <span className="ml-3 text-[13px] text-mute">Hover to fan out</span>
          </AvatarGroup>
        </Row>
      </div>
    </div>
  );
}
```
