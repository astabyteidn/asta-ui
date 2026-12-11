# Notification center (`notification-center`)

Install: `pnpm dlx asta-ui@latest add notification-center`. Import from `@/components/astabyte/notification-center`. Page: https://ui.astabyte.com/notification-center

## API

```tsx
export interface NotificationEntry {
  id: string;
  title: string;
  body?: string;
  time: Date;
  read?: boolean;
  /** Who did it. Shows their avatar; without it a neutral bell is shown. */
  actor?: { name: string; src?: string };
}

export interface NotificationCenterProps {
  /** Controlled list. Pass with `onNotificationsChange`. */
  notifications?: NotificationEntry[];
  defaultNotifications?: NotificationEntry[];
  onNotificationsChange?: (notifications: NotificationEntry[]) => void;
  /** Called when a notification is clicked. It's marked read first. */
  onOpenItem?: (notification: NotificationEntry) => void;
  /** Override "now" for grouping and relative times. */
  now?: Date;
  locale?: string;
  align?: PopoverAlign;
  label?: string;
  className?: string;
}

export function NotificationCenter({
  notifications,
  defaultNotifications = [],
  onNotificationsChange,
  onOpenItem,
  now: nowProp,
  locale,
  align = "end",
  label = "Notifications",
  className,
}: NotificationCenterProps)
```

## Example

```tsx
"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/astabyte/avatar";
import { Badge } from "@/components/astabyte/badge";
import { Button } from "@/components/astabyte/button";
import { NotificationCenter, type NotificationEntry } from "@/components/astabyte/notification-center";

const ago = (min: number) => new Date(Date.now() - min * 60_000);

const START: NotificationEntry[] = [
  { id: "n1", title: "Sekar Ayu commented on Pricing page v3", body: "Can we try the annual toggle above the cards?", time: ago(4), actor: { name: "Sekar Ayu" } },
  { id: "n2", title: "Dimas Arya assigned you Invoice PDF layout", time: ago(52), actor: { name: "Dimas Arya" } },
  { id: "n3", title: "Export finished", body: "orders-november.csv is ready to download.", time: ago(180) },
  { id: "n4", title: "Rani Pratama mentioned you in Weekly sync", body: "Let's ship the onboarding email on Thursday.", time: ago(60 * 26), actor: { name: "Rani Pratama" }, read: true },
  { id: "n5", title: "Your trial ends in 7 days", time: ago(60 * 30), read: true },
  { id: "n6", title: "Bayu Nugroho joined the workspace", time: ago(60 * 74), actor: { name: "Bayu Nugroho" }, read: true },
];

const INCOMING: Omit<NotificationEntry, "id" | "time">[] = [
  { title: "Laras Wening replied to your comment", body: "Agreed, the toggle reads better up top.", actor: { name: "Laras Wening" } },
  { title: "Deploy finished", body: "Production is on build 2.4.1." },
  { title: "Dimas Arya moved Audit empty states to Done", actor: { name: "Dimas Arya" } },
];

const PROJECTS = [
  { name: "Pricing page v3", note: "Due Thursday", who: "Sekar Ayu", status: "In review", tone: "accent" },
  { name: "Invoice PDF layout", note: "Due Friday", who: "Dimas Arya", status: "In progress", tone: "neutral" },
  { name: "Onboarding email", note: "Sent to 2,140 people", who: "Laras Wening", status: "Live", tone: "neutral" },
] as const;

export default function NotificationCenterDemo() {
  const [items, setItems] = useState(START);
  const [n, setN] = useState(0);

  const receive = () => {
    setItems((all) => [{ ...INCOMING[n % INCOMING.length], id: `new-${n}`, time: new Date() }, ...all]);
    setN((x) => x + 1);
  };

  // One arrives on its own, so you see the bell ring.
  useEffect(() => {
    const t = setTimeout(() => {
      setItems((all) => [{ ...INCOMING[2], id: "hello", time: new Date() }, ...all]);
    }, 1600);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[600px] overflow-hidden rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <header className="flex h-14 items-center gap-2.5 border-b border-ink/8 pl-4 pr-3">
          <Avatar name="Astabyte" shape="square" size="xs" />
          <p className="mr-auto truncate text-[14px] font-medium tracking-[-0.01em] text-ink">Astabyte Studio</p>
          <NotificationCenter notifications={items} onNotificationsChange={setItems} />
          <Avatar name="Rani Pratama" size="sm" className="ml-1" />
        </header>
        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <div>
              <h3 className="text-[17px] font-medium tracking-[-0.02em] text-ink">Good morning, Rani</h3>
              <p className="mt-0.5 text-[13.5px] text-mute">Two projects are due this week.</p>
            </div>
            <Button variant="accent" size="sm" onClick={receive}>
              Send a test alert
            </Button>
          </div>
          <ul className="mt-4 divide-y divide-ink/8">
            {PROJECTS.map((p) => (
              <li key={p.name} className="flex items-center gap-3 py-3 last:pb-0">
                <Avatar name={p.who} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{p.name}</p>
                  <p className="truncate text-[12.5px] text-mute">{p.note}</p>
                </div>
                <Badge size="sm" tone={p.tone}>
                  {p.status}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
```
