"use client";

import { useState } from "react";
import { ObjectDetails, type DetailSection } from "@/components/kit/variants/properties-panel-aui-200";

const FILES = [
  { name: "brand-kit-v4.zip", type: "application/zip", size: "18.4 MB", bytes: 19293184, when: "Today", id: "8f3a21c94be04d7a9e1f5b6c0d2e7a19" },
  { name: "pricing-mobile.png", type: "image/png", size: "412 KB", bytes: 421888, when: "Yesterday", id: "2c7e90b14fa34d18b6e2a5c9d3f0187e" },
  { name: "invoice-1042.pdf", type: "application/pdf", size: "96 KB", bytes: 98304, when: "Mon", id: "d41b6f2e08c94a7f93b5e1c0a6d7f248" },
];

const sectionsFor = (f: (typeof FILES)[number]): DetailSection[] => [
  {
    title: "Object",
    rows: [
      { label: "Key", value: `uploads/2026/12/${f.name}`, copy: true, mono: true },
      { label: "Object ID", value: `obj_${f.id}`, copy: true, mono: true, truncate: true },
      { label: "Size", value: `${f.size} (${f.bytes.toLocaleString("en-US")} bytes)` },
      { label: "Content type", value: f.type, mono: true },
    ],
  },
  {
    title: "Location",
    rows: [
      { label: "Bucket", value: "astabyte-assets", mono: true },
      { label: "Region", value: "Jakarta (ap-southeast-3)" },
      { label: "Public URL", value: `https://storage.astabyte.com/uploads/2026/12/${f.name}`, copy: true, mono: true, truncate: true, href: "#" },
    ],
  },
  {
    title: "Integrity",
    collapsed: true,
    rows: [
      { label: "ETag", value: f.id.split("").reverse().join(""), copy: true, mono: true, truncate: true },
      { label: "Created", value: "4 Dec 2026, 14:22 WIB" },
    ],
  },
];

export default function Demo() {
  const [sel, setSel] = useState(0);
  const [note, setNote] = useState("");
  const f = FILES[sel];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[720px] items-start gap-4 sm:grid-cols-[1fr_360px]">
        <div className="rounded-[14px] bg-paper p-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
          <p className="px-3 pb-1 pt-2 text-[12px] font-medium text-mute">astabyte-assets / uploads</p>
          <ul>
            {FILES.map((x, i) => (
              <li key={x.name}>
                <button
                  type="button"
                  aria-pressed={i === sel}
                  onClick={() => setSel(i)}
                  className="flex w-full items-center justify-between gap-3 rounded-[8px] px-3 py-2.5 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] font-medium text-ink">{x.name}</span>
                    <span className="block truncate text-[12px] text-mute">
                      {x.type} · {x.size}
                    </span>
                  </span>
                  <span className="shrink-0 text-[12px] text-mute">{x.when}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="min-h-[18px] px-3 pb-2 pt-1 text-[12px] text-ink-2" aria-live="polite">
            {note}
          </p>
        </div>
        <ObjectDetails
          key={f.name}
          name={f.name}
          meta={`${f.type} · ${f.size}`}
          sections={sectionsFor(f)}
          raw={{ key: `uploads/2026/12/${f.name}`, bucket: "astabyte-assets", size: f.bytes, contentType: f.type, metadata: { uploadedBy: "rani@astabyte.com" } }}
          onCopy={(label) => setNote(`${label} copied to the clipboard.`)}
          className="max-w-none"
        />
      </div>
    </div>
  );
}
