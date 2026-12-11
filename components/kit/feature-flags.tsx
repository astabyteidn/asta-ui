"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/kit/button";
import { Field, fieldInputClass as FIELD } from "@/components/kit/field";
import { Input } from "@/components/kit/input";
import { SegmentedControl } from "@/components/kit/segmented-control";
import { Select } from "@/components/kit/select";
import { Slider } from "@/components/kit/slider";
import { Switch } from "@/components/kit/switch";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

export type FlagEnv = "development" | "staging" | "production";

export interface FlagRule {
  id: string;
  /** e.g. "Workspace plan" "ends with" "@astabyte.com". */
  attribute: string;
  operator: string;
  value: string;
}

export interface FeatureFlag {
  /** Lowercase with dashes, e.g. "new-checkout". */
  key: string;
  name: string;
  description?: string;
  owner: string;
  updated: Date;
  envs: Record<FlagEnv, { on: boolean; rollout: number }>;
  rules?: FlagRule[];
}

/** A switch or rollout in one environment, or the whole rule list. */
export interface FlagChange {
  env?: FlagEnv;
  on?: boolean;
  rollout?: number;
  rules?: FlagRule[];
}

export type NewFeatureFlag = { key: string; name: string };

export type FlagAttribute = { label: string; operators: string[]; placeholder: string };

export interface FeatureFlagsProps {
  defaultFlags?: FeatureFlag[];
  /** Save a change on your server. Reject to roll it back and show an error. */
  onUpdate?: (key: string, change: FlagChange) => Promise<unknown> | void;
  /** Create the flag and return it. Reject to show an error. */
  onCreate?: (input: NewFeatureFlag) => Promise<FeatureFlag> | FeatureFlag;
  attributes?: FlagAttribute[];
  defaultEnv?: FlagEnv;
  /** Days without a change before a flag counts as stale. */
  staleDays?: number;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  title?: string;
  description?: ReactNode;
  className?: string;
}

const ENVS: { value: FlagEnv; label: string; short: string }[] = [
  { value: "development", label: "Development", short: "Dev" },
  { value: "staging", label: "Staging", short: "Staging" },
  { value: "production", label: "Production", short: "Prod" },
];
const FILTERS = ["All", "On", "Off", "Stale"] as const;
type Filter = (typeof FILTERS)[number];

const DEFAULT_ATTRS: FlagAttribute[] = [
  { label: "Workspace plan", operators: ["is", "is not"], placeholder: "Growth" },
  { label: "Email", operators: ["ends with", "is"], placeholder: "@astabyte.com" },
  { label: "Country", operators: ["is", "is not"], placeholder: "ID" },
];

const KEYFRAMES = `@keyframes kit-ff-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes kit-ff-fill { from { transform: scaleX(0) } }
@media (prefers-reduced-motion: reduce) { .kit-ff, .kit-ff * { animation-duration: 0s !important; transition-duration: 0s !important } }`;

const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const NOTE = "flex items-center gap-2 rounded-[10px] bg-ink/4 px-3 py-2 text-[12.5px] text-ink";
const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]";
const BOX = `flex flex-col items-center px-6 py-10 text-center ${CARD}`;
const TILE = "grid h-11 w-11 place-items-center rounded-[12px] bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-brand";
const COLS = "@2xl:grid-cols-[minmax(0,1fr)_150px_170px_52px]";
const CELL_LABEL = "text-[11.5px] text-mute @2xl:sr-only";
const rise = (s = 0.3) => ({ animation: `kit-ff-in ${s}s ${CURVE}` });

const DAY = 86_400_000;
const KEY_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
const envLabel = (e: FlagEnv) => ENVS.find((x) => x.value === e)!.label;
const omit = <T,>(o: Record<string, T>, k: string) => Object.fromEntries(Object.entries(o).filter(([x]) => x !== k));
const onOff = (b?: boolean) => (b ? "on" : "off");
const ago = (d: Date, now: Date) => {
  const m = Math.max(0, now.getTime() - d.getTime()) / 60_000;
  return m < 1 ? "just now" : m < 60 ? `${m | 0} min ago` : m < 1440 ? `${(m / 60) | 0} h ago` : `${(m / 1440) | 0} d ago`;
};

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);
const PLUS = "M12 5v14M5 12h14";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";
const FLAG = "M5 21V4M5 4h11l-2 4 2 4H5";
const X = "M6 6l12 12M18 6 6 18";
const SEARCH = "M11 18a7 7 0 1 0 0-14a7 7 0 1 0 0 14M20 20l-3.5-3.5";

// Client-only clock: null on the server, so markup matches.
let firstSeen: number | null = null;
const noop = () => () => {};
const clientNow = () => (firstSeen ??= Date.now());

const rid = () => Math.random().toString(36).slice(2, 10);

/** Slider + number for one environment. `onDraft` moves the bar in the row while you drag. `onSave` may ask first. */
function Rollout({ flagKey, env, value, locked, onDraft, onSave }: { flagKey: string; env: FlagEnv; value: number; locked: boolean; onDraft: (n: number | null) => void; onSave: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const n = draft === null ? value : Math.min(100, Math.max(0, Math.round(Number(draft) || 0)));
  const dirty = n !== value;
  const save = () => dirty && onSave(n);
  const put = (s: string | null) => {
    setDraft(s);
    onDraft(s === null ? null : Math.min(100, Math.max(0, Number(s) || 0)));
  };
  return (
    <div>
      <h4 className="text-[13px] font-medium">Rollout in {envLabel(env)}</h4>
      <div className="mt-3 flex items-center gap-3">
        <Slider value={n} onValueChange={(v) => put(String(v))} step={5} format={(v) => `${v}%`} disabled={locked} aria-label={`Rollout for ${flagKey}`} className="min-w-0 flex-1" />
        <span className="relative w-[76px] shrink-0">
          <input type="number" inputMode="numeric" name="rollout" min={0} max={100} data-ff-focus={`rollout-${flagKey}`} aria-label={`Rollout percent for ${flagKey}`} value={draft ?? String(value)} disabled={locked} onChange={(e) => put(e.target.value)} onBlur={() => draft !== null && put(String(n))} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), save())} className={cx(FIELD, "h-9 pr-6 tabular-nums [appearance:textfield] disabled:opacity-45 [&::-webkit-inner-spin-button]:appearance-none")} /><span aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[13px] text-mute">%</span></span>
      </div>
      {dirty && (
        <div className="mt-3 flex gap-2" style={rise(0.25)}>
          <Button size="sm" variant="accent" disabled={locked} onClick={save}>Save {n}%</Button>
          <Button size="sm" variant="ghost" onClick={() => put(null)}>Reset</Button>
        </div>
      )}
    </div>
  );
}

/** Rules with remove buttons and an add form. `onChange(null, …)` only moves focus. */
function Rules({ flag, attributes, onChange }: { flag: FeatureFlag; attributes: FlagAttribute[]; onChange: (rules: FlagRule[] | null, focus: string) => void }) {
  const [f, setF] = useState({ attr: 0, op: 0, value: "", error: "" });
  const rules = flag.rules ?? [];
  const attr = attributes[f.attr] ?? attributes[0];
  const vid = `rule-value-${flag.key}`;
  const add = (e: FormEvent) => {
    e.preventDefault();
    const value = f.value.trim();
    if (!value) {
      setF((x) => ({ ...x, error: `Enter a value, like ${attr.placeholder}.` }));
      return onChange(null, vid);
    }
    onChange([...rules, { id: rid(), attribute: attr.label, operator: attr.operators[f.op] ?? attr.operators[0], value }], vid);
    setF((x) => ({ ...x, value: "", error: "" }));
  };
  const remove = (i: number) => {
    const next = rules.filter((_, j) => j !== i);
    const to = next[Math.min(i, next.length - 1)];
    onChange(next, to ? `rule-${to.id}` : vid);
  };
  const select = (label: string, value: number, opts: string[], set: (i: number) => void) => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span aria-hidden className="text-[13px] font-medium">{label}</span>
      <Select label={label} name={label.toLowerCase()} value={String(value)} onChange={(v) => set(Number(v))} options={opts.map((o, i) => ({ value: String(i), label: o }))} />
    </div>
  );
  return (
    <div className="min-w-0">
      <h4 className="text-[13px] font-medium">Targeting</h4>
      <p className="mt-0.5 text-[12px] text-mute">Users who match any rule get the flag, in every environment.</p>
      {rules.length ? (
        <ul className="mt-3 flex flex-col gap-1.5">
          {rules.map((r, i) => (
            <li key={r.id} className={cx("flex min-h-10 items-center gap-2 rounded-lg bg-paper py-1.5 pl-3 pr-1.5 text-[13px]", LINE)} style={rise(0.25)}>
              <span className="min-w-0 flex-1 break-words">
                {r.attribute} <span className="text-mute">{r.operator}</span> <b className="rounded-[5px] bg-ink/6 px-1.5 font-medium">{r.value}</b>
              </span>
              <Button variant="ghost" size="xs" iconOnly data-ff-focus={`rule-${r.id}`} aria-label={`Remove rule ${r.attribute} ${r.operator} ${r.value}`} onClick={() => remove(i)}><Icon d={X} /></Button>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 rounded-lg bg-paper px-3 py-2.5 text-[12.5px] text-ink-2">No rules. Everyone in the rollout gets the flag.</p>}
      <form onSubmit={add} noValidate aria-label={`Add a rule to ${flag.key}`} className="mt-3 grid gap-x-2 gap-y-3 @min-[560px]:grid-cols-[minmax(0,1fr)_minmax(0,.8fr)_minmax(0,1fr)_auto]">
        {select("Attribute", f.attr, attributes.map((a) => a.label), (i) => setF((x) => ({ ...x, attr: i, op: 0, error: "" })))}
        {select("Operator", f.op, attr.operators, (i) => setF((x) => ({ ...x, op: i })))}
        <Field label="Value" error={f.error || undefined}>
          <Input name="value" type="text" autoComplete="off" data-ff-focus={vid} placeholder={`e.g. ${attr.placeholder}`} value={f.value} onChange={(e) => setF((x) => ({ ...x, value: e.target.value }))} />
        </Field>
        <Button type="submit" variant="outline" size="md" className="@min-[560px]:mt-[26px]" iconLeft={<Icon d={PLUS} />}>Add rule</Button>
      </form>
    </div>
  );
}

/**
 * A feature flag dashboard: per-environment switches and rollouts, targeting rules, search and filter.
 * Changes save at once and roll back with a message on failure. Production asks first.
 */
export function FeatureFlags({
  defaultFlags = [],
  onUpdate,
  onCreate,
  attributes = DEFAULT_ATTRS,
  defaultEnv = "staging",
  staleDays = 30,
  loading,
  error,
  onRetry,
  title = "Feature flags",
  description = "Ship code dark and turn it on per environment.",
  className,
}: FeatureFlagsProps) {
  const [flags, setFlags] = useState(defaultFlags);
  const [env, setEnv] = useState<FlagEnv>(defaultEnv);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [open, setOpen] = useState<string | null>(null);
  const [pending, setPending] = useState<{ key: string; change: FlagChange; focus: string } | null>(null);
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ key: "", name: "", touched: false });
  const [formErr, setFormErr] = useState<{ key?: string; name?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  /** The rollout being dragged, not saved yet. */
  const [draft, setDraft] = useState<{ key: string; n: number } | null>(null);
  const [status, setStatus] = useState("");
  const [focusTick, setFocusTick] = useState(0);
  const focusRef = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const seen = useSyncExternalStore(noop, clientNow, () => null);
  const id = useId();
  const ready = seen !== null;
  const clock = new Date(seen ?? 0);

  // Focus moves after the DOM updates, as rows swap states. Targets are data-ff-focus values or element ids.
  const setFocusTo = (k: string) => {
    focusRef.current = k;
    setFocusTick((t) => t + 1);
  };
  useEffect(() => {
    const k = focusRef.current;
    if (!k) return;
    root.current?.querySelector<HTMLElement>(`[data-ff-focus="${k}"],[id="${k}"]`)?.focus();
    focusRef.current = null;
  }, [focusTick]);

  const swId = (key: string) => `${id}-sw-${key}`;
  const stale = (f: FeatureFlag) => ready && clock.getTime() - f.updated.getTime() > staleDays * DAY;
  const q = query.trim().toLowerCase();
  const matches = flags.filter((f) => !q || [f.key, f.name, f.owner, f.description ?? ""].some((s) => s.toLowerCase().includes(q)));
  const test: Record<Filter, (f: FeatureFlag) => boolean> = { All: () => true, On: (f) => f.envs[env].on, Off: (f) => !f.envs[env].on, Stale: stale };
  const shown = matches.filter(test[filter]);

  // Optimistic: apply now, keep the old flag, put it back if the save fails.
  const commit = async (key: string, change: FlagChange) => {
    const before = flags.find((f) => f.key === key);
    if (!before) return;
    const e = change.env ?? env;
    const what = change.rules ? `save targeting for ${key}` : change.on !== undefined ? `turn ${onOff(change.on)} ${key} in ${envLabel(e)}` : `set ${key} to ${change.rollout}% in ${envLabel(e)}`;
    const apply = (f: FeatureFlag): FeatureFlag =>
      change.rules ? { ...f, rules: change.rules, updated: new Date() } : { ...f, updated: new Date(), envs: { ...f.envs, [e]: { ...f.envs[e], ...(change.on !== undefined && { on: change.on }), ...(change.rollout !== undefined && { rollout: change.rollout }) } } };
    setFlags((all) => all.map((f) => (f.key === key ? apply(f) : f)));
    setErrors((x) => omit(x, key));
    setSaving((s) => ({ ...s, [key]: true }));
    try {
      await onUpdate?.(key, change);
      setStatus(`Saved changes to ${key}.`);
    } catch {
      setFlags((all) => all.map((f) => (f.key === key ? before : f)));
      const msg = `Couldn't ${what}. It's back to how it was. Try again.`;
      setErrors((x) => ({ ...x, [key]: msg }));
      setStatus(msg);
    } finally {
      setSaving((s) => omit(s, key));
    }
  };

  // Production asks first, in a strip under the row.
  const request = (key: string, change: FlagChange, focus: string) => {
    if (change.env === "production") {
      setPending({ key, change, focus });
      return setFocusTo(`cancel-${key}`);
    }
    commit(key, change);
    setFocusTo(focus);
  };
  const settle = (go: boolean) => {
    if (!pending) return;
    if (go) commit(pending.key, pending.change);
    setFocusTo(pending.focus);
    setPending(null);
  };

  const checkKey = (key: string) => (!key ? "Enter a key." : !KEY_RE.test(key) ? "Use lowercase letters, numbers and single dashes, like new-checkout." : flags.some((f) => f.key === key) ? "A flag with this key already exists." : undefined);
  const startCreate = () => {
    setCreating(true);
    setFormErr({});
    setFocusTo("name");
  };
  const closeCreate = (focus = "create") => {
    setCreating(false);
    setForm({ key: "", name: "", touched: false });
    setFormErr({});
    setFocusTo(focus);
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err = { key: checkKey(form.key), name: form.name.trim() ? undefined : "Give the flag a name." };
    setFormErr(err);
    if (err.name || err.key) return setFocusTo(err.name ? "name" : "key");
    setBusy(true);
    const input = { key: form.key, name: form.name.trim() };
    try {
      const off = { on: false, rollout: 100 };
      const flag = onCreate ? await onCreate(input) : { ...input, owner: "You", updated: new Date(), rules: [], envs: { development: off, staging: off, production: off } };
      setFlags((all) => [flag, ...all]);
      setQuery("");
      setFilter("All");
      setStatus(`Flag ${flag.key} created, off everywhere.`);
      closeCreate(swId(flag.key));
    } catch {
      setFormErr({ form: "Couldn't create the flag. Try again." });
    } finally {
      setBusy(false);
    }
  };

  const off = loading || !!error;

  const row = (f: FeatureFlag, i: number) => {
    const cur = f.envs[env];
    const pct = draft?.key === f.key ? draft.n : cur.rollout;
    const expanded = open === f.key;
    const ask = pending?.key === f.key ? pending.change : null;
    const panel = `${id}-${f.key}`;
    return (
      <li key={f.key} className={cx("[&+li]:border-t [&+li]:border-ink/7", !expanded && !ask && "hover:bg-ink/3")} style={rise(0.35)}>
        <div className={cx("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-4 @2xl:py-3", COLS)}>
          <div className="min-w-0">
            <button type="button" aria-expanded={expanded} aria-controls={panel} onClick={() => (setOpen(expanded ? null : f.key), setDraft(null))} className="group -m-1 flex max-w-full items-start gap-2 rounded-md p-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
              <Icon d="M9 6l6 6-6 6" className={cx("mt-0.5 h-3.5 w-3.5 shrink-0 text-mute transition-transform duration-300 group-hover:text-ink", expanded && "rotate-90")} />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="break-words text-[13.5px] font-medium">{f.name}</span>
                  <code className="break-all font-mono text-[12px] text-mute">{f.key}</code>
                  {stale(f) && <span className="rounded-[5px] bg-ink/6 px-1.5 text-[11px] leading-5 text-ink-2">Stale</span>}
                </span>
              </span>
            </button>
            <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 pl-[22px] text-[12px] text-mute">
              {ENVS.map((e) => (
                <span key={e.value} className={cx("inline-flex items-center gap-1", e.value === env && "text-ink-2")}>
                  <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", f.envs[e.value].on ? "bg-brand" : "ring-1 ring-inset ring-current")} />{e.short} {onOff(f.envs[e.value].on)}</span>
              ))}
            </p>
          </div>
          <div className="col-start-2 row-start-1 flex items-center gap-2 self-start @2xl:col-start-4 @2xl:self-center @2xl:justify-self-end">
            {saving[f.key] && <span className="text-[11.5px] text-mute @2xl:sr-only">Saving…</span>}
            <Switch id={swId(f.key)} checked={cur.on} disabled={!!ask} aria-label={`${f.key} in ${envLabel(env)}`} onCheckedChange={(on) => request(f.key, { env, on }, swId(f.key))} />
          </div>
          <div className="col-span-2 flex items-baseline justify-between gap-2 text-[12.5px] @2xl:col-span-1 @2xl:col-start-2 @2xl:row-start-1 @2xl:flex-col @2xl:gap-0.5">
            <span className={CELL_LABEL}>Owner</span>
            <span className="min-w-0 flex-1 truncate text-ink-2 @2xl:w-full">{f.owner}</span><span className="text-[12px] tabular-nums text-mute">Changed {ago(f.updated, clock)}</span></div>
          <div className="col-span-2 flex items-center gap-3 @2xl:col-span-1 @2xl:col-start-3 @2xl:row-start-1">
            <span className={CELL_LABEL}>Rollout</span>
            <span key={env} aria-hidden className="relative h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-ink/10"><span className={cx("absolute inset-0 origin-left rounded-full transition-[transform,background-color]", draft?.key === f.key ? "duration-100" : "duration-500", cur.on ? "bg-brand" : "bg-ink/30")} style={{ transform: `scaleX(${pct / 100})`, transitionTimingFunction: CURVE, animation: `kit-ff-fill .8s ${CURVE} ${i * 50}ms backwards` }} /></span>
            <span className="w-[62px] shrink-0 text-right text-[12.5px] tabular-nums text-ink-2">
              {pct}%{!cur.on && <span className="text-mute"> · off</span>}
            </span>
          </div>
        </div>

        {ask && (
          <div role="group" aria-label={`Confirm change to ${f.key} in Production`} onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), settle(false))} className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-ink/4 p-3 pl-4" style={rise(0.25)}>
            <p className="flex min-w-0 items-start gap-2 text-[12.5px] text-ink-2">
              <Icon d={WARN} className="mt-px h-3.5 w-3.5 shrink-0 text-brand" />
              <span>
                <b className="font-medium text-ink">{ask.on !== undefined ? `Turn ${onOff(ask.on)} ${f.key} in Production?` : `Set ${f.key} to ${ask.rollout}% in Production?`}</b> Customers see the change right away.
              </span>
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" data-ff-focus={`cancel-${f.key}`} onClick={() => settle(false)}>Keep as is</Button>
              <Button size="sm" variant="accent" onClick={() => settle(true)}>{ask.on !== undefined ? `Turn ${onOff(ask.on)}` : `Set to ${ask.rollout}%`}</Button>
            </div>
          </div>
        )}

        {errors[f.key] && (
          <div role="alert" className={cx(NOTE, "mx-4 mb-4")} style={rise(0.25)}>
            <Icon d={WARN} className="h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1">{errors[f.key]}</span>
            <Button variant="ghost" size="xs" onClick={() => setErrors((x) => omit(x, f.key))}>Dismiss</Button>
          </div>
        )}

        {expanded && (
          <div id={panel} className="grid gap-x-8 gap-y-5 bg-paper-2 p-4 sm:p-5 @min-[640px]:grid-cols-[minmax(0,240px)_minmax(0,1fr)]" style={rise()}>
            {f.description && <p className="max-w-[560px] text-[13px] text-ink-2 @min-[640px]:col-span-2">{f.description}</p>}
            <Rollout key={`${env}${cur.rollout}`} flagKey={f.key} env={env} value={cur.rollout} locked={!!ask} onDraft={(n) => setDraft(n === null ? null : { key: f.key, n })} onSave={(n) => (setDraft(null), request(f.key, { env, rollout: n }, `rollout-${f.key}`))} />
            <Rules flag={f} attributes={attributes} onChange={(rules, focus) => { if (rules) commit(f.key, { rules }); setFocusTo(focus); }} />
          </div>
        )}
      </li>
    );
  };


  return (
    <div ref={root} className={cx("kit-ff @container w-full text-ink", className)}>
      <style href="asta-feature-flags" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">{status}</p>

      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-[520px]">
          <h3 className="text-[17px] font-medium tracking-[-0.02em]">{title}</h3>
          {description && <p className="mt-1 text-[13px] leading-relaxed text-mute">{description}</p>}
        </div>
        <Button size="sm" variant="accent" data-ff-focus="create" aria-expanded={creating} aria-controls={`${id}-form`} onClick={startCreate} disabled={off} iconLeft={<Icon d={PLUS} />}>New flag</Button>
      </header>

      {creating && (
        <form id={`${id}-form`} onSubmit={submit} noValidate aria-label="New flag" onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), closeCreate())} className="mt-5 rounded-[12px] bg-paper-2 p-4 sm:p-5" style={rise()}>
          <div className="grid gap-4 @min-[640px]:grid-cols-2">
            <Field label="Name" hint="Shown to your team in this list." error={formErr.name}>
              <Input data-ff-focus="name" name="flag-name" type="text" autoComplete="off" maxLength={80} placeholder="e.g. New checkout" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, key: f.touched ? f.key : slug(e.target.value) }))} onBlur={() => formErr.name && form.name.trim() && setFormErr((x) => ({ ...x, name: undefined }))} />
            </Field>
            <Field label="Key" hint="Lowercase letters, numbers and dashes." error={formErr.key}>
              <Input data-ff-focus="key" name="flag-key" type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={48} placeholder="e.g. new-checkout" value={form.key} onChange={(e) => setForm((f) => ({ ...f, key: e.target.value, touched: true }))} onBlur={() => form.key && setFormErr((x) => ({ ...x, key: checkKey(form.key) }))} inputClassName="font-mono" />
            </Field>
          </div>
          {formErr.form && (
            <p role="alert" className={cx(NOTE, "mt-4 text-[13px]")}>
              <Icon d={WARN} className="h-4 w-4 shrink-0" />
              {formErr.form}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[12.5px] text-mute">New flags start off in every environment.</p>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => closeCreate()}>Cancel</Button>
              <Button size="sm" variant="accent" type="submit" loading={busy}>Create flag</Button>
            </div>
          </div>
        </form>
      )}

      <div className="mt-6 flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
        <SegmentedControl label="Environment" size="sm" value={env} onChange={(v) => (setEnv(v as FlagEnv), setPending(null))} segments={ENVS} className="self-start" />
        <Input type="search" name="flag-search" aria-label="Search flags" autoComplete="off" placeholder="Search by key, name or owner" iconLeft={<Icon d={SEARCH} />} value={query} onChange={(e) => setQuery(e.target.value)} disabled={off} className="@2xl:flex-1" />
      </div>
      <SegmentedControl label="Show flags" size="sm" className="mt-3" value={filter} onChange={(v) => setFilter(v as Filter)} segments={FILTERS.map((k) => ({ value: k, label: <>{k === "Stale" ? `Stale >${staleDays} d` : k} <span className="tabular-nums text-mute">{off ? "–" : matches.filter(test[k]).length}</span></> }))} />

      <div className="mt-4">
        <div className={cx("hidden gap-4 px-4 pb-2 text-[12px] text-mute", (loading || (!error && shown.length > 0)) && "@2xl:grid", COLS)} aria-hidden>
          <span>Flag</span>
          <span>Owner</span>
          <span>Rollout</span><span className="text-right">On</span></div>

        {loading ? (
          <ul aria-busy="true" aria-label="Loading flags" className={cx("overflow-hidden", CARD)}>
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className={cx("grid h-[104px] animate-pulse grid-cols-[1fr_auto] items-center gap-4 px-4 @2xl:h-[68px]", COLS)} style={{ animationDelay: `${i * 150}ms` }}>
                <span className="h-3 w-44 max-w-full rounded-full bg-ink/8" />
                <span className="h-6 w-10 justify-self-end rounded-full bg-ink/8 @2xl:col-start-4" />
              </li>
            ))}
          </ul>
        ) : error ? (
          <div role="alert" className={BOX}>
            <span className={TILE}><Icon d={WARN} className="h-5 w-5" /></span>
            <p className="mt-3 text-[14px] font-medium">{error}</p>
            <p className="mt-1 text-[12.5px] text-mute">Your flags still serve as before.</p>
            {onRetry && <Button size="sm" variant="outline" onClick={onRetry} className="mt-4">Try again</Button>}
          </div>
        ) : shown.length === 0 ? (
          <div className={cx(BOX, "py-12")} style={rise(0.4)}>
            <span className={TILE}><Icon d={flags.length ? SEARCH : FLAG} className="h-5 w-5" /></span>
            <p className="mt-4 text-[14px] font-medium">{flags.length ? "No flags match" : "No feature flags yet"}</p>
            <p className="mt-1 text-[12.5px] text-mute">{flags.length ? "Try another search or filter." : "Create one to ship code dark."}</p>
            {flags.length ? <Button size="sm" variant="outline" onClick={() => (setQuery(""), setFilter("All"))} className="mt-4">Clear filters</Button> : (
              !creating && <Button size="sm" variant="outline" onClick={startCreate} className="mt-5" iconLeft={<Icon d={PLUS} />}>Create your first flag</Button>
            )}
          </div>
        ) : (
          <ul aria-label={`${shown.length} ${shown.length === 1 ? "flag" : "flags"} in ${envLabel(env)}`} className={cx("overflow-hidden", CARD, !ready && "invisible")}>
            {shown.map(row)}
          </ul>
        )}
      </div>
    </div>
  );
}

export default FeatureFlags;
