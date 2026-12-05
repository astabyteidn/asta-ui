# Webhooks (`webhooks`)

Install: `pnpm dlx asta-ui@latest add webhooks`. Import from `@/components/astabyte/webhooks`. Page: https://ui.astabyte.com/webhooks

## API

```tsx
export interface WebhookEndpoint {
  id: string;
  url: string;
  description?: string;
  events: string[];
  enabled: boolean;
  /** Recent deliveries keep failing. Shown as "Failing" while enabled. */
  failing?: boolean;
  /** Share of 2xx answers in the last 24 h, 0–100. null when nothing was sent. */
  successRate: number | null;
  /** Signing secret, e.g. "whsec_…". */
  secret: string;
}

export interface WebhookDelivery {
  id: string;
  event: string;
  /** HTTP status code. null when the server never answered. */
  status: number | null;
  durationMs: number;
  at: Date;
}

export interface WebhookEventGroup {
  /** Prefix, e.g. "invoice". */
  name: string;
  label: string;
  events: string[];
}

export interface NewWebhook {
  url: string;
  events: string[];
  description: string;
}

export type WebhookStatus = "enabled" | "disabled" | "failing";

export interface WebhooksProps {
  defaultEndpoints?: WebhookEndpoint[];
  /** Recent deliveries per endpoint id, newest first. */
  defaultDeliveries?: Record<string, WebhookDelivery[]>;
  defaultSelectedId?: string;
  eventGroups?: WebhookEventGroup[];
  /** Create the endpoint on your server and return it. Reject to show an error. */
  onCreate?: (input: NewWebhook) => Maybe<WebhookEndpoint>;
  /** Reject to put the switch back. */
  onToggle?: (id: string, enabled: boolean) => Maybe<void>;
  /** Send a test event and return the delivery. Reject when it couldn't be sent. */
  onTest?: (id: string) => Maybe<WebhookDelivery>;
  /** Resend a failed delivery and return the new attempt. */
  onRetry?: (endpointId: string, deliveryId: string) => Maybe<WebhookDelivery>;
  /** Reject to keep the endpoint and show an error. */
  onDelete?: (id: string) => Maybe<void>;
  /** Shows placeholder rows in the final layout. */
  loading?: boolean;
  /** Load error, shown instead of the list. */
  error?: string | null;
  onReload?: () => void;
  /** Override "now" for relative times. */
  now?: Date;
  title?: string;
  description?: ReactNode;
  className?: string;
}

export function Webhooks({
  defaultEndpoints = [],
  defaultDeliveries = {},
  defaultSelectedId,
  eventGroups = DEFAULT_GROUPS,
  onCreate = demoCreate,
  onToggle,
  onTest,
  onRetry,
  onDelete,
  loading,
  error,
  onReload,
  now: nowProp,
  title = "Webhooks",
  description = "Send events to your servers as they happen. Every request is signed, so you can check it came from Astabyte.",
  className,
}: WebhooksProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Webhooks, type WebhookDelivery, type WebhookEndpoint } from "@/components/astabyte/webhooks";

const MIN = 60_000;
const ago = (m: number) => new Date(Date.now() - m * MIN);

const ENDPOINTS: WebhookEndpoint[] = [
  { id: "we1", url: "https://api.astabyte.com/hooks/billing", description: "Billing service", events: ["invoice.created", "invoice.paid", "invoice.payment_failed"], enabled: true, successRate: 99.6, secret: "whsec_4Jt8pQx2LmV9cR7eWn3s3f9a" },
  { id: "we2", url: "https://ops.astabyte.dev/webhooks/deploys/production-eu-west-and-us-east", description: "Deploy notifier for the on-call channel", events: ["deploy.started", "deploy.succeeded", "deploy.failed"], enabled: true, failing: true, successRate: 61.2, secret: "whsec_Zk2nB7yHq4tUa8Dm1Gx5c0e4" },
  { id: "we3", url: "https://crm.astabyte.io/inbound/members", events: ["member.joined", "member.removed"], enabled: false, successRate: null, secret: "whsec_Rp6wE1vKs9jFh3Ly7Nb2d81b" },
];

const DELIVERIES: Record<string, WebhookDelivery[]> = {
  we1: [
    { id: "d11", event: "invoice.paid", status: 200, durationMs: 142, at: ago(4) },
    { id: "d12", event: "invoice.created", status: 200, durationMs: 188, at: ago(26) },
    { id: "d13", event: "invoice.payment_failed", status: 503, durationMs: 3012, at: ago(95) },
    { id: "d14", event: "invoice.created", status: 200, durationMs: 121, at: ago(310) },
  ],
  we2: [
    { id: "d21", event: "deploy.failed", status: 500, durationMs: 864, at: ago(2) },
    { id: "d22", event: "deploy.started", status: null, durationMs: 10_000, at: ago(18) },
    { id: "d23", event: "deploy.succeeded", status: 200, durationMs: 230, at: ago(64) },
    { id: "d24", event: "deploy.started", status: 404, durationMs: 97, at: ago(180) },
  ],
};

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tries = new Map<string, number>();

// Pretend server. The failing endpoint answers 500 on the first retry and 200 on the next.
async function retry(endpointId: string, deliveryId: string, event: string): Promise<WebhookDelivery> {
  await wait(900);
  const n = (tries.get(deliveryId) ?? 0) + 1;
  tries.set(deliveryId, n);
  const fail = endpointId === "we2" && n === 1;
  return { id: deliveryId, event, status: fail ? 500 : 200, durationMs: fail ? 912 : 156, at: new Date() };
}

const VIEWS = ["Endpoints", "Empty", "Loading", "Error"] as const;

export default function WebhooksDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Endpoints");
  const find = (eid: string, did: string) => DELIVERIES[eid]?.find((d) => d.id === did)?.event ?? "invoice.paid";

  return (
    <div className="flex min-h-[640px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <Webhooks
        key={view}
        defaultEndpoints={view === "Endpoints" ? ENDPOINTS : []}
        defaultDeliveries={DELIVERIES}
        loading={view === "Loading"}
        error={view === "Error" ? "Couldn't load your webhook endpoints" : null}
        onReload={() => setView("Endpoints")}
        onToggle={() => wait(300)}
        onTest={async (eid) => {
          await wait(900);
          const failing = eid === "we2";
          return { id: `t${Date.now()}`, event: "test.ping", status: failing ? 502 : 200, durationMs: failing ? 1204 : 118, at: new Date() };
        }}
        onRetry={(eid, did) => retry(eid, did, find(eid, did))}
        onDelete={() => wait(500)}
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
