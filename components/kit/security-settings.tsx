"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { ClipboardButton } from "@/components/kit/copy-button";
import { Field } from "@/components/kit/field";
import { Input } from "@/components/kit/input";
import { Switch } from "@/components/kit/switch";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";
const rise = (t: number) => ({ animation: `kit-ss-in .${t}s ${CURVE}` });

export interface SecurityPasskey {
  id: string;
  name: string;
  created: Date;
  lastUsed?: Date | null;
}

export interface SecuritySession {
  id: string;
  device: string;
  kind?: "desktop" | "phone";
  browser: string;
  city: string;
  lastActive: Date;
  /** This browser. It can't be signed out here. */
  current?: boolean;
}

export interface SecuritySettingsProps {
  defaultTwoFactor?: boolean;
  defaultPasskeys?: SecurityPasskey[];
  defaultSessions?: SecuritySession[];
  defaultLoginAlerts?: boolean;
  onStartTwoFactor?: () => Promise<{ secret: string }> | { secret: string };
  /** Recovery codes, or false if the code didn't match. Reject on network errors. */
  onVerifyCode?: (code: string) => Promise<string[] | false> | string[] | false;
  onDownloadCodes?: (codes: string[]) => void;
  onDisableTwoFactor?: () => Promise<void> | void;
  /** Run WebAuthn. Reject if the device cancels. */
  onAddPasskey?: () => Promise<SecurityPasskey> | SecurityPasskey;
  onRemovePasskey?: (id: string) => Promise<void> | void;
  onSignOutSession?: (id: string) => Promise<void> | void;
  onSignOutOthers?: () => Promise<void> | void;
  onLoginAlertsChange?: (on: boolean) => Promise<void> | void;
  loading?: boolean;
  /** Shown instead of the cards, with a retry button when `onRetry` is set. */
  error?: string | null;
  onRetry?: () => void;
  now?: Date;
  title?: string;
  description?: ReactNode;
  className?: string;
}

const KEYFRAMES = `@keyframes kit-ss-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes kit-ss-next { from { opacity: 0; transform: translateX(28px) } }
@keyframes kit-ss-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .kit-ss, .kit-ss * { animation-duration: 0s !important; transition-duration: 0s !important } }`;

const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const CARD =
  "rounded-[14px] bg-paper p-4 sm:p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]";
const TINT = "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand";
const ROW = "flex flex-wrap items-center gap-x-3 gap-y-2 py-3";
const TILE = "grid h-9 w-9 shrink-0 place-items-center rounded-[10px]";
const PAD = "mt-3 sm:pl-[52px]";
const SUB = "mt-0.5 text-[12px] text-mute";

const dateFmt = (d: Date, now: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(d.getFullYear() !== now.getFullYear() && { year: "numeric" }) });
function ago(d: Date, now: Date) {
  const s = Math.max(0, (now.getTime() - d.getTime()) / 1000);
  if (s < 120) return "Active now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return dateFmt(d, now);
}
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden> <path d={d} /></svg>
);
const SHIELD = "M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z";
const KEY = "M4 15a4 4 0 1 0 8 0a4 4 0 1 0-8 0M10.8 12.2l8.7-8.7M16.5 6.5l2.5 2.5M14 9l2 2";
const LAPTOP = "M5 5h14v10H5zM2.5 19h19";
const PHONE = "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2";
const BELL = "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";

// Client-only clock, so server markup matches.
let firstSeen: number | null = null;
const noop = () => () => {};
const clientNow = () => (firstSeen ??= Date.now());

const pick = (abc: string, n: number) => Array.from({ length: n }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const ALNUM = "abcdefghjkmnpqrstuvwxyz23456789";

// Demo defaults, used when a callback is left out. "000000" never matches.
const demoStart = async () => (await wait(500), { secret: pick("ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", 32) });
const demoVerify = async (code: string) => (await wait(700), code !== "000000" && Array.from({ length: 10 }, () => `${pick(ALNUM, 4)}-${pick(ALNUM, 4)}`));
const demoPasskey = async (): Promise<SecurityPasskey> => (await wait(900), { id: `pk${Date.now().toString(36)}`, name: "Passkey on this device", created: new Date() });
function saveCodes(codes: string[]) {
  const url = URL.createObjectURL(new Blob([`Astabyte recovery codes. Each one works once.\n\n${codes.join("\n")}\n`], { type: "text/plain" }));
  Object.assign(document.createElement("a"), { href: url, download: "astabyte-recovery-codes.txt" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A QR-looking grid drawn from the secret. Decorative, not scannable. */
function qrPath(seed: string, n = 25) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => ((h ^= h << 13), (h ^= h >>> 17), (h ^= h << 5), (h >>> 0) / 4294967296);
  const finder = (x: number, y: number) => {
    for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      const a = x - ox, b = y - oy;
      if (a >= -1 && a <= 7 && b >= -1 && b <= 7) return a < 0 || b < 0 || a > 6 || b > 6 ? 0 : +(a % 6 === 0 || b % 6 === 0 || (a > 1 && a < 5 && b > 1 && b < 5));
    }
    return -1;
  };
  let d = "";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const f = finder(x, y);
      if (f === 1 || (f === -1 && rnd() < 0.5)) d += `M${x} ${y}h1v1h-1z`;
    }
  return d;
}

// Card head: icon, title, one line, and an action that wraps below on phones.
function Head({ icon, lit, title, id, desc, aside }: { icon: string; /** Two-factor: draws the tick in the shield and fills the tile. */ lit?: boolean; title: string; id: string; desc: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
      <span aria-hidden className={cx(TILE, "transition-[background-color,color] duration-300", lit ? "bg-brand text-on-brand" : TINT)}>
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={icon} />
          {lit !== undefined && <path d="M8.8 12l2.3 2.3 4.3-4.6" pathLength={1} strokeDasharray="1" className="transition-[stroke-dashoffset,opacity] duration-500 ease-[cubic-bezier(.16,1,.3,1)]" style={{ strokeDashoffset: lit ? 0 : 1, opacity: lit ? 1 : 0, transitionDelay: lit ? "120ms" : "0ms" }} />}
        </svg>
      </span>
      <div className="min-w-[180px] flex-1">
        <h4 id={id} className="text-[14.5px] font-medium tracking-[-0.01em]">{title}</h4>
        <div id={`${id}-d`} className="mt-0.5 text-[12.5px] leading-relaxed text-mute">{desc}</div>
      </div>
      {aside && <div className="flex items-center gap-2 @max-[479px]:w-full @max-[479px]:pl-[52px]">{aside}</div>}
    </div>
  );
}

const Fail = ({ text, className }: { text?: string; className?: string }) =>
  text ? (
    <p role="alert" className={cx("flex w-full items-center gap-1.5 text-[12.5px] font-medium text-ink", className)}>
      <Icon d={WARN} className="h-3.5 w-3.5 shrink-0" />
      {text}
    </p>
  ) : null;

/**
 * Account security: two-factor setup (QR, manual key, code check, recovery codes shown once), passkeys, active
 * sessions with sign out, and login alerts. Every action can be async and shows its own error in place.
 */
export function SecuritySettings({
  defaultTwoFactor = false,
  defaultPasskeys = [],
  defaultSessions = [],
  defaultLoginAlerts = true,
  onStartTwoFactor = demoStart,
  onVerifyCode = demoVerify,
  onDownloadCodes = saveCodes,
  onDisableTwoFactor,
  onAddPasskey = demoPasskey,
  onRemovePasskey,
  onSignOutSession,
  onSignOutOthers,
  onLoginAlertsChange,
  loading,
  error,
  onRetry,
  now: nowProp,
  title = "Security",
  description = "Protect your Astabyte account and see where you're signed in.",
  className,
}: SecuritySettingsProps) {
  const [tf, setTf] = useState<"off" | "setup" | "codes" | "on">(defaultTwoFactor ? "on" : "off");
  const [secret, setSecret] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [codeErr, setCodeErr] = useState<string>();
  const [passkeys, setPasskeys] = useState(defaultPasskeys);
  const [sessions, setSessions] = useState(defaultSessions);
  const [alerts, setAlerts] = useState(defaultLoginAlerts);
  const [ask, setAsk] = useState<string | null>(null);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [errs, setErrs] = useState<Record<string, string | undefined>>({});
  const [status, setStatus] = useState("");
  // Sessions on their way out. Each fades and closes after the one above it.
  const [gone, setGone] = useState<string[]>([]);
  const [focus, setFocus] = useState<{ key: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const seen = useSyncExternalStore(noop, clientNow, () => null);
  const id = useId();
  const qr = useMemo(() => (secret ? qrPath(secret) : ""), [secret]);
  const ready = !!nowProp || seen !== null;
  const clock = nowProp ?? new Date(seen ?? 0);

  // Focus moves after the DOM updates, as parts swap states.
  const setFocusTo = (key: string) => setFocus({ key });
  useEffect(() => {
    if (focus) root.current?.querySelector<HTMLElement>(`[data-ss-focus="${focus.key}"]`)?.focus();
  }, [focus]);

  // One async action under a key: busy while it runs, a message in place if it fails.
  const run = async (key: string, fn: () => unknown, fail: string) => {
    setBusy((b) => ({ ...b, [key]: true }));
    setErrs((e) => ({ ...e, [key]: undefined }));
    try {
      await fn();
      return true;
    } catch {
      setErrs((e) => ({ ...e, [key]: fail }));
      setStatus(fail);
      return false;
    } finally {
      setBusy((b) => ({ ...b, [key]: false }));
    }
  };
  const done = (msg: string, focus: string) => {
    setAsk(null);
    setStatus(msg);
    setFocusTo(focus);
  };
  const openAsk = (key: string) => {
    setAsk(key);
    setFocusTo(`keep-${key}`);
  };
  const closeAsk = (key: string, back = key) => {
    setAsk(null);
    setErrs((e) => ({ ...e, [key]: undefined }));
    setFocusTo(back);
  };
  // Inline "are you sure" strip. Escape cancels.
  const confirm = (key: string, back: string, label: string, text: string, keep: string, go: string, onGo: () => void) => (
    <div className="w-full">
      <div role="group" aria-label={label} onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), closeAsk(key, back))} className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-ink/4 p-3 pl-4" style={rise(25)}>
        <p className="min-w-0 flex-1 basis-[200px] text-[12.5px] text-ink-2">{text}</p>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" data-ss-focus={`keep-${key}`} onClick={() => closeAsk(key, back)}>{keep}</Button>
          <Button variant="accent" size="sm" onClick={onGo} loading={busy[key]}>{go}</Button>
        </div>
      </div>
      <Fail text={errs[key]} className="mt-2" />
    </div>
  );

  const start = () =>
    run("start", async () => {
      setSecret((await onStartTwoFactor()).secret);
      setCode("");
      setCodeErr(undefined);
      setTf("setup");
      setStatus("Scan the code, then type the 6-digit code from your app.");
      setFocusTo("code");
    }, "Couldn't start setup. Try again in a moment.");
  const cancelSetup = () => {
    setTf("off");
    setSecret("");
    setFocusTo("tf");
  };
  const verify = async (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setCodeErr("Enter the 6 digits from your authenticator app.");
      return setFocusTo("code");
    }
    setCodeErr(undefined);
    const out: { codes?: string[] | false } = {};
    if (!(await run("verify", async () => void (out.codes = await onVerifyCode(code)), "Couldn't check the code. Try again."))) return;
    if (!out.codes) {
      setCodeErr("That code didn't match. Try the newest code in your app.");
      setStatus("That code didn't match.");
      return setFocusTo("code");
    }
    setCodes(out.codes);
    setTf("codes");
    setStatus("Two-factor is on. Save your recovery codes now, they won't be shown again.");
    setFocusTo("codes");
  };
  const doneCodes = () => {
    setCodes([]);
    setSecret("");
    setTf("on");
    done("Recovery codes hidden.", "tf");
  };
  const disable = async () => {
    if (!(await run("tf", () => onDisableTwoFactor?.(), "Couldn't turn off two-factor. Try again."))) return;
    setTf("off");
    done("Two-factor authentication is off.", "tf");
  };

  const addPasskey = () =>
    run("add", async () => {
      const pk = await onAddPasskey();
      setPasskeys((all) => [...all, pk]);
      setStatus(`${pk.name} added.`);
    }, "Couldn't add the passkey. Try again on your device.");
  const removePasskey = async (pk: SecurityPasskey) => {
    if (!(await run(`pk-${pk.id}`, () => onRemovePasskey?.(pk.id), `Couldn't remove ${pk.name}. Try again.`))) return;
    setPasskeys((all) => all.filter((x) => x.id !== pk.id));
    done(`${pk.name} removed.`, "add");
  };

  const others = sessions.filter((s) => !s.current && !gone.includes(s.id));
  const leave = async (ids: string[]) => {
    setGone(ids);
    await wait(320 + ids.length * 70);
    setSessions((all) => all.filter((x) => !ids.includes(x.id)));
    setGone([]);
  };
  const signOut = async (s: SecuritySession) => {
    const i = others.findIndex((x) => x.id === s.id);
    if (!(await run(`ses-${s.id}`, () => onSignOutSession?.(s.id), "Couldn't sign out that session. Try again."))) return;
    const next = others.filter((x) => x.id !== s.id)[Math.max(0, i - 1)];
    await leave([s.id]);
    done(`Signed out of ${s.device}.`, next ? `ses-${next.id}` : "sessions");
  };
  const signOutOthers = async () => {
    if (!(await run("others", () => onSignOutOthers?.(), "Couldn't sign out the other sessions. Try again."))) return;
    setAsk(null);
    await leave(others.map((x) => x.id));
    done(`Signed out of ${plural(others.length, "other session")}.`, "sessions");
  };

  // Flips at once, and flips back if saving fails.
  const toggleAlerts = async () => {
    const next = !alerts;
    setAlerts(next);
    if (await run("alerts", () => onLoginAlertsChange?.(next), "Couldn't save that change. Try again.")) setStatus(`Login alerts ${next ? "on" : "off"}.`);
    else setAlerts(!next);
  };

  const shell = (body: ReactNode) => (
    <div ref={root} className={cx("kit-ss @container w-full text-ink", className)}>
      <style href="asta-security-settings" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">{status}</p>
      <header className="max-w-[560px]">
        <h3 className="text-[17px] font-medium tracking-[-0.02em]">{title}</h3>
        {description && <p className="mt-1 text-[13px] leading-relaxed text-mute">{description}</p>}
      </header>
      <div className="mt-5 flex flex-col gap-3">{body}</div>
    </div>
  );

  if (loading)
    return shell(
      <div aria-busy="true" aria-label="Loading security settings" className="contents">
        {[96, 132, 188, 76].map((h, i) => (
          <div key={i} className={cx(CARD, "flex gap-4")} style={{ minHeight: h, animation: `kit-ss-pulse 1.6s ease-in-out ${i * 150}ms infinite` }}>
            <span className={cx(TILE, "bg-ink/8")} /><span className="mt-1 h-3 w-full max-w-[280px] rounded-full bg-ink/8" /></div>
        ))}
      </div>,
    );
  if (error)
    return shell(
      <div role="alert" className={cx(CARD, "flex flex-col items-center py-10 text-center sm:py-10")}>
        <span className={cx("grid h-11 w-11 place-items-center rounded-[12px]", TINT)}><Icon d={WARN} className="h-5 w-5" /></span>
        <p className="mt-3 text-[14px] font-medium">{error}</p>
        <p className="mt-1 text-[12.5px] text-mute">Your settings are unchanged. Only this page didn&apos;t load.</p>
        {onRetry && <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">Try again</Button>}
      </div>,
    );

  const on = tf === "on" || tf === "codes";
  return shell(
    <>
      <section aria-labelledby={`${id}-tf`} className={CARD}>
        <Head
          icon={SHIELD}
          lit={on}
          id={`${id}-tf`}
          title="Two-factor authentication"
          desc={
            <span className="inline-flex flex-wrap items-center gap-x-2">
              <span className={cx("inline-flex items-center gap-1.5 font-medium", on ? "text-ink" : "text-ink-2")}>
                <span aria-hidden className={cx("h-2 w-2 rounded-full", on ? "bg-brand" : "shadow-[inset_0_0_0_1.5px_currentColor]")} />{on ? "On" : "Off"}</span>
              {on ? "Sign in asks for a code from your authenticator app." : "Ask for a code from an app at every sign in."}
            </span>
          }
          aside={
            tf === "off" ? (
              <Button variant="accent" size="sm" data-ss-focus="tf" onClick={start} loading={busy.start}>Turn on</Button>
            ) : tf === "on" ? (
              <Button variant="outline" size="sm" data-ss-focus="tf" aria-expanded={ask === "tf"} onClick={() => (ask === "tf" ? closeAsk("tf") : openAsk("tf"))}>Turn off</Button>
            ) : null
          }
        />
        <Fail text={errs.start} className={PAD} />
        {tf === "on" && ask === "tf" && confirm("tf", "tf", "Confirm turning off two-factor", "Sign in will only ask for your password. Recovery codes stop working.", "Keep it on", "Turn off", disable)}

        {(tf === "setup" || tf === "codes") && (
          <div className="mt-4 overflow-hidden rounded-[12px] bg-paper-2 p-4 sm:p-5" style={rise(3)}>
            <div className="mb-4 flex items-center gap-3 text-[12.5px] text-mute">
              Step {tf === "setup" ? 1 : 2} of 2
              <span aria-hidden className="flex flex-1 gap-1">
                {[1, 2].map((n) => (
                  <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-ink/10"><span className="block h-full origin-left rounded-full bg-brand transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]" style={{ transform: `scaleX(${n <= (tf === "setup" ? 1 : 2) ? 1 : 0})` }} /></span>))}</span>
            </div>
            {tf === "setup" ? (
          <form onSubmit={verify} noValidate onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), cancelSetup())}>
            <div className="grid gap-5 @min-[560px]:grid-cols-[auto_1fr] @min-[560px]:items-center">
              <svg viewBox="-2 -2 29 29" role="img" aria-label="QR code for your authenticator app" shapeRendering="crispEdges" className="h-36 w-36 rounded-[10px] bg-paper text-ink shadow-[0_1px_2px_rgb(0_0_0/0.06)]"><path d={qr} fill="currentColor" /></svg>
              <div className="min-w-0">
                <p className="text-[13px] font-medium">1. Scan the code</p>
                <p className="mt-0.5 text-[12.5px] text-mute">Use any authenticator app. Can&apos;t scan it? Enter this key instead.</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <code aria-label="Setup key" className={cx("min-w-0 break-all rounded-lg bg-paper px-3 py-2 font-mono text-[12.5px] leading-5", LINE)}>{secret.match(/.{1,4}/g)?.join(" ")}</code>
                  <ClipboardButton value={secret} label="Copy key" variant="outline" size="sm" className="bg-paper" />
                </div>
              </div>
            </div>
            <Field label="2. Enter the 6-digit code" hint="The code changes every 30 seconds." error={codeErr} className="mt-5 max-w-[240px]">
              <Input data-ss-focus="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" placeholder="123456" value={code} state={codeErr ? "error" : "default"} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputClassName="font-mono tracking-[0.3em] tabular-nums" />
            </Field>
            <Fail text={errs.verify} className="mt-3" />
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={cancelSetup}>Cancel</Button>
              <Button type="submit" variant="accent" size="sm" loading={busy.verify}>Verify code</Button>
            </div>
          </form>
            ) : (
          <div style={{ animation: `kit-ss-next .45s ${CURVE}` }}>
            <p className="text-[14px] font-medium">Save your recovery codes. They&apos;re shown only once.</p>
            <p className="mt-1 text-[12.5px] text-ink-2">Lost your phone? Each code signs you in once. Keep them in a password manager.</p>
            <ul aria-label="Recovery codes" className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-lg bg-paper p-3 font-mono text-[13px] tabular-nums @min-[560px]:grid-cols-5">
              {codes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <ClipboardButton data-ss-focus="codes" value={codes.join("\n")} label="Copy all" variant="outline" size="sm" className="bg-paper" />
              <Button variant="outline" size="xs" iconLeft={<Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" />} onClick={() => onDownloadCodes(codes)}>Download codes</Button>
              <Button variant="accent" size="sm" onClick={doneCodes} className="ml-auto">I&apos;ve saved them</Button>
            </div>
          </div>
            )}
          </div>
        )}
      </section>

      <section aria-labelledby={`${id}-pk`} className={CARD}>
        <Head
          icon={KEY}
          id={`${id}-pk`}
          title="Passkeys"
          desc="Sign in with your fingerprint, face or device PIN instead of a password."
          aside={
            <Button variant="outline" size="sm" data-ss-focus="add" onClick={addPasskey} loading={busy.add} iconLeft={<Icon d="M12 5v14M5 12h14" />}>Add passkey</Button>
          }
        />
        <Fail text={errs.add} className={PAD} />
        {passkeys.length === 0 ? (
          <p className="mt-4 rounded-[10px] bg-ink/4 px-4 py-3 text-[12.5px] text-mute">No passkeys yet. Add one from the device you use most.</p>
        ) : (
          <ul aria-label="Your passkeys" className={cx("mt-2 divide-y divide-ink/8", !ready && "invisible")}>
            {passkeys.map((pk) => {
              const k = `pk-${pk.id}`;
              return (
                <li key={pk.id} className={ROW} style={rise(35)}>
                  <div className="min-w-0 flex-1 sm:pl-[52px]">
                    <p title={pk.name} className="truncate text-[13.5px] font-medium">{pk.name}</p>
                    <p className={SUB}>Added {dateFmt(pk.created, clock)} · {pk.lastUsed ? `Last used ${ago(pk.lastUsed, clock).replace("Active now", "just now")}` : "Not used yet"}</p>
                  </div>
                  <Button variant="ghost" size="sm" data-ss-focus={k} aria-label={`Remove ${pk.name}`} aria-expanded={ask === k} onClick={() => (ask === k ? closeAsk(k) : openAsk(k))}>Remove</Button>
                  {ask === k && confirm(k, k, `Confirm removing ${pk.name}`, "You won't be able to sign in with this passkey any more.", "Keep passkey", "Remove passkey", () => removePasskey(pk))}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby={`${id}-ses`} className={CARD}>
        <Head icon={LAPTOP} id={`${id}-ses`} title="Active sessions" desc="Where your account is signed in. Sign out of any you don't recognise." />
        <h5 data-ss-focus="sessions" tabIndex={-1} className="sr-only">{plural(sessions.length, "session")}</h5>
        <ul aria-label="Active sessions" className={cx("mt-2 divide-y divide-ink/8", !ready && "invisible")}>
          {sessions.map((s) => {
            const k = `ses-${s.id}`;
            const out = gone.indexOf(s.id);
            return (
              // perf-ok: a signed-out row closes its height once, like an accordion
              <li key={s.id} className="grid transition-[grid-template-rows,opacity,translate] duration-300 ease-[cubic-bezier(.16,1,.3,1)]" style={{ gridTemplateRows: out < 0 ? "1fr" : "0fr", opacity: out < 0 ? 1 : 0, translate: out < 0 ? "0" : "24px 0", transitionDelay: `${Math.max(0, out) * 70}ms` }}>
                <div className={cx("min-h-0", out >= 0 && "overflow-hidden")}>
                <div className={ROW}>
                <span aria-hidden className={cx(TILE, "mr-1 hidden bg-ink/5 text-ink-2 sm:grid")}> <Icon d={s.kind === "phone" ? PHONE : LAPTOP} className="h-[18px] w-[18px]" /></span>
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 items-center gap-2">
                    <span title={`${s.device} · ${s.browser}`} className="truncate text-[13.5px] font-medium">{s.device} <span className="font-normal text-ink-2">· {s.browser}</span></span>
                    {s.current && <Badge variant="soft" tone="accent" size="sm" className="shrink-0">This device</Badge>}
                  </p>
                  <p className={cx(SUB, "truncate")}>{s.city} · <span className="tabular-nums">{s.current ? "Active now" : ago(s.lastActive, clock)}</span></p>
                </div>
                {!s.current && <Button variant="ghost" size="sm" data-ss-focus={k} aria-label={`Sign out of ${s.device}, ${s.browser}, ${s.city}`} onClick={() => signOut(s)} loading={busy[k]}>Sign out</Button>}
                <Fail text={errs[k]} className="sm:pl-[52px]" />
                </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="border-t border-ink/8 pt-4">
          {ask === "others" ? (
            confirm("others", "others", "Confirm signing out other sessions", `${plural(others.length, "session")} will need to sign in again. This one stays signed in.`, "Cancel", "Sign out all", signOutOthers)
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12.5px] text-mute">{others.length ? plural(others.length, "other session") : "Only this device is signed in."}</p>
              <Button variant="outline" size="sm" data-ss-focus="others" onClick={() => openAsk("others")} disabled={!others.length}>Sign out all other sessions</Button>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby={`${id}-al`} className={CARD}>
        <Head
          icon={BELL}
          id={`${id}-al`}
          title="Login alerts"
          desc="Email me when someone signs in from a new device or city."
          aside={
            <>
              <span aria-hidden className="w-6 text-right text-[12.5px] text-ink-2">{alerts ? "On" : "Off"}</span>
              <Switch checked={alerts} onCheckedChange={toggleAlerts} disabled={busy.alerts} aria-label="Login alerts" />
            </>
          }
        />
        <Fail text={errs.alerts} className={PAD} />
      </section>
    </>,
  );
}

export default SecuritySettings;
