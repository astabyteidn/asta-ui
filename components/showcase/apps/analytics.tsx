"use client";

import { useState } from "react";
import { Avatar } from "@/components/kit/avatar";
import { Badge } from "@/components/kit/badge";
import { ChartCard } from "@/components/kit/chart-card";
import { DataTable, type DataTableColumn } from "@/components/kit/data-table";
import { DropdownMenu } from "@/components/kit/dropdown-menu";
import { NotificationCenter, type NotificationEntry } from "@/components/kit/notification-center";
import { SegmentedControl } from "@/components/kit/segmented-control";
import { Sidebar, type SidebarGroup, type SidebarItem } from "@/components/kit/sidebar";
import { StatCard } from "@/components/kit/stat-card";
import { WorkspaceSwitcher, type Workspace } from "@/components/kit/workspace-switcher";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const GROUPS: SidebarGroup[] = [
  {
    items: [
      { id: "revenue", label: "Revenue", icon: icon("M2.5 13.5h11M4 11V8M7 11V5M10 11V7M13 11V3.5") },
      { id: "customers", label: "Customers", icon: icon("M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5a4.5 4.5 0 0 1 9 0M11 2.7a2.5 2.5 0 0 1 0 4.6M12.5 9.5a4.5 4.5 0 0 1 2 4") },
      { id: "subscriptions", label: "Subscriptions", icon: icon("M13.5 6A5.5 5.5 0 0 0 3 5M2.5 10a5.5 5.5 0 0 0 10.5 1M3 2.5V5h2.5M13 13.5V11h-2.5") },
      { id: "invoices", label: "Invoices", icon: icon("M4 1.5h8v13l-2-1.2-2 1.2-2-1.2-2 1.2zM6 5.5h4M6 8h4M6 10.5h2"), badge: 4 },
    ],
  },
  {
    label: "Insights",
    items: [
      { id: "retention", label: "Retention", icon: icon("M2.5 2.5h11v11h-11zM2.5 6.5h11M6.5 6.5v7") },
      { id: "funnels", label: "Funnels", icon: icon("M2 3h12l-4.5 5.5V13l-3-1.5v-3z") },
      { id: "reports", label: "Saved reports", icon: icon("M4 1.5h5L12.5 5v9.5h-8.5zM9 1.5V5h3.5") },
    ],
  },
];

const FOOTER: SidebarItem[] = [{ id: "settings", label: "Settings", icon: icon("M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4") }];

const WORKSPACES: Workspace[] = [
  { id: "cloud", name: "Astabyte Cloud", plan: "Live", meta: "USD · 1,284 customers" },
  { id: "sandbox", name: "Cloud sandbox", plan: "Test", meta: "Test data only" },
  { id: "studio", name: "Astabyte Studio", plan: "Live", meta: "USD · 312 customers" },
];

// A fixed clock, so server and client render the same times.
const NOW = new Date(Date.UTC(2026, 10, 30, 9, 30));
const ago = (min: number) => new Date(NOW.getTime() - min * 60_000);

const NOTIFICATIONS: NotificationEntry[] = [
  { id: "n1", title: "Payout of $38,420 is on its way", body: "Arrives in your bank account on Dec 2.", time: ago(6) },
  { id: "n2", title: "Rintik Studio upgraded to Enterprise", body: "MRR went from $890 to $2,400.", time: ago(48), actor: { name: "Rintik Studio" } },
  { id: "n3", title: "Payment failed for Senja Books", body: "We'll retry the card in 3 days.", time: ago(160) },
  { id: "n4", title: "Wulan Sari shared a report with you", body: "Q4 expansion revenue", time: ago(60 * 22), actor: { name: "Wulan Sari" }, read: true },
  { id: "n5", title: "November invoices are ready", time: ago(60 * 30), read: true },
];

/* ---------- data ---------- */

// A deterministic wobble, so the numbers look real but never change between renders.
const wave = (n: number, base: number, amp: number, seed: number, trend = 0) =>
  Array.from({ length: n }, (_, i) => Math.round(base + trend * i + amp * (Math.sin(i * 0.9 + seed) * 0.6 + Math.sin(i * 0.37 + seed * 2) * 0.4)));

const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const back = (days: number) => dayFmt.format(new Date(NOW.getTime() - days * 86_400_000));

const RANGES = {
  "7d": {
    labels: Array.from({ length: 7 }, (_, i) => back(6 - i)),
    every: 1,
    now: wave(7, 4200, 600, 1, 90),
    prev: wave(7, 3900, 500, 4, 40),
    subs: wave(7, 1262, 6, 2, 3),
    total: "$31,640",
    delta: 9.2,
    stats: { mrr: [126400, 4.1], net: [31640, 9.2], fresh: [42, 12.0], churn: [1.4, -6.7] },
  },
  "30d": {
    labels: Array.from({ length: 30 }, (_, i) => back(29 - i)),
    every: 5,
    now: wave(30, 3900, 700, 2, 24),
    prev: wave(30, 3700, 600, 5, 12),
    subs: wave(30, 1190, 10, 3, 3),
    total: "$128,950",
    delta: 7.4,
    stats: { mrr: [126400, 6.8], net: [128950, 7.4], fresh: [176, 4.8], churn: [1.9, -2.6] },
  },
  "90d": {
    labels: Array.from({ length: 13 }, (_, i) => back((12 - i) * 7)),
    every: 2,
    now: wave(13, 27000, 2600, 3, 520),
    prev: wave(13, 25500, 2200, 6, 260),
    subs: wave(13, 1050, 14, 4, 19),
    total: "$372,180",
    delta: 18.3,
    stats: { mrr: [126400, 21.5], net: [372180, 18.3], fresh: [498, 15.6], churn: [2.2, -3.4] },
  },
};
type Range = keyof typeof RANGES;

const money = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${Math.round(n)}`);
const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

type Plan = "Enterprise" | "Team" | "Starter";
interface Customer {
  id: string;
  name: string;
  contact: string;
  plan: Plan;
  mrr: number;
  change: number;
  seats: number;
  since: string;
}

const NAMES: [string, string][] = [
  ["Rintik Studio", "Sekar Ayu"],
  ["Lumbung Data", "Dimas Arya"],
  ["Sagara Labs", "Rani Pratama"],
  ["Tenun Works", "Bayu Nugroho"],
  ["Pelita Health", "Laras Wening"],
  ["Arunika Travel", "Galih Saputra"],
  ["Bumi Freight", "Intan Maharani"],
  ["Senja Books", "Yoga Pradipta"],
  ["Kalam Notes", "Wulan Sari"],
  ["Teras Coffee", "Rizky Hidayat"],
  ["Nara Clinic", "Putri Anggraini"],
  ["Gema Audio", "Fajar Ramadhan"],
  ["Rimba Outdoor", "Citra Lestari"],
  ["Candra Finance", "Hendra Wijaya"],
];
const PLANS: Plan[] = ["Enterprise", "Team", "Team", "Starter", "Enterprise", "Starter", "Team"];
const BASE: Record<Plan, number> = { Enterprise: 2400, Team: 640, Starter: 89 };

const CUSTOMERS: Customer[] = NAMES.map(([name, contact], i) => {
  const plan = PLANS[(i * 3) % PLANS.length];
  const seats = plan === "Enterprise" ? 40 + ((i * 17) % 80) : plan === "Team" ? 8 + ((i * 7) % 24) : 1 + (i % 4);
  return {
    id: `cus_${(48210 + i * 137).toString(36)}`,
    name,
    contact,
    plan,
    mrr: BASE[plan] + ((i * 211) % 900) * (plan === "Starter" ? 0.1 : 1),
    change: Math.round((((i * 37) % 41) - 12) * 10) / 10,
    seats,
    since: `202${4 + (i % 3)}-${String(1 + ((i * 5) % 12)).padStart(2, "0")}-01`,
  };
});

const fmtMoney = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const monthFmt = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const TONE: Record<Plan, "accent" | "neutral"> = { Enterprise: "accent", Team: "neutral", Starter: "neutral" };

const columns: DataTableColumn<Customer>[] = [
  {
    key: "name",
    header: "Customer",
    sortable: true,
    cell: (r) => (
      <div className="flex items-center gap-2.5">
        <Avatar name={r.name} size="sm" shape="square" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-medium text-ink">{r.name}</span>
          <span className="truncate text-[12px] text-mute">{r.contact}</span>
        </div>
      </div>
    ),
  },
  {
    key: "plan",
    header: "Plan",
    sortable: true,
    cell: (r) => (
      <Badge size="sm" tone={TONE[r.plan]} variant={r.plan === "Starter" ? "outline" : "soft"}>
        {r.plan}
      </Badge>
    ),
  },
  { key: "seats", header: "Seats", sortable: true, align: "right", cell: (r) => <span className="tabular-nums">{r.seats}</span> },
  { key: "since", header: "Customer since", sortable: true, cell: (r) => <span className="tabular-nums">{monthFmt.format(new Date(r.since))}</span> },
  {
    key: "change",
    header: "30-day change",
    sortable: true,
    align: "right",
    cell: (r) => (
      <span className={`tabular-nums ${r.change > 0 ? "text-brand" : "text-mute"}`}>
        <span aria-hidden>{r.change > 0 ? "▲ " : r.change < 0 ? "▼ " : ""}</span>
        <span className="sr-only">{r.change > 0 ? "Up " : r.change < 0 ? "Down " : "No change "}</span>
        {r.change > 0 ? "+" : r.change < 0 ? "−" : ""}
        {Math.abs(r.change).toFixed(1)}%
      </span>
    ),
  },
  { key: "mrr", header: "MRR", sortable: true, align: "right", cell: (r) => <span className="font-medium tabular-nums text-ink">{fmtMoney.format(r.mrr)}</span> },
];

/* ---------- app ---------- */

export default function App() {
  const [range, setRange] = useState<Range>("30d");
  const [page, setPage] = useState("revenue");
  const [ws, setWs] = useState("cloud");
  const [items, setItems] = useState(NOTIFICATIONS);
  const r = RANGES[range];
  const s = r.stats;
  const workspace = WORKSPACES.find((w) => w.id === ws) ?? WORKSPACES[0];
  const span = range === "7d" ? "last 7 days" : range === "30d" ? "last 30 days" : "last 90 days";

  return (
    <div className="flex h-full w-full overflow-hidden bg-paper text-ink">
      <Sidebar
        brand="Astabyte"
        groups={GROUPS}
        footer={FOOTER}
        active={page}
        onNavigate={setPage}
        user={{ name: "Wulan Sari", email: "wulan@astabyte.com" }}
        className="max-md:hidden"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-14 shrink-0 items-center gap-3 px-3 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] sm:px-5">
          <WorkspaceSwitcher
            className="w-[210px] max-sm:w-[176px]"
            workspaces={WORKSPACES}
            value={ws}
            onChange={setWs}
            onCreate={() => {}}
            createLabel="Add a business"
            account={{ name: "Wulan Sari", email: "wulan@astabyte.com" }}
          />
          <nav aria-label="Breadcrumb" className="min-w-0 text-[13px] text-mute max-lg:hidden">
            <span aria-hidden className="mr-3">
              /
            </span>
            <span className="text-ink-2">Reports</span>
            <span aria-hidden className="mx-2">
              /
            </span>
            <span className="text-ink" aria-current="page">
              Revenue
            </span>
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="mr-2 hidden items-center gap-1.5 text-[12.5px] text-mute sm:flex">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
              Synced 2 min ago
            </span>
            <NotificationCenter notifications={items} onNotificationsChange={setItems} now={NOW} align="end" />
            <Avatar name="Wulan Sari" size="sm" className="ml-1" />
          </div>
        </header>

        {/* Page */}
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-4 p-3 sm:p-5 lg:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-[22px] font-medium leading-tight tracking-[-0.03em] text-ink">Revenue</h1>
                <p className="mt-1 text-[13px] text-mute">
                  {workspace.name} · {span} · USD
                </p>
              </div>
              <div className="flex items-center gap-2">
                <SegmentedControl
                  label="Date range"
                  value={range}
                  onChange={(v) => setRange(v as Range)}
                  segments={[
                    { value: "7d", label: "7 days" },
                    { value: "30d", label: "30 days" },
                    { value: "90d", label: "90 days" },
                  ]}
                />
                <DropdownMenu
                  label="Export report"
                  align="end"
                  groups={[
                    {
                      label: "Export",
                      items: [
                        { label: "Download CSV", icon: icon("M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10"), shortcut: "⌘E" },
                        { label: "Download PDF", icon: icon("M4 1.5h5L12.5 5v9.5h-8.5zM9 1.5V5h3.5") },
                      ],
                    },
                    { items: [{ label: "Email a weekly copy", icon: icon("M2.5 3.5h11v9h-11zM2.5 4l5.5 4.5L13.5 4") }] },
                  ]}
                >
                  Export
                </DropdownMenu>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <StatCard label="MRR" value={s.mrr[0]} format={usd} delta={s.mrr[1]} deltaLabel="vs prior" data={r.subs.map((v) => v * 100)} />
              <StatCard label="Net revenue" value={s.net[0]} format={usd} delta={s.net[1]} deltaLabel="vs prior" data={r.now} />
              <StatCard label="New customers" value={s.fresh[0]} delta={s.fresh[1]} deltaLabel="vs prior" data={wave(8, 20, 6, range.length + 1, 1.2)} />
              <StatCard
                label="Churn rate"
                value={s.churn[0]}
                suffix="%"
                format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
                delta={s.churn[1]}
                deltaLabel="vs prior"
                data={wave(8, 20, 4, range.length + 3, -0.4)}
              />
            </div>

            <div className="grid gap-3 lg:grid-cols-3">
              <ChartCard
                className="lg:col-span-2"
                title="Net revenue"
                value={r.total}
                delta={r.delta}
                deltaLabel="vs prior period"
                type="area"
                label={`Net revenue, ${span}`}
                labels={r.labels}
                labelEvery={r.every}
                series={[
                  { label: "This period", data: r.now },
                  { label: "Prior period", data: r.prev },
                ]}
                format={money}
                height={220}
              />
              <ChartCard
                title="Active subscriptions"
                value={r.subs[r.subs.length - 1].toLocaleString("en-US")}
                delta={((r.subs[r.subs.length - 1] - r.subs[0]) / r.subs[0]) * 100}
                deltaLabel={span}
                type="line"
                label={`Active subscriptions, ${span}`}
                labels={r.labels}
                labelEvery={r.every * 2}
                series={[{ label: "Subscriptions", data: r.subs }]}
                height={220}
              />
            </div>

            <section aria-labelledby="customers-title" className="flex flex-col gap-3 pb-2">
              <div className="flex items-end justify-between gap-3 px-0.5">
                <div>
                  <h2 id="customers-title" className="text-[15px] font-medium tracking-[-0.01em] text-ink">
                    Top customers
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-mute">By monthly recurring revenue</p>
                </div>
              </div>
              <DataTable
                label="Top customers"
                columns={columns}
                data={CUSTOMERS}
                getRowId={(c) => c.id}
                selectable
                searchable
                searchPlaceholder="Search customers…"
                filter={(c, q) => `${c.name} ${c.contact} ${c.plan}`.toLowerCase().includes(q.toLowerCase())}
                pageSize={6}
                actions={(rows) =>
                  rows.length > 0 ? (
                    <span className="text-[12.5px] tabular-nums text-mute">
                      {rows.length} selected · {fmtMoney.format(rows.reduce((n, c) => n + c.mrr, 0))} MRR
                    </span>
                  ) : null
                }
              />
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
