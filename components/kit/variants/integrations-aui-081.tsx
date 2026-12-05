"use client";

import { useEffect, useRef, useState } from "react";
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

const BTN =
  "inline-flex h-8 shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13px] font-medium outline-none transition-[background-color,color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-45";
const OUTLINE = `${BTN} bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] hover:bg-paper-2`;

const Icon = ({ d, className = "h-3.5 w-3.5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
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
    synced: { d: CHECK, text: "Synced", tone: "text-ink-2" },
    syncing: { d: SYNC, text: "Syncing", tone: "text-brand" },
    error: { d: WARN, text: "Failed", tone: "text-ink" },
    paused: { d: PAUSE, text: "Paused", tone: "text-mute" },
  }[app.state];
  return (
    <span className={cx("inline-flex items-center gap-1.5 text-[12.5px] font-medium", map.tone)}>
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
        on ? "bg-ink" : "bg-[color-mix(in_srgb,var(--color-ink)_16%,transparent)]",
      )}
    >
      <span
        aria-hidden
        className={cx(
          "absolute left-[2px] top-[2px] h-[18px] w-[18px] rounded-full bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]",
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
    <section aria-label={title} className={cx("aui081 w-full rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]", className)}>
      <style href="asta-integrations-aui-081" precedence="asta">{CSS}</style>
      <header className="flex flex-wrap items-end justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
        <div>
          <h3 className="text-[15px] font-medium tracking-[-0.01em] text-ink">{title}</h3>
          <p className="mt-0.5 text-[12.5px] text-mute">
            {loading ? "Checking connections…" : `${rows.length} connected · ${schedule.toLowerCase()}`}
          </p>
        </div>
        {!loading && failing > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-paper-2 px-2 py-1 text-[12px] font-medium text-ink">
            <Icon d={WARN} />
            {failing} needs attention
          </span>
        )}
      </header>

      {loading ? (
        <ul aria-busy="true" aria-label="Loading connected apps">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex items-center gap-3 border-b border-line px-4 py-3.5 last:border-0 sm:px-5">
              <span className="h-10 w-10 shrink-0 rounded-[10px] bg-paper-2" />
              <span className="flex flex-1 flex-col gap-2">
                <span className="h-3 w-28 rounded-full bg-paper-2" />
                <span className="h-2.5 w-44 max-w-full rounded-full bg-paper-2" />
              </span>
              <span className="h-8 w-24 rounded-md bg-paper-2 max-sm:hidden" />
            </li>
          ))}
        </ul>
      ) : rows.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-[14px] font-medium text-ink">No apps connected yet</p>
          <p className="mt-1 text-[13px] text-mute">Connect an app from the directory and its syncs show up here.</p>
        </div>
      ) : (
        <ul>
          {rows.map((app) => {
            const busy = app.state === "syncing";
            return (
              <li key={app.id} className="border-b border-line px-4 py-3.5 last:border-0 sm:px-5">
                <div className="flex items-center gap-3">
                  <IntegrationGlyph name={app.name} mark={app.mark} shape={app.shape} filled={app.filled} className={cx(app.state === "paused" && "opacity-60")} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="truncate text-[14px] font-medium text-ink">{app.name}</span>
                      <StateLabel app={app} />
                    </div>
                    <p className="mt-0.5 truncate text-[12.5px] text-mute">
                      {app.target}
                      {app.lastSync && <span> · {busy ? "started just now" : `last run ${app.lastSync}`}</span>}
                      {!busy && app.records != null && app.state !== "error" && <span className="max-sm:hidden"> · {fmt(app.records)} records</span>}
                    </p>
                  </div>
                  <button type="button" className={cx(OUTLINE, "max-sm:w-8 max-sm:px-0")} disabled={busy} onClick={() => sync(app)} aria-label={`Sync ${app.name} now`}>
                    <span data-spin={busy ? "" : undefined} className="inline-flex" style={busy ? { animation: "aui081-spin 1s linear infinite" } : undefined}>
                      <Icon d={SYNC} />
                    </span>
                    <span className="max-sm:hidden">{busy ? "Syncing" : "Sync now"}</span>
                  </button>
                  <Toggle on={app.state !== "paused"} label={`Scheduled syncs for ${app.name}`} disabled={busy} onChange={(v) => toggle(app, v)} />
                </div>
                {app.state === "error" && app.error && (
                  <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-paper-2 px-3 py-2.5 sm:ml-[52px]" style={{ animation: "aui081-in .3s cubic-bezier(.16,1,.3,1) both" }}>
                    <p className="flex min-w-0 items-start gap-2 text-[12.5px] text-ink-2">
                      <Icon d={WARN} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
                      {app.error}
                    </p>
                    <button type="button" className={cx(BTN, "h-7 bg-ink px-2.5 text-[12.5px] text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]")} onClick={() => reconnect(app)}>
                      Reconnect {app.name}
                    </button>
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
