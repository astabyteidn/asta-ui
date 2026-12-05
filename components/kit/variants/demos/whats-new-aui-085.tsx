"use client";

import { useState } from "react";
import { ReleaseSpotlight, type SpotlightSlide } from "@/components/kit/variants/whats-new-aui-085";

const card = "rounded-[10px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_14px_30px_-18px_rgb(0_0_0/0.35)]";
const bar = (w: string, strong = false) => <span className={`block h-1.5 rounded-full ${strong ? "bg-[color-mix(in_srgb,var(--color-ink)_30%,transparent)]" : "bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]"}`} style={{ width: w }} />;

const Views = () => (
  <div className="flex h-full items-center justify-center p-6">
    <div className={`${card} w-[78%] p-3`}>
      <div className="flex items-center justify-between">
        <span className="rounded-[5px] bg-brand/10 px-1.5 text-[10.5px] font-medium leading-5 text-brand">View · Overdue invoices</span>
        <span className="flex -space-x-1.5">
          {["NA", "RP", "DA"].map((n) => (
            <span key={n} className="grid h-5 w-5 place-items-center rounded-full bg-paper-2 text-[8px] font-medium text-ink-2 ring-2 ring-paper">
              {n}
            </span>
          ))}
        </span>
      </div>
      {["62%", "48%", "56%"].map((w, i) => (
        <div key={i} className="mt-2.5 flex items-center justify-between gap-3">
          {bar(w)}
          <span className="text-[10px] tabular-nums text-mute">Rp {(i + 2) * 640}k</span>
        </div>
      ))}
    </div>
  </div>
);

const Search = () => (
  <div className="flex h-full items-center justify-center p-6">
    <div className={`${card} w-[78%] overflow-hidden`}>
      <div className="flex items-center gap-2 border-b border-line px-3 py-2 text-[11px] text-ink">
        <svg viewBox="0 0 16 16" className="h-3 w-3 text-mute" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="7" cy="7" r="4.5" />
          <path d="m10.5 10.5 3 3" />
        </svg>
        pricing
        <span className="h-3 w-px animate-pulse bg-brand motion-reduce:animate-none" />
      </div>
      {["Pricing page v3", "Yearly plans brief", "Comment: pricing copy"].map((t, i) => (
        <div key={t} className={`px-3 py-1.5 text-[10.5px] ${i === 0 ? "bg-brand/10 text-ink" : "text-ink-2"}`}>
          {t}
        </div>
      ))}
    </div>
  </div>
);

const Digest = () => (
  <div className="flex h-full items-center justify-center p-6">
    <div className={`${card} w-[70%] p-3`}>
      <p className="text-[10px] text-mute">Monday · Astabyte digest</p>
      <p className="mt-1 text-[11.5px] font-medium text-ink">4 updates in 2 projects</p>
      <div className="mt-2 space-y-1.5">
        {bar("90%", true)}
        {bar("70%")}
        {bar("80%")}
      </div>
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
        <button
          type="button"
          onClick={() => {
            setNote("");
            setClicked(true);
            setOpen(true);
          }}
          className="h-9 rounded-[8px] bg-ink px-3.5 text-[13px] font-medium text-paper outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          Show what’s new
        </button>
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
