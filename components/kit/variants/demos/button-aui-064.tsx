"use client";

import { useState } from "react";
import { RaisedButton } from "@/components/kit/variants/button-aui-064";

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 12h16" />
    <path d="m14 6 6 6-6 6" />
  </svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M12 4v16" />
    <path d="M4 12h16" />
  </svg>
);
const Gear = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
    <path d="M13 8a5 5 0 0 0-.1-1l1.3-1-1.2-2-1.6.6a5 5 0 0 0-1.7-1L9.4 2H6.6l-.3 1.6a5 5 0 0 0-1.7 1L3 4 1.8 6l1.3 1a5 5 0 0 0 0 2l-1.3 1L3 12l1.6-.6a5 5 0 0 0 1.7 1l.3 1.6h2.8l.3-1.6a5 5 0 0 0 1.7-1L13 12l1.2-2-1.3-1c.1-.3.1-.7.1-1Z" />
  </svg>
);

const Label = ({ children }: { children: string }) => <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-mute">{children}</p>;

export default function Demo() {
  const [choice, setChoice] = useState<string | null>(null);

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] space-y-4">
        {/* A site header, the way the buttons sit at the top of a page. */}
        <div className="flex items-center justify-between gap-3 rounded-[12px] bg-paper px-4 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]">
          <span className="text-[15px] font-semibold tracking-[-0.03em] text-ink">Astabyte</span>
          <div className="flex items-center gap-2">
            <RaisedButton tone="ghost" size="sm" className="max-sm:hidden">
              Pricing
            </RaisedButton>
            <RaisedButton tone="outline" size="sm">
              Sign in
            </RaisedButton>
            <RaisedButton size="sm">Contact us</RaisedButton>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div className="space-y-3 rounded-[12px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]">
            <Label>Tones</Label>
            <div className="flex flex-wrap items-center gap-2.5">
              <RaisedButton iconRight={<Arrow />}>Start building</RaisedButton>
              <RaisedButton tone="dark">Read the docs</RaisedButton>
              <RaisedButton tone="outline" iconLeft={<Plus />}>
                New key
              </RaisedButton>
              <RaisedButton tone="outline" iconOnly aria-label="Settings">
                <Gear />
              </RaisedButton>
            </div>
            <Label>Sizes</Label>
            <div className="flex flex-wrap items-center gap-2.5">
              <RaisedButton size="sm">Small</RaisedButton>
              <RaisedButton>Medium</RaisedButton>
              <RaisedButton size="lg">Large</RaisedButton>
              <RaisedButton tone="outline" disabled>
                Disabled
              </RaisedButton>
            </div>
          </div>
          {/* The light tone is made for dark surfaces. */}
          <div className="flex flex-col justify-between gap-6 rounded-[12px] bg-ink p-4 text-paper sm:w-[170px]">
            <div>
              <p className="text-[14px] font-medium leading-snug">Astabyte on your phone</p>
              <p className="mt-1 text-[12.5px] leading-snug text-paper/70">Check usage and keys on the go.</p>
            </div>
            <RaisedButton tone="light" size="sm" className="self-start">
              Get the app
            </RaisedButton>
          </div>
        </div>

        {/* A cookie card: one quiet choice on the left, the pair of answers on the right. */}
        <div className="rounded-[12px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_12px_30px_-18px_rgb(0_0_0/0.3)]">
          <p className="text-[14px] font-medium text-ink">We value your privacy</p>
          <p className="mt-1 text-[13px] leading-relaxed text-mute">
            {choice ?? "We keep your language and sign-in in this browser. Visitor analytics run only if you allow them."}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <RaisedButton tone="outline" size="sm" onClick={() => setChoice("Pick what to allow in Settings at any time.")}>
              Settings
            </RaisedButton>
            <div className="flex gap-2">
              <RaisedButton tone="outline" size="sm" onClick={() => setChoice("Only what the site needs to work is on.")}>
                Reject all
              </RaisedButton>
              <RaisedButton size="sm" onClick={() => setChoice("Thanks. Analytics are on, and you can change that in Settings.")}>
                Accept all
              </RaisedButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
