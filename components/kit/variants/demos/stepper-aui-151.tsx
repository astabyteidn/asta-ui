"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { VerticalStepper } from "@/components/kit/variants/stepper-aui-151";

const PLANS = [
  { id: "starter", name: "Starter", price: "Rp 0", note: "Up to 3 people" },
  { id: "team", name: "Team", price: "Rp 89.000", note: "Per person, monthly" },
];

const field =
  "mt-1.5 h-10 w-full rounded-[8px] bg-paper px-3 text-[16px] font-normal text-ink outline-none shadow-[inset_0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_13%,transparent)] transition-[box-shadow] duration-150 placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent)] sm:text-[14px]";

export default function Demo() {
  const [name, setName] = useState("");
  const [emails, setEmails] = useState("rani@astabyte.com, dimas@astabyte.com");
  const [plan, setPlan] = useState("team");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [key, setKey] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const invites = emails.split(",").map((e) => e.trim()).filter(Boolean);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[480px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Set up your workspace</p>
            <p className="text-[13px] text-mute">Three steps. Change any of it later.</p>
          </div>
          <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">About 1 min</span>
        </div>
        {done ? (
          <div className="flex flex-col items-center rounded-[12px] bg-paper-2 px-5 py-7 text-center shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" role="status">
            <span aria-hidden className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-brand text-on-brand shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
            </span>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">{name} is ready</p>
            <p className="mt-1 text-[13px] tabular-nums text-mute">
              {invites.length} invites sent · {PLANS.find((p) => p.id === plan)?.name} plan
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={() => {
                setDone(false);
                setKey((k) => k + 1);
              }}
            >
              Start over
            </Button>
          </div>
        ) : (
          <VerticalStepper
            key={key}
            completeLabel="Create workspace"
            submitting={saving}
            onComplete={() => {
              setSaving(true);
              timer.current = setTimeout(() => {
                setSaving(false);
                setDone(true);
              }, 900);
            }}
            steps={[
              {
                id: "name",
                title: "Name the workspace",
                description: "Shown to everyone you invite.",
                summary: name,
                validate: () => (name.trim().length < 2 ? "Type a name with at least 2 characters." : null),
                content: (
                  <label className="block text-[13px] font-medium text-ink">
                    Workspace name
                    <input name="organization" autoComplete="organization" value={name} onChange={(e) => setName(e.target.value)} placeholder="Kopi Senja" className={field} />
                  </label>
                ),
              },
              {
                id: "invite",
                title: "Invite your team",
                description: "Optional. Separate emails with commas.",
                summary: invites.length ? `${invites.length} people` : "Skipped",
                validate: () => (invites.some((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) ? "One of the emails looks wrong. Check for typos." : null),
                content: (
                  <label className="block text-[13px] font-medium text-ink">
                    Emails
                    <input name="emails" type="text" inputMode="email" autoComplete="off" value={emails} onChange={(e) => setEmails(e.target.value)} placeholder="nadia@astabyte.com" className={field} />
                  </label>
                ),
              },
              {
                id: "plan",
                title: "Pick a plan",
                description: "Free for 14 days either way.",
                summary: PLANS.find((p) => p.id === plan)?.name,
                content: (
                  <fieldset className="grid gap-2 sm:grid-cols-2">
                    <legend className="sr-only">Plan</legend>
                    {PLANS.map((p) => (
                      <label
                        key={p.id}
                        className="cursor-pointer rounded-[10px] bg-paper p-3 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] transition-[box-shadow] duration-150 has-[:checked]:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50"
                      >
                        <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="sr-only" />
                        <span className="flex items-center justify-between text-[13.5px] font-medium text-ink">
                          {p.name}
                          {plan === p.id && <span className="text-[11.5px] text-brand">Selected</span>}
                        </span>
                        <span className="mt-1.5 block whitespace-nowrap text-[18px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">{p.price}</span>
                        <span className="mt-1 block text-[12px] text-mute">{p.note}</span>
                      </label>
                    ))}
                  </fieldset>
                ),
              },
            ]}
          />
        )}
      </div>
    </div>
  );
}
