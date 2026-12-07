"use client";

import { useState } from "react";
import { RequestTiming, type TimingPhase } from "@/components/kit/variants/trace-waterfall-aui-239";

const REQUESTS: { id: string; method: string; url: string; status: number; size: string; source: string; phases: TimingPhase[] }[] = [
  {
    id: "invoices",
    method: "GET",
    url: "https://api.astabyte.com/v2/invoices?status=open",
    status: 200,
    size: "48.2 kB",
    source: "Server",
    phases: [
      { name: "Queued", start: 0, duration: 4, group: "Resource scheduling", hint: "Waiting for a free connection in the browser." },
      { name: "DNS lookup", start: 4, duration: 18, group: "Connection", hint: "Resolving the host to an IP address." },
      { name: "Initial connection", start: 22, duration: 26, group: "Connection", hint: "Opening the TCP connection." },
      { name: "TLS handshake", start: 30, duration: 18, group: "Connection", hint: "Agreeing on encryption." },
      { name: "Request sent", start: 48, duration: 1, group: "Request and response" },
      { name: "Waiting for server", start: 49, duration: 212, group: "Request and response", hint: "Time to first byte." },
      { name: "Content download", start: 261, duration: 37, group: "Request and response" },
    ],
  },
  {
    id: "upload",
    method: "POST",
    url: "https://api.astabyte.com/v2/files/upload",
    status: 201,
    size: "2.4 MB",
    source: "Server",
    phases: [
      { name: "Queued", start: 0, duration: 2, group: "Resource scheduling" },
      { name: "Request sent", start: 2, duration: 640, group: "Request and response", hint: "Uploading a 2.4 MB file." },
      { name: "Waiting for server", start: 642, duration: 96, group: "Request and response", hint: "Time to first byte." },
      { name: "Content download", start: 738, duration: 6, group: "Request and response" },
    ],
  },
  {
    id: "cold",
    method: "GET",
    url: "https://eu.astabyte.com/v2/me",
    status: 503,
    size: "0.4 kB",
    source: "Server",
    phases: [
      { name: "Queued", start: 0, duration: 3, group: "Resource scheduling" },
      { name: "DNS lookup", start: 3, duration: 142, group: "Connection", hint: "A cold DNS cache for a new region." },
      { name: "Initial connection", start: 145, duration: 210, group: "Connection", hint: "A far-away server: the round trip is long." },
      { name: "TLS handshake", start: 240, duration: 115, group: "Connection" },
      { name: "Waiting for server", start: 355, duration: 88, group: "Request and response" },
      { name: "Content download", start: 443, duration: 2, group: "Request and response" },
    ],
  },
];

export default function Demo() {
  const [sel, setSel] = useState(0);
  const r = REQUESTS[sel];

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <div role="group" aria-label="Request" className="flex max-w-full gap-1 overflow-x-auto rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {REQUESTS.map((q, i) => (
          <button
            key={q.id}
            type="button"
            aria-pressed={i === sel}
            onClick={() => setSel(i)}
            className="shrink-0 rounded-[7px] px-2.5 py-1.5 font-mono text-[12px] text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
          >
            {q.method} {new URL(q.url).pathname.split("/").pop()}
          </button>
        ))}
      </div>
      <RequestTiming key={r.id} method={r.method} url={r.url} status={r.status} size={r.size} source={r.source} phases={r.phases} />
    </div>
  );
}
