"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { IntegrationGlyph, type IntegrationShape } from "@/components/kit/integrations";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui081-spin { to { transform: rotate(360deg) } }
@keyframes aui081-in { from { opacity: 0; transform: translateY(-3px) } }
@media (prefers-reduced-motion: reduce) { .aui081 [data-spin] { animation: none !important } .aui081 * { transition-duration: 0s !important; animation-duration: 0s !important } }`;

export type SyncState = "synced" | "syncing" | "error" | "paused";

export interface SyncApp {
  id: string;
  name: string;
  /** One or two letters for the glyph. */
  mark?: string;
  shape?: IntegrationShape;
  filled?: boolean;
  /** What it syncs, e.g. "Orders → Finance workbook". */
  target: string;
  state: SyncState;
  /** Last successful sync, in words, e.g. "4 min ago". */
  lastSync?: string;
  /** Records moved in the last run. */
  records?: number;
  /** Why the last run failed. Shown with a Reconnect button. */
  error?: string;
}

export interface IntegrationSyncListProps {
  /** Starting rows. The list keeps its own state after that. */
  apps?: SyncApp[];
  /** Run a sync now. Resolve with the new record count, or reject with an Error to show its message. */
  onSync?: (id: string) => Promise<number | void>;
  /** Pause or resume scheduled syncs. */
  onToggle?: (id: string, enabled: boolean) => void;
  /** Called from the error row. Resolve once the app is authorised again and a sync runs straight after. */
  onReconnect?: (id: string) => Promise<void> | void;
  /** Shows placeholder rows in the final layout. */
  loading?: boolean;
  title?: string;
  /** How often scheduled syncs run, shown in the header. */
  schedule?: string;
  className?: string;
}

const DEMO: SyncApp[] = [
  { id: "gridbook", name: "Gridbook", mark: "G", shape: "square", target: "Orders → Finance workbook", state: "synced", lastSync: "4 min ago", records: 1284 },
  { id: "tablewell", name: "Tablewell", mark: "T", shape: "circle", filled: true, target: "All tables → warehouse", state: "synced", lastSync: "12 min ago", records: 48210 },
  { id: "ledgerly", name: "Ledgerly", mark: "L", shape: "circle", target: "Invoices → ledger", state: "error", lastSync: "2 h ago", error: "The access token expired. Reconnect to keep syncing." },
  { id: "metricbay", name: "Metricbay", mark: "Mb", shape: "hex", target: "Product events", state: "paused", lastSync: "Yesterday" },
];

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const WELL = "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const SYNC = "M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const WARN = "M12 8v5M12 16.5h.01M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z";
const PAUSE = "M9 6v12M15 6v12";

const fmt = (n: number) => n.toLocaleString("en-US");

/** State in words with an icon, so it never rests on colour. */
function StateLabel({ app }: { app: SyncApp }) {
  const map = {
    synced: { d: CHECK, text: "Synced", tone: `${WELL} text-ink-2` },
    syncing: { d: SYNC, text: "Syncing", tone: "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" },
    error: { d: WARN, text: "Failed", tone: "bg-ink text-paper" },
    paused: { d: PAUSE, text: "Paused", tone: `${WELL} text-mute` },
  }[app.state];
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium leading-none [&_svg]:h-3 [&_svg]:w-3", map.tone)}>
      <span data-spin={app.state === "syncing" ? "" : undefined} className="inline-flex" style={app.state === "syncing" ? { animation: "aui081-spin 1s linear infinite" } : undefined}>
        <Icon d={map.d} />
      </span>
      {map.text}
    </span>
  );
}

function Toggle({ on, label, onChange, disabled }: { on: boolean; label: string; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={cx(
        "relative h-[22px] w-[38px] shrink-0 rounded-full outline-none transition-[background-color] duration-200 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-45",
        on ? "bg-ink shadow-[inset_0_1px_2px_rgb(0_0_0/0.3)]" : "bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)]",
      )}
    >
      <span
        aria-hidden
        className={cx(
          "absolute left-[2px] top-[2px] h-[18px] w-[18px] rounded-full bg-paper shadow-[0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_3px_rgb(0_0_0/0.2)] transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]",
          on && "translate-x-[16px]",
        )}
      />
    </button>
  );
}

const demoSync = () => new Promise<number>((r) => setTimeout(() => r(Math.round(40 + Math.random() * 400)), 1400));

/**
 * The connected side of integrations: one row per app with what it syncs, the last run and a Sync now button.
 * A switch pauses scheduled runs. A failed run shows its reason and a Reconnect button in the row.
 */
export function IntegrationSyncList({ apps = DEMO, onSync, onToggle, onReconnect, loading, title = "Connected apps", schedule = "Every 15 minutes", className }: IntegrationSyncListProps) {
  const [rows, setRows] = useState(apps);
  const [note, setNote] = useState("");
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const patch = (id: string, p: Partial<SyncApp>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  async function sync(app: SyncApp) {
    const before = app.state;
    patch(app.id, { state: "syncing", error: undefined });
    setNote(`Syncing ${app.name}…`);
    try {
      const n = await (onSync ?? demoSync)(app.id);
      if (!alive.current) return;
      patch(app.id, { state: before === "paused" ? "paused" : "synced", lastSync: "Just now", records: typeof n === "number" ? n : app.records });
      setNote(`${app.name} synced${typeof n === "number" ? `, ${fmt(n)} records` : ""}.`);
    } catch (e) {
      if (!alive.current) return;
      const msg = e instanceof Error && e.message ? e.message : "The sync failed. Try again in a minute.";
      patch(app.id, { state: "error", error: msg });
      setNote(`${app.name} failed: ${msg}`);
    }
  }

  async function reconnect(app: SyncApp) {
    patch(app.id, { state: "syncing", error: undefined });
    setNote(`Reconnecting ${app.name}…`);
    try {
      await (onReconnect ?? (() => new Promise<void>((r) => setTimeout(r, 700))))(app.id);
      if (alive.current) await sync({ ...app, state: "synced" });
    } catch (e) {
      if (!alive.current) return;
      const msg = e instanceof Error && e.message ? e.message : "Reconnecting failed. Try again.";
      patch(app.id, { state: "error", error: msg });
      setNote(msg);
    }
  }

  const toggle = (app: SyncApp, on: boolean) => {
    patch(app.id, { state: on ? "synced" : "paused" });
    onToggle?.(app.id, on);
    setNote(on ? `${app.name} resumed.` : `${app.name} paused. Nothing syncs until you resume it.`);
  };

  const failing = rows.filter((r) => r.state === "error").length;

  return (
    <section aria-label={title} className={cx("aui081 w-full", CARD, className)}>
      <style href="asta-integrations-aui-081" precedence="asta">{CSS}</style>
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        <div>
          <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{title}</h3>
          <p className="mt-0.5 text-[13px] text-mute">
            {loading ? "Checking connections…" : `${rows.length} connected · ${schedule.toLowerCase()}`}
          </p>
        </div>
        {!loading && failing > 0 && (
          <span className={cx("inline-flex items-center gap-1.5 rounded-[6px] px-1.5 py-1 text-[11.5px] font-medium tabular-nums text-ink", WELL)}>
            <Icon d={WARN} className="h-3.5 w-3.5" />
            {failing} needs attention
          </span>
        )}
      </header>

      {loading ? (
        <ul aria-busy="true" aria-label="Loading connected apps" className="px-2 pb-2 sm:px-3 sm:pb-3">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex min-h-[64px] items-center gap-3 px-3 py-3">
              <span className="h-10 w-10 shrink-0 animate-pulse rounded-[10px] bg-paper-2 motion-reduce:animate-none" />
              <span className="flex flex-1 flex-col gap-2">
                <span className="h-3 w-28 rounded-full bg-paper-2" />
                <span className="h-2.5 w-44 max-w-full rounded-full bg-paper-2" />
              </span>
              <span className="h-8 w-24 rounded-[7px] bg-paper-2 max-sm:hidden" />
            </li>
          ))}
        </ul>
      ) : rows.length === 0 ? (
        <div className={cx("mx-5 mb-5 rounded-[10px] px-5 py-10 text-center sm:mx-6 sm:mb-6", WELL)}>
          <span className="mx-auto mb-3 flex h-8 w-8 items-center justify-center rounded-[8px] bg-paper text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">
            <Icon d={SYNC} />
          </span>
          <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">No apps connected yet</p>
          <p className="mx-auto mt-1 max-w-[280px] text-pretty text-[13px] text-mute">Connect an app from the directory and its syncs show up here.</p>
        </div>
      ) : (
        <ul className="px-2 pb-2 sm:px-3 sm:pb-3">
          {rows.map((app) => {
            const busy = app.state === "syncing";
            return (
              <li key={app.id} className="rounded-[10px] px-3 py-3 transition-[background-color] duration-150 hover:bg-paper-2/70">
                <div className="flex items-center gap-3">
                  <IntegrationGlyph name={app.name} mark={app.mark} shape={app.shape} filled={app.filled} className={cx(app.state === "paused" && "opacity-60")} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{app.name}</span>
                      <StateLabel app={app} />
                    </div>
                    <p className="mt-1 truncate text-[12.5px] tabular-nums text-mute">
                      {app.target}
                      {app.lastSync && <span> · {busy ? "started just now" : `last run ${app.lastSync}`}</span>}
                      {!busy && app.records != null && app.state !== "error" && <span className="max-sm:hidden"> · {fmt(app.records)} records</span>}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="max-sm:w-8 max-sm:!px-0" disabled={busy} onClick={() => sync(app)} aria-label={`Sync ${app.name} now`}>
                    <span data-spin={busy ? "" : undefined} className="inline-flex" style={busy ? { animation: "aui081-spin 1s linear infinite" } : undefined}>
                      <Icon d={SYNC} />
                    </span>
                    <span className="max-sm:hidden">{busy ? "Syncing" : "Sync now"}</span>
                  </Button>
                  <Toggle on={app.state !== "paused"} label={`Scheduled syncs for ${app.name}`} disabled={busy} onChange={(v) => toggle(app, v)} />
                </div>
                {app.state === "error" && app.error && (
                  <div role="alert" className={cx("mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-[10px] py-2.5 pl-3 pr-2.5 sm:ml-[52px]", WELL)} style={{ animation: "aui081-in .3s cubic-bezier(.16,1,.3,1) both" }}>
                    <p className="flex min-w-0 flex-1 items-start gap-2 text-pretty text-[12.5px] leading-relaxed text-ink-2">
                      <Icon d={WARN} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
                      {app.error}
                    </p>
                    <Button variant="solid" size="xs" onClick={() => reconnect(app)}>
                      Reconnect {app.name}
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="sr-only" aria-live="polite">
        {note}
      </p>
    </section>
  );
}

export default IntegrationSyncList;
