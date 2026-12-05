"use client";

import { useEffect, useRef, useState } from "react";
import { VerticalStepper } from "@/components/kit/variants/stepper-aui-151";

const PLANS = [
  { id: "starter", name: "Starter", price: "Rp 0", note: "Up to 3 people" },
  { id: "team", name: "Team", price: "Rp 89.000", note: "Per person, monthly" },
];

const field =
  "mt-1.5 h-10 w-full rounded-[8px] bg-paper px-3 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand)] focus-visible:ring-2 focus-visible:ring-brand/30 sm:text-[14px]";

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
      <div className="w-full max-w-[460px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-6">
        <p className="text-[18px] font-medium tracking-[-0.02em] text-ink">Set up your workspace</p>
        <p className="mb-5 mt-1 text-[13px] text-mute">Three steps. You can change all of it later.</p>
        {done ? (
          <div className="rounded-[12px] bg-paper-2 p-5 text-center" role="status">
            <p className="text-[15px] font-medium text-ink">{name} is ready</p>
            <p className="mt-1 text-[13px] text-mute">
              {invites.length} invites sent · {PLANS.find((p) => p.id === plan)?.name} plan
            </p>
            <button
              type="button"
              onClick={() => {
                setDone(false);
                setKey((k) => k + 1);
              }}
              className="mt-4 h-9 rounded-[8px] px-3 text-[13.5px] font-medium text-ink outline-none hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Start over
            </button>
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
                        className="cursor-pointer rounded-[10px] p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] transition-[box-shadow] has-[:checked]:shadow-[inset_0_0_0_1.5px_var(--color-brand)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50"
                      >
                        <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="sr-only" />
                        <span className="flex items-center justify-between text-[13.5px] font-medium text-ink">
                          {p.name}
                          {plan === p.id && <span className="text-[11.5px] text-brand">Selected</span>}
                        </span>
                        <span className="mt-1 block text-[13px] tabular-nums text-ink-2">{p.price}</span>
                        <span className="block text-[11.5px] text-mute">{p.note}</span>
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
