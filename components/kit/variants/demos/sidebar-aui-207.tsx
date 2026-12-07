"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { SettingsSidebar, type SettingsNavGroup } from "@/components/kit/variants/sidebar-aui-207";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const GROUPS: SettingsNavGroup[] = [
  {
    label: "Account",
    items: [
      { id: "profile", label: "Profile", keywords: "name photo avatar", icon: icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0") },
      { id: "security", label: "Security", keywords: "password 2fa two-factor passkey sessions", icon: icon("M12 3.5 19 6v5.5c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V6Z") },
      { id: "notifications", label: "Notifications", keywords: "email push alerts", icon: icon("M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15ZM10 20.5h4") },
    ],
  },
  {
    label: "Workspace",
    items: [
      { id: "general", label: "General", keywords: "workspace name url", icon: icon("M4.5 6.5h15M4.5 12h15M4.5 17.5h15") },
      { id: "members", label: "Members", tag: "12", keywords: "people invite team roles", icon: icon("M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 19.5a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18.5 13.5a6.5 6.5 0 0 1 3 6") },
      { id: "integrations", label: "Integrations", tag: "New", keywords: "slack github webhooks api", icon: icon("M9 3.5v4M15 3.5v4M6.5 7.5h11v4a5.5 5.5 0 0 1-11 0ZM12 17v3.5") },
      { id: "domains", label: "Domains", keywords: "dns custom domain", icon: icon("M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM3.5 12h17M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5s1.2-6.1 3.5-8.5Z") },
    ],
  },
  {
    label: "Billing",
    items: [
      { id: "plan", label: "Plan and usage", keywords: "upgrade pro subscription seats", icon: icon("M4.5 19.5V10M10 19.5V4.5M15.5 19.5v-7M21 19.5h-18") },
      { id: "invoices", label: "Invoices", keywords: "receipts tax faktur pdf", icon: icon("M6.5 3.5h11v17l-2.75-1.75L12 20.5l-2.75-1.75L6.5 20.5ZM9.5 8.5h5M9.5 12h5") },
      { id: "sso", label: "Single sign-on", tag: "Scale", disabled: true, icon: icon("M7.5 14.5a3.5 3.5 0 1 1 3.3-4.6L20.5 10v3.5h-2.5v2h-2.5v-2h-4.7a3.5 3.5 0 0 1-3.3 1") },
    ],
  },
];

const COPY: Record<string, { title: string; body: string; fields: [string, string][] }> = {
  profile: { title: "Profile", body: "How you appear to teammates in Astabyte.", fields: [["Full name", "Rani Putri"], ["Email", "rani@astabyte.com"], ["Time zone", "Asia/Jakarta (WIB)"]] },
  security: { title: "Security", body: "Two-factor, passkeys and where you are signed in.", fields: [["Two-factor", "On, authenticator app"], ["Passkeys", "2 saved"], ["Sessions", "3 active"]] },
  notifications: { title: "Notifications", body: "Pick what reaches your inbox and your phone.", fields: [["Mentions", "Email and push"], ["Weekly digest", "Mondays, 09:00"], ["Billing", "Email only"]] },
  general: { title: "General", body: "The name and address of this workspace.", fields: [["Workspace name", "Astabyte Studio"], ["URL", "studio.astabyte.com"], ["Region", "Jakarta"]] },
  members: { title: "Members", body: "12 people, 3 pending invites.", fields: [["Owners", "Nadia Rahma"], ["Admins", "2"], ["Editors", "9"]] },
  integrations: { title: "Integrations", body: "Connect the tools your team already uses.", fields: [["Slack", "Connected to #studio"], ["GitHub", "Not connected"], ["Webhooks", "2 endpoints"]] },
  domains: { title: "Domains", body: "Serve pages from your own domain.", fields: [["Primary", "studio.astabyte.com"], ["Status", "Verified"], ["Certificate", "Renews Feb 2027"]] },
  plan: { title: "Plan and usage", body: "You are on Pro, billed monthly.", fields: [["Plan", "Pro, Rp 1.490.000 / month"], ["Seats", "12 of 15"], ["Next bill", "Jan 4, 2027"]] },
  invoices: { title: "Invoices", body: "Download receipts and tax invoices.", fields: [["December", "Rp 1.490.000, paid"], ["November", "Rp 1.490.000, paid"], ["October", "Rp 1.240.000, paid"]] },
};

export default function Demo() {
  const [section, setSection] = useState("security");
  const [left, setLeft] = useState(false);
  const c = COPY[section];

  return (
    <div className="flex min-h-[600px] w-full items-center justify-center p-3 sm:p-8">
      <div className="flex w-full max-w-[860px] flex-col gap-4 overflow-hidden rounded-[14px] bg-paper-2 p-4 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:flex-row sm:gap-6 sm:p-5">
        <SettingsSidebar
          className="sm:w-[228px] sm:shrink-0"
          groups={GROUPS}
          value={section}
          onChange={setSection}
          onBack={() => setLeft(true)}
          footer={
            <button type="button" className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2 text-left text-[13px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_5%,transparent)] hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
              <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-paper text-[10px] font-medium text-ink-2 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">RP</span>
              Sign out of Astabyte
            </button>
          }
        />
        <section aria-labelledby="ss-demo-title" className="flex min-w-0 flex-1 flex-col rounded-[12px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_8px_24px_-14px_color-mix(in_srgb,var(--color-ink)_18%,transparent)] sm:p-6">
          {left && (
            <p role="status" className="mb-4 rounded-[10px] bg-paper-2 px-3 py-2 text-[12.5px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              This is where Back would leave settings.
            </p>
          )}
          <h2 id="ss-demo-title" className="text-balance text-[18px] font-normal tracking-[-0.025em] text-ink">
            {c.title}
          </h2>
          <p className="mt-1 text-pretty text-[13px] text-mute">{c.body}</p>
          <dl className="mt-5 divide-y divide-line rounded-[10px] bg-paper-2 px-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {c.fields.map(([k, v]) => (
              <div key={k} className="flex min-h-12 flex-col justify-center gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="text-[12.5px] text-mute">{k}</dt>
                <dd className="text-[13.5px] font-medium tracking-[-0.005em] tabular-nums text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto flex justify-end gap-2 pt-5">
            <Button variant="ghost" size="sm">
              Cancel
            </Button>
            <Button size="sm">Save changes</Button>
          </div>
        </section>
      </div>
    </div>
  );
}
