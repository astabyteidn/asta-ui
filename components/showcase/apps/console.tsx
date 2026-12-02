"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { ApiKeys, type ApiKey, type NewApiKey } from "@/components/kit/api-keys";
import { Avatar } from "@/components/kit/avatar";
import { Badge } from "@/components/kit/badge";
import { Billing } from "@/components/kit/billing";
import { Button } from "@/components/kit/button";
import { ChartCard } from "@/components/kit/chart-card";
import { Dialog } from "@/components/kit/dialog";
import { Field, fieldInputClass } from "@/components/kit/field";
import { Invoice, type InvoiceLine, type InvoiceStatus } from "@/components/kit/invoice";
import { SettingsPanel } from "@/components/kit/settings-panel";
import { StatCard } from "@/components/kit/stat-card";
import { Tabs } from "@/components/kit/tabs";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const RING = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]";
const DAY = 86_400_000;
const at = (days: number) => new Date(Date.now() + days * DAY);
const rp = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
const rpShort = (n: number) => (n >= 1_000_000 ? `Rp ${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt` : `Rp ${Math.round(n / 1000)} rb`);

/* ---------- Data (fake) ---------- */

const KEYS: ApiKey[] = [
  { id: "k1", name: "Checkout assistant (production)", prefix: "agw_live", last4: "7c1e", scopes: ["models:invoke", "models:list"], created: at(-120), lastUsed: new Date(Date.now() - 40_000), expires: at(245) },
  { id: "k2", name: "Support inbox summariser", prefix: "agw_live", last4: "b09a", scopes: ["models:invoke"], created: at(-64), lastUsed: new Date(Date.now() - 18 * 60_000), expires: at(6) },
  { id: "k3", name: "Staging", prefix: "agw_test", last4: "52fd", scopes: ["models:invoke", "models:list", "usage:read"], created: at(-30), lastUsed: at(-2), expires: null },
  { id: "k4", name: "Finance export (old)", prefix: "agw_live", last4: "e410", scopes: ["usage:read", "billing:read"], created: at(-380), lastUsed: at(-96), expires: at(-14) },
];

const SCOPES = [
  { value: "models:invoke", label: "Call models", hint: "Chat, completion and embedding requests" },
  { value: "models:list", label: "List models", hint: "Read the model catalogue and prices" },
  { value: "usage:read", label: "Read usage", hint: "Tokens and requests per key" },
  { value: "billing:read", label: "Read billing", hint: "Invoices and plan details" },
];

async function createKey({ name, scopes, expiresInDays }: NewApiKey) {
  await new Promise((r) => setTimeout(r, 650));
  const tail = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
  return {
    secret: `agw_live_demo_${tail}`,
    key: { id: `k${Date.now()}`, name, prefix: "agw_live", last4: tail.slice(-4), scopes, created: new Date(), lastUsed: null, expires: expiresInDays ? at(expiresInDays) : null },
  };
}

// A deterministic wobble so the chart looks real but never changes between renders.
const SPEND = Array.from({ length: 30 }, (_, i) => Math.round(82_000 + i * 2_100 + 26_000 * (Math.sin(i * 0.9 + 1) * 0.6 + Math.sin(i * 0.37 + 2) * 0.4) - (i % 7 > 4 ? 30_000 : 0)));
const SPEND_PREV = Array.from({ length: 30 }, (_, i) => Math.round(70_000 + i * 1_400 + 20_000 * (Math.sin(i * 0.8 + 4) * 0.6 + Math.sin(i * 0.3 + 1) * 0.4) - (i % 7 > 4 ? 24_000 : 0)));
const SPEND_TOTAL = SPEND.reduce((a, b) => a + b, 0);

interface Inv {
  number: string;
  period: string;
  issued: string;
  due: string;
  status: InvoiceStatus;
  items: InvoiceLine[];
}

const lines = (tokens: number, embeds: number): InvoiceLine[] => [
  { description: "Pro plan", detail: "Monthly, 500M tokens included", quantity: 1, unitPrice: 249_000 },
  { description: "Text tokens over plan", detail: "Per 1M tokens", quantity: tokens, unitPrice: 6_500 },
  { description: "Embedding tokens", detail: "Per 1M tokens", quantity: embeds, unitPrice: 1_200 },
];

const INVOICES: Inv[] = [
  { number: "AGW-2026-1104", period: "November 2026", issued: "Dec 1, 2026", due: "Dec 15, 2026", status: "draft", items: lines(318, 140) },
  { number: "AGW-2026-1003", period: "October 2026", issued: "Nov 1, 2026", due: "Dec 1, 2026", status: "due", items: lines(276, 122) },
  { number: "AGW-2026-0907", period: "September 2026", issued: "Oct 1, 2026", due: "Oct 15, 2026", status: "paid", items: lines(204, 98) },
  { number: "AGW-2026-0811", period: "August 2026", issued: "Sep 1, 2026", due: "Sep 15, 2026", status: "paid", items: lines(152, 61) },
  { number: "AGW-2026-0702", period: "July 2026", issued: "Aug 1, 2026", due: "Aug 15, 2026", status: "paid", items: lines(88, 40) },
];

const total = (i: Inv) => Math.round(i.items.reduce((s, l) => s + l.quantity * l.unitPrice, 0) * 1.11);

const STATUS: Record<InvoiceStatus, { label: string; tone: "neutral" | "accent" | "success"; variant: "solid" | "soft" | "outline" }> = {
  draft: { label: "Upcoming", tone: "neutral", variant: "outline" },
  due: { label: "Due", tone: "accent", variant: "solid" },
  overdue: { label: "Overdue", tone: "neutral", variant: "solid" },
  paid: { label: "Paid", tone: "success", variant: "soft" },
};

/* ---------- Small pieces ---------- */

function Card({ title, hint, children, className }: { title: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cx("rounded-xl bg-paper p-4 sm:p-5", RING, className)}>
      <h3 className="text-[14px] font-medium tracking-[-0.01em] text-ink">{title}</h3>
      {hint && <p className="mt-1 text-[12.5px] leading-relaxed text-mute">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 text-[13px] [&+&]:shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
      <span className="text-mute">{k}</span>
      <span className="min-w-0 truncate text-right text-ink">{children}</span>
    </div>
  );
}

function QuickStart() {
  return (
    <Card title="Call the gateway" hint="One endpoint for every model. Swap the model name, keep the code.">
      <pre className="overflow-x-auto rounded-lg bg-paper-2 p-3 font-mono text-[11.5px] leading-[1.7] text-ink-2">
        <span className="text-mute">$ </span>curl https://ai.astabyte.com/v1/chat \{"\n"}
        {"  "}-H <span className="text-ink">&quot;Authorization: Bearer $AGW_KEY&quot;</span> \{"\n"}
        {"  "}-d <span className="text-ink">&apos;{"{"}&quot;model&quot;:&quot;asta-pro&quot;, ...{"}"}&apos;</span>
      </pre>
      <div className="mt-3">
        <Row k="Rate limit">600 requests / min</Row>
        <Row k="Region">Jakarta</Row>
        <Row k="Prompt logging">
          <Badge size="sm" variant="outline">
            Off
          </Badge>
        </Row>
      </div>
    </Card>
  );
}

/* ---------- Tabs ---------- */

function InvoicesTab({ list, onPaid }: { list: Inv[]; onPaid: (number: string) => void }) {
  const [sel, setSel] = useState(INVOICES[1].number);
  const [note, setNote] = useState("");
  const inv = list.find((i) => i.number === sel) ?? list[0];

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <ul aria-label="Invoices" className={cx("flex flex-col rounded-xl bg-paper p-1.5", RING)}>
          {list.map((i) => {
            const s = STATUS[i.status];
            const on = i.number === sel;
            return (
              <li key={i.number}>
                <button
                  type="button"
                  aria-current={on || undefined}
                  onClick={() => {
                    setSel(i.number);
                    setNote("");
                  }}
                  className={cx(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-brand/50",
                    on ? "bg-paper-2" : "hover:bg-paper-2",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] text-ink">{i.period}</span>
                    <span className="block font-mono text-[11.5px] text-mute">{i.number}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-[13px] tabular-nums text-ink">{rp(total(i))}</span>
                    <Badge size="sm" tone={s.tone} variant={s.variant}>
                      {s.label}
                    </Badge>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="px-1 text-[12.5px] leading-relaxed text-mute">Prices include PPN 11%. Invoices go to finance@kopisenja.id on the 1st.</p>
      </div>
      <div className="min-w-0">
        <Invoice
          key={inv.number}
          number={inv.number}
          issued={inv.issued}
          due={inv.due}
          status={inv.status}
          currency="IDR"
          locale="id-ID"
          taxRate={0.11}
          brand={
            <p className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.03em]">
              <Mark />
              Astabyte AI Gateway
            </p>
          }
          from={{ name: "PT Astabyte Digital Indonesia", lines: ["Jl. Senopati 18, Jakarta Selatan", "billing@astabyte.com"] }}
          to={{ name: "Kopi Senja Labs", lines: ["Jl. Braga 42, Bandung", "finance@kopisenja.id"] }}
          items={inv.items}
          notes={inv.status === "draft" ? "Estimate so far. Usage until Nov 30 is added before this is issued." : `Usage for ${inv.period}. Thanks for building with Astabyte.`}
          onDownload={() => setNote(`Downloading ${inv.number}.pdf`)}
          onPay={
            inv.status === "due"
              ? async () => {
                  await new Promise((r) => setTimeout(r, 1100));
                  onPaid(inv.number);
                }
              : undefined
          }
        />
        <p className="mt-2 h-5 text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}

function UsageTab({ limit, onLimit }: { limit: number; onLimit: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Requests this month" value={1_284_310} delta={18.2} deltaLabel="vs October" data={[31, 34, 33, 38, 36, 41, 44, 49]} />
        <StatCard label="Tokens" value={412.6} suffix="M" format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} delta={11.4} deltaLabel="vs October" data={[22, 25, 24, 28, 31, 30, 35, 39]} />
        <StatCard label="Spend so far" value={SPEND_TOTAL} locale="id-ID" format={{ style: "currency", currency: "IDR", maximumFractionDigits: 0 }} delta={9.6} deltaLabel="vs October" data={SPEND.filter((_, i) => i % 4 === 0)} />
      </div>
      <ChartCard
        title="Daily spend"
        value={rp(SPEND_TOTAL)}
        delta={9.6}
        deltaLabel="vs October"
        type="area"
        label="Daily spend in November compared with October"
        labels={Array.from({ length: 30 }, (_, i) => `Nov ${i + 1}`)}
        labelEvery={5}
        format={rpShort}
        series={[
          { label: "November", data: SPEND },
          { label: "October", data: SPEND_PREV },
        ]}
        height={190}
        actions={
          <Button size="sm" variant="outline" onClick={onLimit}>
            Change spend limit
          </Button>
        }
      />
      <div className={cx("rounded-xl bg-paper p-4 sm:p-6", RING)}>
        <Billing
          currency="IDR"
          locale="id-ID"
          currentPlan="pro"
          renewsOn="Dec 1, 2026"
          daysLeft={1}
          periodDays={30}
          plans={[
            { id: "free", name: "Free", price: 0, blurb: "To try things out", features: ["5M tokens a month", "60 requests / min", "Community support"] },
            { id: "pro", name: "Pro", price: 249_000, blurb: "For apps in production", features: ["500M tokens included", "600 requests / min", "Email support"] },
            { id: "scale", name: "Scale", price: 1_490_000, blurb: "For high traffic", features: ["4B tokens included", "Dedicated capacity", "SSO and audit log"] },
          ]}
          usage={[
            { label: "Tokens", value: 412.6, max: 500, format: (n) => `${n.toFixed(1)}M` },
            { label: "Spend limit", value: SPEND_TOTAL, max: limit, format: rpShort },
            { label: "Keys", value: 4, max: 20 },
            { label: "Seats", value: 6, max: 10 },
          ]}
          card={{ last4: "3197", expires: "04/29", holder: "Kopi Senja Labs" }}
          onChangePlan={() => new Promise((r) => setTimeout(r, 1000))}
        />
      </div>
    </div>
  );
}

function SettingsTab({ limit, onLimit }: { limit: number; onLimit: () => void }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
      <SettingsPanel
        initial={{ name: "Rani Pratama", email: "rani@kopisenja.id", notify: { product: true, mentions: true, digest: false }, theme: "system", language: "English" }}
        onSave={() => new Promise((r) => setTimeout(r, 800))}
      />
      <div className="flex min-w-0 flex-col gap-4">
        <Card title="Spend limit" hint="Requests stop when the month reaches this amount. Owners get an email before it is reached.">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[22px] font-medium tracking-[-0.03em] tabular-nums text-ink">{rp(limit)}</p>
            <Button size="sm" variant="outline" onClick={onLimit}>
              Change spend limit
            </Button>
          </div>
        </Card>
        <Card title="Workspace">
          <Row k="Name">Kopi Senja Labs</Row>
          <Row k="Workspace ID">
            <span className="font-mono text-[12px]">ws_8h2k4q</span>
          </Row>
          <Row k="Data region">Jakarta (ap-southeast-3)</Row>
          <Row k="Log retention">30 days</Row>
          <Row k="Members">6 of 10 seats</Row>
        </Card>
      </div>
    </div>
  );
}

/* ---------- Spend limit dialog ---------- */

function LimitDialog({ open, onOpenChange, limit, onSave }: { open: boolean; onOpenChange: (v: boolean) => void; limit: number; onSave: (n: number) => void }) {
  const [value, setValue] = useState(limit.toLocaleString("id-ID"));
  const [alert, setAlert] = useState("80");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [was, setWas] = useState(open);
  if (open !== was) {
    // Opened again: start from the saved limit.
    setWas(open);
    if (open) {
      setValue(limit.toLocaleString("id-ID"));
      setError(undefined);
    }
  }
  const input = useRef<HTMLInputElement>(null);
  const amount = Number(value.replace(/\D/g, ""));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!amount || amount < 100_000) {
      setError("Enter at least Rp 100.000, like 5.000.000.");
      input.current?.focus();
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    setBusy(false);
    onSave(amount);
    onOpenChange(false);
  };

  return (
    <Dialog
      contained
      open={open}
      onOpenChange={onOpenChange}
      title="Change spend limit"
      description="Applies to this month right away. Keys keep working until the limit is reached."
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Monthly limit" hint="In rupiah, before PPN." error={error}>
          <div className="relative">
            <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-mute">
              Rp
            </span>
            <input
              ref={input}
              data-autofocus
              name="spend-limit"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={value}
              onChange={(e) => {
                const n = Number(e.target.value.replace(/\D/g, ""));
                setValue(n ? n.toLocaleString("id-ID") : "");
                if (error && n >= 100_000) setError(undefined);
              }}
              placeholder="5.000.000"
              className={cx(fieldInputClass, "pl-10 tabular-nums")}
            />
          </div>
        </Field>
        <Field label="Email owners at">
          <select name="alert-at" value={alert} onChange={(e) => setAlert(e.target.value)} className={cx(fieldInputClass, "cursor-pointer")}>
            <option value="50">50% of the limit</option>
            <option value="80">80% of the limit</option>
            <option value="90">90% of the limit</option>
          </select>
        </Field>
        <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Save limit
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/* ---------- App ---------- */

function Mark() {
  return (
    <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-ink text-[11px] font-semibold text-paper">
      A
    </span>
  );
}

export default function App() {
  const [tab, setTab] = useState("keys");
  const [limit, setLimit] = useState(5_000_000);
  const [limitOpen, setLimitOpen] = useState(false);
  const [keys, setKeys] = useState(KEYS);
  const [invoices, setInvoices] = useState(INVOICES);
  const due = invoices.filter((i) => i.status === "due").length;
  const openLimit = () => setLimitOpen(true);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-paper text-ink">
      <header className="flex h-14 shrink-0 items-center gap-3 px-4 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] sm:px-6">
        <Mark />
        <p className="truncate text-[14px] font-medium tracking-[-0.01em]">
          <span className="max-sm:hidden">Astabyte </span>AI Gateway
        </p>
        <span aria-hidden className="text-mute max-sm:hidden">
          /
        </span>
        <p className="truncate text-[14px] text-ink-2 max-sm:hidden">Kopi Senja Labs</p>
        <Badge size="sm" tone="accent" className="max-sm:hidden">
          Pro
        </Badge>
        <div className="ml-auto flex items-center gap-3">
          <Badge size="sm" variant="outline" tone="success" dot className="max-md:hidden">
            All systems normal
          </Badge>
          <a href="#docs" onClick={(e) => e.preventDefault()} className="rounded-md px-2 py-1 text-[13px] text-ink-2 outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 max-sm:hidden">
            Docs
          </a>
          <Avatar name="Rani Pratama" size="sm" status="online" />
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-[1120px] px-4 pb-10 pt-6 sm:px-8">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-[22px] font-medium tracking-[-0.03em]">Account</h1>
              <p className="mt-1 text-[13px] text-mute">Keys, usage and billing for Kopi Senja Labs. November resets in 1 day.</p>
            </div>
            <p className="text-[13px] tabular-nums text-ink-2">
              {rp(SPEND_TOTAL)} <span className="text-mute">of {rp(limit)} this month</span>
            </p>
          </div>
          <Tabs
            label="Account sections"
            value={tab}
            onChange={setTab}
            tabs={[
              {
                value: "keys",
                label: "Keys",
                count: keys.length,
                content: (
                  <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <ApiKeys
                      defaultKeys={keys}
                      scopes={SCOPES}
                      onCreate={async (input) => {
                        const made = await createKey(input);
                        setKeys((k) => [made.key, ...k]);
                        return made;
                      }}
                      onRevoke={(id) => setKeys((k) => k.filter((x) => x.id !== id))}
                      title="API keys"
                      description="Keys call the gateway from your servers. Never ship one in a browser or a mobile app."
                    />
                    <QuickStart />
                  </div>
                ),
              },
              { value: "usage", label: "Usage & billing", content: <UsageTab limit={limit} onLimit={openLimit} /> },
              { value: "invoices", label: "Invoices", ...(due ? { count: due } : {}), content: <InvoicesTab list={invoices} onPaid={(n) => setInvoices((l) => l.map((x) => (x.number === n ? { ...x, status: "paid" } : x)))} /> },
              { value: "settings", label: "Settings", content: <SettingsTab limit={limit} onLimit={openLimit} /> },
            ]}
          />
        </div>
      </main>

      <LimitDialog open={limitOpen} onOpenChange={setLimitOpen} limit={limit} onSave={setLimit} />
    </div>
  );
}
