# Integrations (`integrations`)

Install: `pnpm dlx asta-ui@latest add integrations`. Import from `@/components/astabyte/integrations`. Page: https://ui.astabyte.com/integrations

## API

```tsx
export type IntegrationShape = "circle" | "square" | "hex" | "diamond" | "bubble" | "ring";

export interface Integration {
  id: string;
  name: string;
  /** One line about what it does once connected. */
  description: string;
  /** A `value` from `categories`. */
  category: string;
  /** One or two letters for the glyph. Defaults to the first letter of the name. */
  mark?: string;
  shape?: IntegrationShape;
  /** Solid glyph instead of an outline. */
  filled?: boolean;
  connected?: boolean;
  /** Shown under the name once connected, e.g. "#ops-alerts". */
  account?: string;
  /** Why it can't be connected, e.g. "Needs the Scale plan". Disables Connect. */
  unavailable?: string;
}

export interface IntegrationCategory {
  value: string;
  label: string;
}

export interface IntegrationsProps {
  defaultIntegrations?: Integration[];
  categories?: IntegrationCategory[];
  /** Run the connect flow on your server. Resolve (optionally with the account name) or reject to show an error. */
  onConnect?: (id: string) => Promise<{ account?: string } | void> | { account?: string } | void;
  /** Called after the user confirms. Reject to keep it connected and show an error. */
  onDisconnect?: (id: string) => Promise<void> | void;
  onManage?: (id: string) => void;
  /** Shows a placeholder grid in the final layout. */
  loading?: boolean;
  /** Load error. Shown instead of the grid, with a retry button when `onRetry` is set. */
  error?: string | null;
  onRetry?: () => void;
  /** Start with this search text. */
  defaultQuery?: string;
  title?: string;
  description?: ReactNode;
  className?: string;
}

export function IntegrationGlyph({ name, mark, shape = "square", filled, className }: Pick<Integration, "name" | "mark" | "shape" | "filled"> & { className?: string })

export function Integrations({
  defaultIntegrations = [],
  categories = DEFAULT_CATEGORIES,
  onConnect = demoConnect,
  onDisconnect,
  onManage,
  loading,
  error,
  onRetry,
  defaultQuery = "",
  title = "Integrations",
  description = "Connect the tools your team already uses. Astabyte syncs with them in the background.",
  className,
}: IntegrationsProps)
```

## Example

```tsx
"use client";

import { useRef, useState } from "react";
import { Integrations, type Integration } from "@/components/astabyte/integrations";

// Invented apps with neutral names. Never real brands.
const APPS: Integration[] = [
  { id: "chatline", name: "Chatline", description: "Post deploy and billing alerts to a team channel.", category: "communication", mark: "C", shape: "bubble", filled: true, connected: true, account: "#ops-alerts" },
  { id: "mailbird", name: "Mailbird", description: "Send receipts and weekly digests from your own domain.", category: "communication", mark: "M", shape: "square" },
  { id: "signalbox", name: "Signalbox", description: "Page the on-call person when an incident opens.", category: "communication", mark: "S", shape: "ring" },
  { id: "repohub", name: "Repohub", description: "Link commits and pull requests to every deploy.", category: "developer", mark: "R", shape: "hex", filled: true, connected: true, account: "astabyte/web" },
  {
    id: "pipewright",
    name: "Pipewright Continuous Delivery for Monorepos",
    description: "Run builds per package, cache what didn't change and promote a release to production when every check is green across all of your workspaces.",
    category: "developer",
    mark: "Pw",
    shape: "square",
    filled: true,
  },
  { id: "hookline", name: "Hookline", description: "Forward any event to a signed webhook endpoint.", category: "developer", mark: "H", shape: "diamond" },
  { id: "gridbook", name: "Gridbook", description: "Mirror orders and customers into a shared sheet.", category: "data", mark: "G", shape: "square", connected: true, account: "Finance workbook" },
  { id: "tablewell", name: "Tablewell", description: "Sync every table to your warehouse each hour.", category: "data", mark: "T", shape: "circle", filled: true },
  { id: "metricbay", name: "Metricbay", description: "Send product events for funnels and retention.", category: "data", mark: "Mb", shape: "hex" },
  { id: "ledgerly", name: "Ledgerly", description: "Book invoices and payouts in your accounting ledger.", category: "payments", mark: "L", shape: "circle" },
  { id: "invoicery", name: "Invoicery", description: "Create and chase invoices in 30 currencies.", category: "payments", mark: "In", shape: "diamond", filled: true },
  { id: "tilldesk", name: "Tilldesk", description: "Take in-person card payments at the counter.", category: "payments", mark: "Td", shape: "square", unavailable: "Needs the Scale plan" },
];

const VIEWS = ["Apps", "No results", "Loading", "Error"] as const;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function IntegrationsDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Apps");
  // Ledgerly fails the first time, so the error and retry are easy to see.
  const tries = useRef(new Map<string, number>());

  async function connect(id: string) {
    await wait(1000);
    const n = (tries.current.get(id) ?? 0) + 1;
    tries.current.set(id, n);
    if (id === "ledgerly" && n === 1) throw new Error("Ledgerly didn't answer in time. Check that you're signed in there, then try again.");
    return { account: id === "mailbird" ? "mail.astabyte.com" : id === "signalbox" ? "Platform rota" : "Astabyte" };
  }

  return (
    <div className="flex min-h-[640px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <Integrations
        key={view}
        defaultIntegrations={APPS}
        defaultQuery={view === "No results" ? "spreadsheet robot" : ""}
        loading={view === "Loading"}
        error={view === "Error" ? "Couldn't load integrations" : null}
        onRetry={() => setView("Apps")}
        onConnect={connect}
        onDisconnect={() => wait(700)}
        className="max-w-[880px]"
      />
      <div role="group" aria-label="Preview state" className="flex flex-wrap justify-center gap-1 rounded-lg bg-paper-2 p-1">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className="h-7 rounded-md px-2.5 text-[12.5px] text-mute outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
```
