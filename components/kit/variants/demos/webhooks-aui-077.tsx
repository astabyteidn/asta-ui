"use client";

import { WebhookDeliveryLog, type WebhookLogEntry } from "@/components/kit/variants/webhooks-aui-077";

const T0 = Date.UTC(2026, 11, 5, 9, 30);
let tries = 0;

// The first resend of a failed delivery fails again, the next one goes through.
const resend = (e: WebhookLogEntry) =>
  new Promise<WebhookLogEntry>((resolve) => {
    tries += 1;
    const good = tries % 2 === 0;
    setTimeout(
      () =>
        resolve({
          ...e,
          id: `${e.id}-r${tries}`,
          at: T0,
          attempt: (e.attempt ?? 1) + 1,
          status: good ? 200 : 503,
          durationMs: good ? 148 : 2310,
          response: good ? `{ "ok": true, "received": "${e.event}" }` : "Service Unavailable",
        }),
      1100,
    );
  });

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <WebhookDeliveryLog className="max-w-[680px]" onResend={resend} now={T0} />
    </div>
  );
}
