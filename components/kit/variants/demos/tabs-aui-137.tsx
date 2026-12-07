"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/kit/button";
import { VerticalTabs } from "@/components/kit/variants/tabs-aui-137";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const CARD =
  "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const BADGE = "rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

function Panel({ title, text, action, children }: { title: string; text: string; action?: string; children: ReactNode }) {
  return (
    <div className={`rounded-[14px] bg-paper p-5 sm:p-6 ${CARD}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{title}</h3>
          <p className="mt-1 text-pretty text-[13px] text-mute">{text}</p>
        </div>
        {action && (
          <Button variant="outline" size="sm" className="hidden sm:inline-flex">
            {action}
          </Button>
        )}
      </div>
      <div className="mt-4 divide-y divide-line">{children}</div>
    </div>
  );
}

const Row = ({ k, v, lead }: { k: string; v: ReactNode; lead?: ReactNode }) => (
  <div className="flex min-h-11 items-center justify-between gap-4 py-2 text-[13.5px]">
    <span className="flex min-w-0 items-center gap-2.5 text-ink-2">
      {lead}
      <span className="truncate">{k}</span>
    </span>
    <span className="shrink-0 text-right tabular-nums text-ink">{v}</span>
  </div>
);

const Av = ({ i }: { i: string }) => (
  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">{i}</span>
);

const TABS = [
  {
    value: "general",
    label: "General",
    description: "Name, URL and time zone",
    icon: icon("M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"),
    content: (
      <Panel title="General" text="How your workspace shows up for the team." action="Edit details">
        <Row k="Workspace name" v="Astabyte Studio" />
        <Row k="URL" v={<span className="font-mono text-[12.5px]">astabyte.app/studio</span>} />
        <Row k="Time zone" v="Asia/Jakarta (WIB)" />
      </Panel>
    ),
  },
  {
    value: "members",
    label: "Members",
    description: "People and their roles",
    badge: "12",
    icon: icon("M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5c.6-2.3 2.3-3.5 4.5-3.5s3.9 1.2 4.5 3.5M11 3a2.3 2.3 0 0 1 0 4.4M12.5 10.3c1 .5 1.7 1.6 2 3.2"),
    content: (
      <Panel title="Members" text="12 people, 3 seats left on the Growth plan." action="Invite people">
        <Row lead={<Av i="NR" />} k="Nadia Rahma" v={<span className={BADGE}>Owner</span>} />
        <Row lead={<Av i="RP" />} k="Rani Putri" v={<span className={BADGE}>Admin</span>} />
        <Row lead={<Av i="DA" />} k="Dimas Arya" v={<span className={BADGE}>Editor</span>} />
      </Panel>
    ),
  },
  {
    value: "billing",
    label: "Billing",
    description: "Plan, invoices and cards",
    icon: icon("M1.5 4h13v8.5h-13zM1.5 7h13M4 10h2.5"),
    content: (
      <Panel title="Billing" text="Paid yearly from the card ending 4242." action="View invoices">
        <Row k="Plan" v="Growth · 15 seats" />
        <Row k="Next invoice" v={<span className="whitespace-nowrap">Rp 4.680.000 · 1 Jan</span>} />
        <Row k="Tax ID" v="NPWP 01.234.567.8-901" />
      </Panel>
    ),
  },
  {
    value: "security",
    label: "Security",
    description: "Sign-in, SSO and sessions",
    badge: "Action needed",
    urgent: true,
    icon: icon("M8 1.5 2.5 3.5v4c0 3.3 2.3 5.9 5.5 7 3.2-1.1 5.5-3.7 5.5-7v-4L8 1.5ZM5.8 8l1.6 1.6L10.5 6.5"),
    content: (
      <Panel title="Security" text="Two people still sign in without a second factor." action="Send reminder">
        <Row k="Two-factor sign-in" v={<span className="rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">10 of 12 members</span>} />
        <Row k="Single sign-on" v="Not set up" />
        <Row k="Active sessions" v="18" />
      </Panel>
    ),
  },
  {
    value: "audit",
    label: "Audit log",
    description: "On the Scale plan",
    disabled: true,
    icon: icon("M4 1.5h6l3 3v10H4zM6.5 7.5h4M6.5 10h4"),
    content: null,
  },
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[760px] rounded-[14px] bg-paper-2 p-3 sm:p-4 ${CARD}`}>
        <VerticalTabs tabs={TABS} label="Workspace settings" title="Workspace" defaultValue="members" />
      </div>
    </div>
  );
}
