"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { ReleaseSpotlight, type SpotlightSlide } from "@/components/kit/variants/whats-new-aui-085";

const card =
  "rounded-[10px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]";

const Views = () => (
  <div className="flex h-full items-center justify-center p-6">
    <div className={`${card} w-[80%] p-3`}>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate rounded-[5px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 text-[10.5px] font-medium leading-5 text-brand">View · Overdue invoices</span>
        <span className="flex shrink-0 -space-x-1.5">
          {["NA", "RP", "DA"].map((n) => (
            <span key={n} className="grid h-5 w-5 place-items-center rounded-full bg-paper-2 text-[8px] font-medium text-ink-2 shadow-[0_0_0_2px_var(--color-paper)]">
              {n}
            </span>
          ))}
        </span>
      </div>
      {[
        ["INV-2041 · Toko Naboe", "Rp 1.240.000"],
        ["INV-2038 · Kopi Ruang", "Rp 860.000"],
        ["INV-2027 · Studio Rani", "Rp 2.150.000"],
      ].map(([t, v]) => (
        <div key={t} className="mt-2 flex items-center justify-between gap-3 text-[10.5px]">
          <span className="truncate text-ink-2">{t}</span>
          <span className="whitespace-nowrap font-medium tabular-nums text-ink">{v}</span>
        </div>
      ))}
    </div>
  </div>
);

const Search = () => (
  <div className="flex h-full items-center justify-center p-6">
    <div className={`${card} w-[80%] overflow-hidden`}>
      <div className="flex items-center gap-2 border-b border-line px-3 py-2 text-[11px] text-ink">
        <svg viewBox="0 0 24 24" className="h-3 w-3 text-mute" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
          <circle cx="10.75" cy="10.75" r="6.75" />
          <path d="m15.75 15.75 4.75 4.75" />
        </svg>
        pricing
        <span className="h-3 w-px animate-pulse bg-brand motion-reduce:animate-none" />
        <span className="ml-auto rounded-[4px] bg-paper-2 px-1 text-[9px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">/</span>
      </div>
      <div className="p-1">
        {[
          ["Pricing page v3", "Website"],
          ["Yearly plans brief", "Docs"],
          ["Comment on pricing copy", "Rani Putri"],
        ].map(([t, m], i) => (
          <div key={t} className={`flex items-center justify-between gap-2 rounded-[6px] px-2 py-1.5 text-[10.5px] ${i === 0 ? "bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] text-ink" : "text-ink-2"}`}>
            <span className="truncate">{t}</span>
            <span className="shrink-0 text-[9.5px] text-mute">{m}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const Digest = () => (
  <div className="flex h-full items-center justify-center p-6">
    <div className={`${card} w-[72%] p-3`}>
      <p className="text-[10px] text-mute">Monday · Astabyte digest</p>
      <p className="mt-0.5 text-[11.5px] font-medium tracking-[-0.01em] text-ink">4 updates in 2 projects</p>
      <ul className="mt-2 space-y-1 text-[10px] text-ink-2">
        {["Dimas shipped Checkout v2", "Nadia left 3 comments", "Invoices view has 12 new rows"].map((t) => (
          <li key={t} className="flex items-center gap-1.5 truncate">
            <span aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-brand" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default function Demo() {
  // Open on first view as a preview, without pulling focus; a click opens it the real way.
  const [open, setOpen] = useState(true);
  const [clicked, setClicked] = useState(false);
  const [note, setNote] = useState("");

  const slides: SpotlightSlide[] = [
    { id: "views", tag: "New", title: "Shared views", body: "Save a filtered table as a view and share it. Everyone on the team sees the same rows.", visual: <Views />, action: { label: "Create a view", onClick: () => setNote("Opening Invoices to create a view.") } },
    { id: "search", tag: "Improved", title: "Search as you type", body: "Results show while you type, across projects, files and comments. Press / anywhere to start.", visual: <Search /> },
    { id: "digest", tag: "New", title: "A Monday digest", body: "One email a week with what changed in the projects you follow. Turn it off in Settings.", visual: <Digest /> },
  ];

  return (
    <div className="relative flex min-h-[560px] w-full items-center justify-center overflow-hidden p-5 sm:p-8">
      <div className="flex w-full max-w-[520px] flex-col items-center gap-3 text-center">
        <p className="text-[13px] text-mute">Astabyte 2.4 shipped on 2 December.</p>
        <Button
          size="sm"
          onClick={() => {
            setNote("");
            setClicked(true);
            setOpen(true);
          }}
        >
          Show what’s new
        </Button>
        <p className="min-h-[18px] text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
      <ReleaseSpotlight
        contained
        autoFocus={clicked}
        open={open}
        release="Astabyte 2.4"
        slides={slides}
        onClose={() => setOpen(false)}
        onFinish={() => {
          setOpen(false);
          setNote("You’re on Astabyte 2.4.");
        }}
      />
    </div>
  );
}
