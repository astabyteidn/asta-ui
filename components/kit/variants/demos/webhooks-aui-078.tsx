"use client";

import { useState } from "react";
import { WebhookEndpointForm, type EndpointDraft } from "@/components/kit/variants/webhooks-aui-078";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// A taken URL fails on the server, everything else goes through.
const create = async (d: EndpointDraft) => {
  await wait(900);
  if (d.url.includes("taken")) throw new Error("This URL already receives events from another endpoint. Use a different path.");
  return { secret: "whsec_9f2Kq7rT1xLm4Vb8nP3c" };
};

const test = async (d: EndpointDraft) => {
  await wait(1000);
  return d.url.includes("staging") ? { status: 401, durationMs: 212 } : { status: 200, durationMs: 164 };
};

export default function Demo() {
  const [key, setKey] = useState(0);
  const [closed, setClosed] = useState(false);
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      {closed ? (
        <div className="text-center">
          <p className="text-[14px] text-ink">Back on the webhooks page.</p>
          <button
            type="button"
            onClick={() => {
              setClosed(false);
              setKey((k) => k + 1);
            }}
            className="mt-3 h-9 rounded-[8px] bg-ink px-4 text-[13.5px] font-medium text-paper outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Add another endpoint
          </button>
        </div>
      ) : (
        <WebhookEndpointForm key={key} defaultUrl="https://api.astabyte.com/hooks/billing" onCreate={create} onTest={test} onClose={() => setClosed(true)} />
      )}
    </div>
  );
}
