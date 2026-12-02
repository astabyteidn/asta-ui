"use client";

import { useState } from "react";
import { IconToolbar } from "@/components/kit/variants/button-aui-068";

const icon = (d: string, w = 1.6) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const NOTES: Record<string, string> = {
  undo: "Undid the last change.",
  redo: "Redid the change.",
  link: "Link added to “rupiah balance”.",
  list: "Turned the paragraph into a list.",
  quote: "Turned the paragraph into a quote.",
};

export default function Demo() {
  const [pressed, setPressed] = useState<string[]>(["bold"]);
  const [note, setNote] = useState("");
  const has = (id: string) => pressed.includes(id);

  return (
    <div className="flex min-h-[400px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="border-b border-line px-4 pb-3 pt-12">
          <IconToolbar
            label="Formatting"
            pressed={pressed}
            onPressedChange={setPressed}
            onAction={(id) => setNote(NOTES[id] ?? "")}
            groups={[
              [
                { id: "bold", label: "Bold", kbd: "⌘B", toggle: true, icon: icon("M4.5 2.5h4.25a2.75 2.75 0 0 1 0 5.5H4.5zM4.5 8h5a2.75 2.75 0 0 1 0 5.5h-5z", 1.9) },
                { id: "italic", label: "Italic", kbd: "⌘I", toggle: true, icon: icon("M10 2.5H6.5M9.5 13.5H6M9 2.5l-2 11") },
                { id: "underline", label: "Underline", kbd: "⌘U", toggle: true, icon: icon("M4.5 2.5V7a3.5 3.5 0 0 0 7 0V2.5M3.5 13.5h9") },
              ],
              [
                { id: "list", label: "Bulleted list", icon: icon("M6 4h7.5M6 8h7.5M6 12h7.5M2.75 4h.01M2.75 8h.01M2.75 12h.01", 1.8) },
                { id: "quote", label: "Quote", icon: icon("M3 4.5h4v4H3zM3 8.5c0 2 1 3 2.5 3.5M9 4.5h4v4H9zM9 8.5c0 2 1 3 2.5 3.5") },
                { id: "link", label: "Link", kbd: "⌘K", icon: icon("M7 9a3 3 0 0 0 4.24.06l2-2a3 3 0 0 0-4.24-4.24l-.75.75M9 7a3 3 0 0 0-4.24-.06l-2 2a3 3 0 0 0 4.24 4.24l.75-.75") },
              ],
              [
                { id: "undo", label: "Undo", kbd: "⌘Z", icon: icon("M5.5 3 2.5 6l3 3M2.5 6h7a4 4 0 0 1 0 8H7") },
                { id: "redo", label: "Redo", kbd: "⇧⌘Z", disabled: true, icon: icon("M10.5 3l3 3-3 3M13.5 6h-7a4 4 0 0 0 0 8H9") },
              ],
            ]}
          />
        </div>
        <div className="p-5">
          <p className="text-[12.5px] text-mute">Changelog · draft</p>
          <p className={["mt-2 text-[15px] leading-relaxed text-ink", has("bold") && "font-semibold", has("italic") && "italic", has("underline") && "underline decoration-brand underline-offset-4"].filter(Boolean).join(" ")}>
            Top up once and pay for every model from one rupiah balance.
          </p>
          <p className="mt-2 text-[14px] leading-relaxed text-mute">The toggles style the line above and stay pressed while they apply.</p>
          <p className="mt-3 min-h-[20px] text-[12.5px] text-mute" aria-live="polite">
            {note}
          </p>
        </div>
      </div>
    </div>
  );
}
