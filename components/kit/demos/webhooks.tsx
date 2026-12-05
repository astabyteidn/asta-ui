"use client";

import { useState } from "react";
import { Webhooks, type WebhookDelivery, type WebhookEndpoint } from "@/components/kit/webhooks";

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
