# Audit log (`audit-log`)

Install: `pnpm dlx asta-ui@latest add audit-log`. Import from `@/components/astabyte/audit-log`. Page: https://ui.astabyte.com/audit-log

## API

```tsx
export type AuditCategory = "members" | "billing" | "security" | "api";

export type AuditRange = "24h" | "7d" | "30d";

export interface AuditActor {
  name: string;
  email?: string;
  /** Photo URL. Initials show without one. */
  avatar?: string;
  /** "api" (a key) and "system" get an icon instead of initials. */
  kind?: "user" | "api" | "system";
}

export interface AuditChange {
  field: string;
  /** null or empty means the field had no value. */
  before?: string | null;
  after?: string | null;
}

export interface AuditEvent {
  id: string;
  at: Date;
  actor: AuditActor;
  category: AuditCategory;
  /** The verb phrase after the actor, e.g. "changed the role of". */
  action: string;
  /** What it acted on, shown in bold, e.g. "Bima Saputra". */
  target?: string;
  /** The rest of the sentence, e.g. "to Admin". */
  detail?: string;
  ip?: string;
  location?: string;
  changes?: AuditChange[];
}

export interface AuditFilters {
  query: string;
  /** Actor name, or null for everyone. */
  actor: string | null;
  /** Empty means every type. */
  categories: AuditCategory[];
  range: AuditRange;
}

export interface AuditLogProps {
  /** Pass a new array to add events: the new ones slide in at the top. */
  defaultEvents?: AuditEvent[];
  /** Fetch the next, older page. Reject to show an inline retry. */
  onLoadMore?: () => Promise<{ events: AuditEvent[]; hasMore?: boolean }> | { events: AuditEvent[]; hasMore?: boolean };
  /** Whether an older page exists. */
  hasMore?: boolean;
  /** Gets the matching events. Leave out to download a CSV file. */
  onExport?: (events: AuditEvent[], filters: AuditFilters) => void | Promise<void>;
  /** For server-side filtering. Loaded events filter locally too. */
  onFiltersChange?: (filters: AuditFilters) => void;
  defaultRange?: AuditRange;
  /** Shows placeholder rows in the final layout. */
  loading?: boolean;
  /** Load error, shown instead of the list. */
  error?: string | null;
  onRetry?: () => void;
  /** Height of the scrolling list. null lets the page scroll. */
  maxHeight?: number | string | null;
  /** Override "now" for relative times and ranges. */
  now?: Date;
  title?: string;
  description?: ReactNode;
  className?: string;
}

export function auditToCsv(events: AuditEvent[])

export function AuditLog({
  defaultEvents = NONE,
  onLoadMore,
  hasMore: hasMoreProp = false,
  onExport,
  onFiltersChange,
  defaultRange = "30d",
  loading,
  error,
  onRetry,
  maxHeight = 560,
  now: nowProp,
  title = "Audit log",
  description = "Everything people, keys and automations changed in this workspace.",
  className,
}: AuditLogProps)
```

## Example

```tsx
"use client";

import { useEffect, useState } from "react";
import { AuditLog, type AuditActor, type AuditEvent } from "@/components/astabyte/audit-log";
import { SegmentedControl } from "@/components/astabyte/segmented-control";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const ago = (ms: number) => new Date(Date.now() - ms);

const RINA: AuditActor = { name: "Rina Hartono", email: "rina@astabyte.com" };
const BIMA: AuditActor = { name: "Bima Saputra", email: "bima@astabyte.com" };
const DEWI: AuditActor = { name: "Dewi Lestari", email: "dewi@astabyte.com" };
const ARIEF: AuditActor = { name: "Arief Nugroho", email: "arief@astabyte.com" };
const CI: AuditActor = { name: "Deploy key ak_live_…9f2c", kind: "api" };
const AUTO: AuditActor = { name: "Astabyte", kind: "system" };

const JKT = { ip: "103.28.14.9", location: "Jakarta, ID" };
const BDG = { ip: "182.253.40.17", location: "Bandung, ID" };
const SBY = { ip: "36.71.122.5", location: "Surabaya, ID" };
const SIN = { ip: "13.229.188.60", location: "Singapore, SG" };

const EVENTS: AuditEvent[] = [
  { id: "evt_01JF8Q2M7Z", at: ago(4 * MIN), actor: RINA, category: "members", action: "changed the role of", target: "Bima Saputra", detail: "to Admin", ...JKT, changes: [{ field: "Role", before: "Member", after: "Admin" }] },
  { id: "evt_01JF8PZK3D", at: ago(38 * MIN), actor: CI, category: "api", action: "rotated the webhook secret for", target: "Production", ...SIN, changes: [{ field: "Secret", before: "whsec_…41ab", after: "whsec_…9e07" }] },
  { id: "evt_01JF8NB1QX", at: ago(2 * HOUR), actor: DEWI, category: "billing", action: "updated the billing email to", target: "finance@astabyte.com", ...BDG, changes: [{ field: "Billing email", before: "dewi@astabyte.com", after: "finance@astabyte.com" }] },
  { id: "evt_01JF8K6T2W", at: ago(5 * HOUR), actor: BIMA, category: "security", action: "turned on two-step sign-in for", target: "the workspace", ...JKT, changes: [{ field: "Two-step sign-in", before: "Optional", after: "Required" }] },
  { id: "evt_01JF7Y8R0E", at: ago(DAY + 3 * HOUR), actor: RINA, category: "members", action: "invited", target: "Sari Wulandari", detail: "as Viewer", ...JKT, changes: [{ field: "Email", before: null, after: "sari@astabyte.com" }, { field: "Role", before: null, after: "Viewer" }] },
  { id: "evt_01JF7W4C9H", at: ago(DAY + 6 * HOUR), actor: ARIEF, category: "api", action: "created the API key", target: "Analytics export", detail: "with read-only access", ...SBY, changes: [{ field: "Scopes", before: null, after: "projects:read, billing:read" }, { field: "Expires", before: null, after: "In 90 days" }] },
  { id: "evt_01JF7T0P5K", at: ago(DAY + 9 * HOUR), actor: AUTO, category: "billing", action: "charged", target: "Rp 1.450.000", detail: "for the Growth plan" },
  { id: "evt_01JF6M3S8B", at: ago(2 * DAY + 2 * HOUR), actor: DEWI, category: "billing", action: "changed the plan from Starter to", target: "Growth", ...BDG, changes: [{ field: "Plan", before: "Starter", after: "Growth" }, { field: "Seats", before: "5", after: "15" }] },
  { id: "evt_01JF6J7N1C", at: ago(2 * DAY + 7 * HOUR), actor: BIMA, category: "security", action: "signed in from a new device in", target: "Surabaya", ...SBY },
  {
    id: "evt_01JF5D9V4R",
    at: ago(3 * DAY + 4 * HOUR),
    actor: RINA,
    category: "security",
    action: "limited sign-in for the whole workspace to the company single sign-on provider and removed password sign-in for",
    target: "all 14 members",
    ...JKT,
    changes: [
      { field: "Sign-in methods", before: "Password, Google", after: "Single sign-on" },
      { field: "Session length", before: "30 days", after: "12 hours" },
    ],
  },
  { id: "evt_01JF4A2L6Y", at: ago(4 * DAY + 1 * HOUR), actor: ARIEF, category: "members", action: "removed", target: "Yoga Pratama", detail: "from the workspace", ...SBY, changes: [{ field: "Role", before: "Member", after: null }] },
  { id: "evt_01JF3X5F3T", at: ago(5 * DAY + 5 * HOUR), actor: CI, category: "api", action: "revoked the API key", target: "Old staging", ...SIN, changes: [{ field: "Status", before: "Active", after: "Revoked" }] },
];

const OLDER: AuditEvent[] = [
  { id: "evt_01JF1R8D2N", at: ago(8 * DAY), actor: DEWI, category: "billing", action: "downloaded invoice", target: "INV-2026-0112", ...BDG },
  { id: "evt_01JF0Q4H7M", at: ago(9 * DAY + 3 * HOUR), actor: RINA, category: "members", action: "changed the role of", target: "Dewi Lestari", detail: "to Billing admin", ...JKT, changes: [{ field: "Role", before: "Member", after: "Billing admin" }] },
  { id: "evt_01JEZP1B5S", at: ago(11 * DAY), actor: BIMA, category: "security", action: "reset the password for", target: "Arief Nugroho", ...JKT },
  { id: "evt_01JEYN6K8A", at: ago(13 * DAY + 6 * HOUR), actor: ARIEF, category: "api", action: "changed the rate limit of", target: "Deploy key", ...SBY, changes: [{ field: "Requests per minute", before: "600", after: "1,200" }] },
  { id: "evt_01JEXM3E0G", at: ago(17 * DAY), actor: AUTO, category: "billing", action: "renewed", target: "the Starter plan", detail: "for another month" },
];

// Pretend server: the first page of older activity loads, the next one says there is nothing left.
let page = 0;
async function loadMore() {
  await new Promise((r) => setTimeout(r, 900));
  page += 1;
  return page === 1 ? { events: OLDER, hasMore: true } : { events: [], hasMore: false };
}

// Arrives while you look at the log.
const liveEvent = (): AuditEvent => ({ id: "evt_01JFA7C3VX", at: new Date(), actor: BIMA, category: "members", action: "changed the role of", target: "Dewi Lestari", detail: "to Admin", ...JKT, changes: [{ field: "Role", before: "Billing admin", after: "Admin" }] });

const NONE: AuditEvent[] = [];
const VIEWS = ["Log", "Empty", "Loading", "Error"] as const;

export default function AuditLogDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Log");
  const [events, setEvents] = useState(EVENTS);

  useEffect(() => {
    const t = setTimeout(() => setEvents([liveEvent(), ...EVENTS]), 2600);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex min-h-[640px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <AuditLog
        key={view}
        defaultEvents={view === "Log" ? events : NONE}
        hasMore={view === "Log"}
        onLoadMore={loadMore}
        loading={view === "Loading"}
        error={view === "Error" ? "Couldn't load the audit log" : null}
        onRetry={() => setView("Log")}
        maxHeight={520}
        className="max-w-[880px]"
      />
      <SegmentedControl
        size="sm"
        label="Preview state"
        segments={VIEWS.map((v) => ({ value: v, label: v }))}
        value={view}
        onChange={(v) => {
          page = 0;
          setView(v as typeof view);
        }}
      />
    </div>
  );
}
```
