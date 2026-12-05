"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

/** The outline the monogram sits in. Monochrome, so apps are told apart by shape and letter. */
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

const DEFAULT_CATEGORIES: IntegrationCategory[] = [
  { value: "communication", label: "Communication" },
  { value: "developer", label: "Developer" },
  { value: "data", label: "Data" },
  { value: "payments", label: "Payments" },
];

type Phase = "connecting" | "error" | "confirm" | "disconnecting";
type CardState = { phase: Phase; message?: string };

const KEYFRAMES = `@keyframes kit-ig-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes kit-ig-pulse { 50% { opacity: .45 } }
@keyframes kit-ig-spin { to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: reduce) { .kit-ig, .kit-ig * { animation-duration: 0s !important; transition-duration: 0s !important } .kit-ig [data-ig-spin] { animation: none !important } .kit-ig [data-ig-pulse] { animation: none !important } }`;

const BTN =
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium tracking-[-0.01em] outline-none transition-[background-color,color,box-shadow,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none";
const SOLID = `${BTN} h-8 px-3 text-[13px] bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.16),0_6px_14px_-8px_rgb(0_0_0/0.45)] hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]`;
const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const OUTLINE = `${BTN} h-8 px-3 text-[13px] bg-paper text-ink ${LINE} hover:bg-paper-2`;
const GHOST = `${BTN} h-8 px-3 text-[13px] text-ink-2 hover:bg-paper-2 hover:text-ink`;
const CARD = "flex min-h-[204px] flex-col rounded-[12px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_rgb(0_0_0/0.04)]";
const GRID = "grid grid-cols-1 gap-3 @min-[560px]:grid-cols-2 @min-[820px]:grid-cols-3";

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const SEARCH = "M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.5 15.5 20 20";
const X = "M6 6l12 12M18 6 6 18";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";
const PLUG = "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0ZM12 17v4";
const LOCK = "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3";

const SHAPES: Record<IntegrationShape, string> = {
  circle: "M20 5a15 15 0 1 0 0 30a15 15 0 1 0 0-30Z",
  square: "M12 5h16a7 7 0 0 1 7 7v16a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7V12a7 7 0 0 1 7-7Z",
  hex: "M20 4.5 33.5 12.25v15.5L20 35.5 6.5 27.75v-15.5Z",
  diamond: "M20 3.5 36.5 20 20 36.5 3.5 20Z",
  bubble: "M11 6h18a6 6 0 0 1 6 6v11a6 6 0 0 1-6 6h-9l-7 6v-6h-2a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6Z",
  ring: "M20 5a15 15 0 1 0 0 30a15 15 0 1 0 0-30ZM20 10a10 10 0 1 1 0 20a10 10 0 1 1 0-20Z",
};

/** A generic monogram mark: a shape plus one or two letters. Never a real brand. */
export function IntegrationGlyph({ name, mark, shape = "square", filled, className }: Pick<Integration, "name" | "mark" | "shape" | "filled"> & { className?: string }) {
  const text = (mark ?? name.trim()[0] ?? "?").slice(0, 2);
  const solid = filled && shape !== "ring";
  return (
    <span aria-hidden className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-paper-2 text-ink", className)}>
      <svg viewBox="0 0 40 40" className="h-8 w-8">
        <path d={SHAPES[shape]} fill={solid ? "currentColor" : "none"} fillRule="evenodd" stroke="currentColor" strokeWidth={solid ? 0 : 2} strokeLinejoin="round" />
        {shape !== "ring" && (
          <text x="20" y={shape === "bubble" ? 18.5 : 20.5} textAnchor="middle" dominantBaseline="central" fontSize={text.length > 1 || shape === "diamond" ? 11 : 14} fontWeight={600} letterSpacing="-0.02em" fill={solid ? "var(--color-paper)" : "currentColor"}>
            {text}
          </text>
        )}
      </svg>
    </span>
  );
}

const Spinner = () => (
  <svg data-ig-spin viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden style={{ animation: "kit-ig-spin .8s linear infinite" }}>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
    <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Without `onConnect` it pretends: waits a moment and succeeds. */
const demoConnect = () => new Promise<void>((r) => setTimeout(r, 900));
const reason = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback);

/**
 * An integrations page: search, category tabs with counts and a Connected filter over a grid of app cards. Connect
 * runs async with a pending button, then the card shows Connected with Manage and Disconnect. Disconnect asks inline
 * first. A failed connect shows the reason with a retry. Covers loading, empty search and load errors.
 */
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
}: IntegrationsProps) {
  const [apps, setApps] = useState(defaultIntegrations);
  const [query, setQuery] = useState(defaultQuery);
  const [tab, setTab] = useState("all");
  const [onlyConnected, setOnlyConnected] = useState(false);
  const [cards, setCards] = useState<Record<string, CardState>>({});
  const [status, setStatus] = useState("");
  const [focusTick, setFocusTick] = useState(0);
  const focusRef = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const id = useId();

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Focus moves after the DOM updates, as card footers swap states.
  const setFocusTo = (key: string) => {
    focusRef.current = key;
    setFocusTick((t) => t + 1);
  };
  useEffect(() => {
    if (!focusRef.current) return;
    const want = root.current?.querySelector<HTMLElement>(`[data-ig-focus="${focusRef.current}"]`);
    (want ?? root.current?.querySelector<HTMLElement>('[data-ig-focus="list"]'))?.focus();
    focusRef.current = null;
  }, [focusTick]);

  const setCard = (appId: string, s: CardState | null) =>
    setCards((all) => {
      const next = { ...all };
      if (s) next[appId] = s;
      else delete next[appId];
      return next;
    });

  const q = query.trim().toLowerCase();
  const matches = useMemo(() => apps.filter((a) => (!q || `${a.name} ${a.description}`.toLowerCase().includes(q)) && (!onlyConnected || a.connected)), [apps, q, onlyConnected]);
  const tabs = [{ value: "all", label: "All" }, ...categories];
  const count = (v: string) => (v === "all" ? matches.length : matches.filter((a) => a.category === v).length);
  const shown = tab === "all" ? matches : matches.filter((a) => a.category === tab);
  const connectedCount = apps.filter((a) => a.connected).length;
  const labelOf = (v: string) => categories.find((c) => c.value === v)?.label ?? v;
  const busy = loading || !!error;

  const connect = async (a: Integration) => {
    setCard(a.id, { phase: "connecting" });
    setStatus(`Connecting ${a.name}…`);
    setFocusTo(`connect-${a.id}`);
    try {
      const res = await onConnect(a.id);
      if (!alive.current) return;
      setApps((all) => all.map((x) => (x.id === a.id ? { ...x, connected: true, account: (res && res.account) || x.account } : x)));
      setCard(a.id, null);
      setStatus(`${a.name} connected.`);
      setFocusTo(`manage-${a.id}`);
    } catch (e) {
      if (!alive.current) return;
      const message = reason(e, `Couldn't reach ${a.name}. Check that you're signed in there, then try again.`);
      setCard(a.id, { phase: "error", message });
      setStatus(`${a.name} didn't connect. ${message}`);
      setFocusTo(`retry-${a.id}`);
    }
  };

  const askDisconnect = (a: Integration) => {
    setCard(a.id, { phase: "confirm" });
    setFocusTo(`keep-${a.id}`);
  };
  const keep = (a: Integration) => {
    setCard(a.id, null);
    setFocusTo(`disconnect-${a.id}`);
  };
  const disconnect = async (a: Integration) => {
    setCard(a.id, { phase: "disconnecting" });
    setStatus(`Disconnecting ${a.name}…`);
    setFocusTo(`busy-${a.id}`);
    try {
      await onDisconnect?.(a.id);
      if (!alive.current) return;
      setApps((all) => all.map((x) => (x.id === a.id ? { ...x, connected: false, account: undefined } : x)));
      setCard(a.id, null);
      setStatus(`${a.name} disconnected.`);
      setFocusTo(onlyConnected ? "list" : `connect-${a.id}`);
    } catch (e) {
      if (!alive.current) return;
      const message = reason(e, `Couldn't disconnect ${a.name}. It's still connected. Try again in a moment.`);
      setCard(a.id, { phase: "error", message });
      setStatus(message);
      setFocusTo(`retry-${a.id}`);
    }
  };

  const clearSearch = () => {
    setQuery("");
    setStatus("Search cleared.");
    setFocusTo("search");
  };
  const showAll = () => {
    setOnlyConnected(false);
    setFocusTo("filter");
  };

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.value === tab);
    const next = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setTab(tabs[next].value);
    setFocusTo(`tab-${tabs[next].value}`);
  };

  const footer = (a: Integration) => {
    const s = cards[a.id];
    if (s?.phase === "error")
      return (
        <div role="alert" className="flex flex-col gap-2.5" style={{ animation: `kit-ig-in .25s ${CURVE}` }}>
          <p className="flex items-start gap-1.5 text-[12.5px] font-medium leading-snug text-ink">
            <Icon d={WARN} className="mt-px h-3.5 w-3.5 shrink-0" />
            {s.message}
          </p>
          <div className="flex gap-2">
            <button type="button" data-ig-focus={`retry-${a.id}`} onClick={() => (a.connected ? disconnect(a) : connect(a))} className={SOLID}>
              {a.connected ? "Try disconnecting again" : "Try again"}
            </button>
            <button type="button" onClick={() => (setCard(a.id, null), setFocusTo(a.connected ? `disconnect-${a.id}` : `connect-${a.id}`))} className={GHOST}>
              Dismiss
            </button>
          </div>
        </div>
      );
    if (s?.phase === "confirm")
      return (
        <div role="group" aria-label={`Confirm disconnecting ${a.name}`} onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), keep(a))} className="flex flex-col gap-2.5" style={{ animation: `kit-ig-in .25s ${CURVE}` }}>
          <p className="text-[12.5px] leading-snug text-ink-2">Disconnect {a.name}? Syncing stops right away. You can connect it again later.</p>
          <div className="flex gap-2">
            <button type="button" data-ig-focus={`keep-${a.id}`} onClick={() => keep(a)} className={OUTLINE}>
              Keep connected
            </button>
            <button type="button" onClick={() => disconnect(a)} className={SOLID}>
              Disconnect
            </button>
          </div>
        </div>
      );
    if (s?.phase === "disconnecting")
      return (
        <button type="button" data-ig-focus={`busy-${a.id}`} aria-disabled="true" aria-busy="true" className={cx(OUTLINE, "self-start text-ink-2")}>
          <Spinner />
          Disconnecting…
        </button>
      );
    if (a.connected)
      return (
        <div className="flex gap-2">
          <button
            type="button"
            data-ig-focus={`manage-${a.id}`}
            aria-label={`Manage ${a.name}`}
            onClick={() => {
              setStatus(`Opening ${a.name} settings.`);
              onManage?.(a.id);
            }}
            className={OUTLINE}
          >
            Manage
          </button>
          <button type="button" data-ig-focus={`disconnect-${a.id}`} aria-label={`Disconnect ${a.name}`} onClick={() => askDisconnect(a)} className={GHOST}>
            Disconnect
          </button>
        </div>
      );
    const pending = s?.phase === "connecting";
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button
          type="button"
          data-ig-focus={`connect-${a.id}`}
          aria-label={pending ? `Connecting ${a.name}` : `Connect ${a.name}`}
          aria-disabled={pending || undefined}
          aria-busy={pending || undefined}
          disabled={!!a.unavailable}
          onClick={() => !pending && connect(a)}
          className={cx(SOLID, pending && "opacity-70")}
        >
          {pending && <Spinner />}
          {pending ? "Connecting…" : "Connect"}
        </button>
        {a.unavailable && (
          <span className="inline-flex items-center gap-1 text-[12px] text-mute">
            <Icon d={LOCK} className="h-3.5 w-3.5" />
            {a.unavailable}
          </span>
        )}
      </div>
    );
  };

  return (
    <div ref={root} className={cx("kit-ig @container w-full text-ink", className)}>
      <style href="asta-integrations" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>

      <header className="max-w-[560px]">
        <h3 className="text-[17px] font-medium tracking-[-0.02em]">{title}</h3>
        {description && <p className="mt-1 text-[13px] leading-relaxed text-mute">{description}</p>}
      </header>

      <div className="mt-5 flex flex-col gap-3 @min-[640px]:flex-row @min-[640px]:items-center">
        <div className="relative min-w-0 flex-1">
          <Icon d={SEARCH} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
          <input
            type="search"
            name="q"
            autoComplete="off"
            enterKeyHint="search"
            aria-label="Search integrations"
            aria-controls={`${id}-panel`}
            data-ig-focus="search"
            placeholder="Search, e.g. invoices"
            value={query}
            disabled={busy}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && query && (e.preventDefault(), clearSearch())}
            className={cx("h-10 w-full rounded-lg bg-paper pl-9 pr-9 text-[16px] text-ink outline-none transition-shadow duration-200 placeholder:text-mute disabled:opacity-60 sm:text-[14px] [&::-webkit-search-cancel-button]:appearance-none", LINE, "hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_24%,transparent)] focus:!shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]")}
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={clearSearch} className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-mute outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
              <Icon d={X} className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          data-ig-focus="filter"
          aria-pressed={onlyConnected}
          aria-controls={`${id}-panel`}
          disabled={busy}
          onClick={() => setOnlyConnected((v) => !v)}
          className={cx(OUTLINE, "h-10 self-start @min-[640px]:self-auto aria-pressed:bg-[color-mix(in_srgb,var(--color-brand)_8%,var(--color-paper))] aria-pressed:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_45%,transparent)]")}
        >
          <span aria-hidden className={cx("grid h-4 w-4 place-items-center rounded-[5px] transition-colors", onlyConnected ? "bg-brand text-on-brand" : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]")}>
            {onlyConnected && <Icon d={CHECK} className="h-3 w-3" />}
          </span>
          Connected only
          <span className="tabular-nums text-mute">{connectedCount}</span>
        </button>
      </div>

      <div role="tablist" aria-label="Categories" onKeyDown={onTabKey} className="mt-4 -mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {tabs.map((t) => {
          const on = t.value === tab;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              id={`${id}-tab-${t.value}`}
              data-ig-focus={`tab-${t.value}`}
              aria-selected={on}
              aria-controls={`${id}-panel`}
              tabIndex={on ? 0 : -1}
              disabled={busy}
              onClick={() => setTab(t.value)}
              className={cx(
                "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[13px] outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45",
                on ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2 hover:text-ink",
              )}
            >
              {t.label}
              <span className={cx("min-w-[18px] rounded-[5px] px-1 text-center text-[11.5px] tabular-nums leading-[18px]", on ? "bg-paper/18 text-paper" : "bg-ink/6 text-ink-2")}>{busy ? "–" : count(t.value)}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${tab}`} className="mt-4">
        <h4 data-ig-focus="list" tabIndex={-1} className="sr-only">
          {shown.length} {shown.length === 1 ? "integration" : "integrations"}
          {tab !== "all" && ` in ${labelOf(tab)}`}
          {q && ` matching ${query.trim()}`}
        </h4>

        {loading ? (
          <ul aria-busy="true" aria-label="Loading integrations" className={GRID}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <li key={i} data-ig-pulse className={cx(CARD, "gap-3")} style={{ animation: `kit-ig-pulse 1.6s ease-in-out ${i * 120}ms infinite` }}>
                <span className="h-10 w-10 rounded-[10px] bg-ink/8" />
                <span className="mt-1 h-3 w-28 rounded-full bg-ink/8" />
                <span className="h-2.5 w-full rounded-full bg-ink/6" />
                <span className="h-2.5 w-2/3 rounded-full bg-ink/6" />
                <span className="mt-auto h-8 w-20 rounded-md bg-ink/8" />
              </li>
            ))}
          </ul>
        ) : error ? (
          <div role="alert" className="flex flex-col items-center rounded-[12px] bg-paper-2 px-6 py-12 text-center">
            <Icon d={WARN} className="h-5 w-5 text-ink" />
            <p className="mt-3 text-[14px] font-medium">{error}</p>
            <p className="mt-1 text-[12.5px] text-mute">Connected apps keep syncing. Only this page couldn&apos;t load.</p>
            {onRetry && (
              <button type="button" onClick={onRetry} className={cx(OUTLINE, "mt-4")}>
                Try again
              </button>
            )}
          </div>
        ) : shown.length === 0 ? (
          <div className="flex flex-col items-center rounded-[12px] bg-paper-2 px-6 py-12 text-center" style={{ animation: `kit-ig-in .3s ${CURVE}` }}>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-paper text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
              <Icon d={q ? SEARCH : PLUG} className="h-5 w-5" />
            </span>
            <p className="mt-4 max-w-full break-words text-[14px] font-medium">
              {q ? <>No integrations match &ldquo;{query.trim()}&rdquo;</> : onlyConnected ? "Nothing connected here yet" : apps.length ? `No ${labelOf(tab)} integrations yet` : "No integrations available"}
            </p>
            <p className="mt-1 max-w-[320px] text-[12.5px] text-mute">{q ? "Check the spelling or try a broader word, like the job it does." : onlyConnected ? "Connect an app and it shows up here." : "New apps are added often. Check back soon."}</p>
            {q ? (
              <button type="button" onClick={clearSearch} className={cx(OUTLINE, "mt-5")}>
                Clear search
              </button>
            ) : (
              onlyConnected && (
                <button type="button" onClick={showAll} className={cx(OUTLINE, "mt-5")}>
                  Show all integrations
                </button>
              )
            )}
          </div>
        ) : (
          <ul aria-label={tab === "all" ? "All integrations" : labelOf(tab)} className={GRID}>
            {shown.map((a) => (
              <li key={a.id} className={cx(CARD, a.connected && "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_30%,transparent),0_1px_2px_rgb(0_0_0/0.04)]")} style={{ animation: `kit-ig-in .35s ${CURVE}` }}>
                <div className="flex items-start justify-between gap-3">
                  <IntegrationGlyph name={a.name} mark={a.mark} shape={a.shape} filled={a.filled} />
                  {a.connected && (
                    <span className="inline-flex items-center gap-1 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,var(--color-paper))] px-1.5 text-[11.5px] font-medium leading-[22px] text-brand" style={{ animation: `kit-ig-in .3s ${CURVE}` }}>
                      <Icon d={CHECK} className="h-3 w-3" />
                      Connected
                    </span>
                  )}
                </div>
                <h5 title={a.name} className="mt-3 truncate text-[14px] font-medium tracking-[-0.01em]">
                  {a.name}
                </h5>
                <p className="mt-0.5 truncate text-[12px] text-mute">
                  {labelOf(a.category)}
                  {a.connected && a.account && <> · {a.account}</>}
                </p>
                <p title={a.description} className="mt-2 line-clamp-2 flex-1 text-[13px] leading-snug text-ink-2">
                  {a.description}
                </p>
                <div className="mt-4">{footer(a)}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Integrations;
