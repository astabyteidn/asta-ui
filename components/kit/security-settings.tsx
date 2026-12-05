"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ClipboardButton } from "@/components/kit/copy-button";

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
@keyframes kit-ss-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .kit-ss, .kit-ss * { animation-duration: 0s !important; transition-duration: 0s !important } }`;

const BTN =
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium tracking-[-0.01em] outline-none transition-[background-color,color,box-shadow,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-45";
const SOLID = `${BTN} h-8 px-3 text-[13px] bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.16),0_6px_14px_-8px_rgb(0_0_0/0.45)] hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))] disabled:opacity-70`;
const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const OUTLINE = `${BTN} h-8 px-3 text-[13px] bg-paper text-ink ${LINE} hover:bg-paper-2`;
const GHOST = `${BTN} h-8 px-3 text-[13px] text-ink-2 hover:bg-paper-2 hover:text-ink`;
const GHOST_XS = `${BTN} h-7 px-2.5 text-[12px] text-ink-2 hover:bg-ink/7 hover:text-ink`;
const CARD = `rounded-[12px] bg-paper p-4 sm:p-5 ${LINE}`;
const ROW = "flex flex-wrap items-center gap-x-3 gap-y-2 py-3";
const TILE = "grid h-9 w-9 shrink-0 place-items-center rounded-[10px]";
const PAD = "mt-3 sm:pl-[52px]";
const SUB = "mt-0.5 text-[12px] text-mute";
const FIELD = `h-11 w-full max-w-[220px] rounded-lg bg-paper px-3 text-center font-mono text-[18px] tracking-[0.3em] tabular-nums text-ink outline-none transition-shadow duration-200 placeholder:text-mute ${LINE} focus:!shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_var(--color-ink)]`;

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
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden> <path d={d} /></svg>
);
const SHIELD = "M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6zM9 12l2 2 4-4";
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
function Head({ icon, title, id, desc, aside }: { icon: string; title: string; id: string; desc: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
      <span aria-hidden className={cx(TILE, "bg-paper-2 text-ink-2")}> <Icon d={icon} className="h-[18px] w-[18px]" /></span>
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
      <div role="group" aria-label={label} onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), closeAsk(key, back))} className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-paper-2 p-3" style={rise(25)}>
        <p className="min-w-0 flex-1 basis-[200px] text-[12.5px] text-ink-2">{text}</p>
        <div className="flex gap-2">
          <button type="button" data-ss-focus={`keep-${key}`} onClick={() => closeAsk(key, back)} className={GHOST}>{keep}</button>
          <button type="button" onClick={onGo} disabled={busy[key]} aria-busy={busy[key]} className={SOLID}>{busy[key] ? "Working…" : go}</button>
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

  const others = sessions.filter((s) => !s.current);
  const signOut = async (s: SecuritySession) => {
    const i = others.findIndex((x) => x.id === s.id);
    if (!(await run(`ses-${s.id}`, () => onSignOutSession?.(s.id), "Couldn't sign out that session. Try again."))) return;
    const next = others.filter((x) => x.id !== s.id)[Math.max(0, i - 1)];
    setSessions((all) => all.filter((x) => x.id !== s.id));
    done(`Signed out of ${s.device}.`, next ? `ses-${next.id}` : "sessions");
  };
  const signOutOthers = async () => {
    if (!(await run("others", () => onSignOutOthers?.(), "Couldn't sign out the other sessions. Try again."))) return;
    setSessions((all) => all.filter((x) => x.current));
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
            <span className={cx(TILE, "bg-ink/8")} />
            <span className="mt-1 h-3 w-full max-w-[280px] rounded-full bg-ink/8" />
          </div>
        ))}
      </div>,
    );
  if (error)
    return shell(
      <div role="alert" className="flex flex-col items-center rounded-[12px] bg-paper-2 px-6 py-10 text-center">
        <Icon d={WARN} className="h-5 w-5 text-ink" />
        <p className="mt-3 text-[14px] font-medium">{error}</p>
        <p className="mt-1 text-[12.5px] text-mute">Your settings are unchanged. Only this page didn&apos;t load.</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className={cx(OUTLINE, "mt-4")}>Try again</button>
        )}
      </div>,
    );

  const on = tf === "on" || tf === "codes";
  return shell(
    <>
      <section aria-labelledby={`${id}-tf`} className={CARD}>
        <Head
          icon={SHIELD}
          id={`${id}-tf`}
          title="Two-factor authentication"
          desc={
            <span className="inline-flex flex-wrap items-center gap-x-2">
              <span className={cx("inline-flex items-center gap-1.5 font-medium", on ? "text-ink" : "text-ink-2")}>
                <span aria-hidden className={cx("h-2 w-2 rounded-full", on ? "bg-brand" : "shadow-[inset_0_0_0_1.5px_currentColor]")} />
                {on ? "On" : "Off"}
              </span>
              {on ? "Sign in asks for a code from your authenticator app." : "Ask for a code from an app at every sign in."}
            </span>
          }
          aside={
            tf === "off" ? (
              <button type="button" data-ss-focus="tf" onClick={start} disabled={busy.start} aria-busy={busy.start} className={SOLID}>{busy.start ? "Starting…" : "Turn on"}</button>
            ) : tf === "on" ? (
              <button type="button" data-ss-focus="tf" aria-expanded={ask === "tf"} onClick={() => (ask === "tf" ? closeAsk("tf") : openAsk("tf"))} className={OUTLINE}>Turn off</button>
            ) : null
          }
        />
        <Fail text={errs.start} className={PAD} />
        {tf === "on" && ask === "tf" && confirm("tf", "tf", "Confirm turning off two-factor", "Sign in will only ask for your password. Recovery codes stop working.", "Keep it on", "Turn off", disable)}

        {tf === "setup" && (
          <form onSubmit={verify} noValidate onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), cancelSetup())} className="mt-4 rounded-[12px] bg-paper-2 p-4 sm:p-5" style={rise(3)}>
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
            <div className="mt-5 flex flex-col gap-1.5">
              <label htmlFor={`${id}-code`} className="text-[13px] font-medium">2. Enter the 6-digit code</label>
              <input id={`${id}-code`} data-ss-focus="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" placeholder="123456" value={code} aria-invalid={!!codeErr} aria-describedby={`${id}-code-msg`} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className={FIELD} />
              <p id={`${id}-code-msg`} className={cx("flex min-h-4 items-center gap-1.5 text-[12px]", codeErr ? "font-medium text-ink" : "text-mute")}>
                {codeErr && <Icon d={WARN} className="h-3.5 w-3.5 shrink-0" />}
                {codeErr ?? "The code changes every 30 seconds."}
              </p>
            </div>
            <Fail text={errs.verify} className="mt-3" />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={cancelSetup} className={GHOST}>Cancel</button>
              <button type="submit" disabled={busy.verify} aria-busy={busy.verify} className={SOLID}>{busy.verify ? "Checking…" : "Verify code"}</button>
            </div>
          </form>
        )}

        {tf === "codes" && (
          <div className="mt-4 rounded-[12px] bg-brand/6 p-4 ring-1 ring-inset ring-brand/35 sm:p-5" style={rise(4)}>
            <p className="flex items-center gap-1.5 text-[14px] font-medium">
              <Icon d={WARN} className="h-4 w-4 shrink-0" />
              Save your recovery codes. They&apos;re shown only once.
            </p>
            <p className="mt-1 text-[12.5px] text-ink-2">Lost your phone? Each code signs you in once. Keep them in a password manager.</p>
            <ul aria-label="Recovery codes" className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-lg bg-paper p-3 font-mono text-[13px] tabular-nums @min-[560px]:grid-cols-5">
              {codes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <ClipboardButton data-ss-focus="codes" value={codes.join("\n")} label="Copy all" variant="outline" size="sm" className="bg-paper" />
              <button type="button" onClick={() => onDownloadCodes(codes)} className={cx(OUTLINE, "h-7 px-2.5 text-[12.5px]")}>
                <Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" className="h-3.5 w-3.5" />
                Download codes
              </button>
              <button type="button" onClick={doneCodes} className={cx(SOLID, "ml-auto")}>I&apos;ve saved them</button>
            </div>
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
            <button type="button" data-ss-focus="add" onClick={addPasskey} disabled={busy.add} aria-busy={busy.add} className={cx(OUTLINE, "disabled:opacity-70")}>
              {!busy.add && <Icon d="M12 5v14M5 12h14" className="h-3.5 w-3.5" />}
              {busy.add ? "Waiting for your device…" : "Add passkey"}
            </button>
          }
        />
        <Fail text={errs.add} className={PAD} />
        {passkeys.length === 0 ? (
          <p className="mt-4 rounded-[10px] bg-paper-2 px-4 py-3 text-[12.5px] text-mute">No passkeys yet. Add one from the device you use most.</p>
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
                  <button type="button" data-ss-focus={k} aria-label={`Remove ${pk.name}`} aria-expanded={ask === k} onClick={() => (ask === k ? closeAsk(k) : openAsk(k))} className={GHOST_XS}>Remove</button>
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
            return (
              <li key={s.id} className={cx(ROW, "transition-opacity", busy[k] && "opacity-60")}>
                <span aria-hidden className={cx(TILE, "mr-1 hidden text-mute sm:grid")}> <Icon d={s.kind === "phone" ? PHONE : LAPTOP} className="h-[18px] w-[18px]" /></span>
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 items-center gap-2">
                    <span title={`${s.device} · ${s.browser}`} className="truncate text-[13.5px] font-medium">{s.device} <span className="font-normal text-ink-2">· {s.browser}</span></span>
                    {s.current && <span className="shrink-0 rounded-[5px] bg-brand px-1.5 text-[11px] font-medium leading-5 text-on-brand">This device</span>}
                  </p>
                  <p className={cx(SUB, "truncate")}>{s.city} · <span className="tabular-nums">{s.current ? "Active now" : ago(s.lastActive, clock)}</span></p>
                </div>
                {!s.current && (
                  <button type="button" data-ss-focus={k} aria-label={`Sign out of ${s.device}, ${s.browser}, ${s.city}`} onClick={() => signOut(s)} disabled={busy[k]} aria-busy={busy[k]} className={GHOST_XS}>{busy[k] ? "Signing out…" : "Sign out"}</button>
                )}
                <Fail text={errs[k]} className="sm:pl-[52px]" />
              </li>
            );
          })}
        </ul>
        <div className="mt-2 border-t border-ink/8 pt-4">
          {ask === "others" ? (
            confirm("others", "others", "Confirm signing out other sessions", `${plural(others.length, "session")} will need to sign in again. This one stays signed in.`, "Cancel", "Sign out all", signOutOthers)
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12.5px] text-mute">{others.length ? plural(others.length, "other session") : "Only this device is signed in."}</p>
              <button type="button" data-ss-focus="others" onClick={() => openAsk("others")} disabled={!others.length} className={OUTLINE}>Sign out all other sessions</button>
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
              <button type="button" role="switch" aria-checked={alerts} aria-labelledby={`${id}-al`} aria-describedby={`${id}-al-d`} disabled={busy.alerts} onClick={toggleAlerts} className="relative h-6 w-10 shrink-0 rounded-full bg-ink/20 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-60 aria-checked:bg-brand">
                <span aria-hidden className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-300" style={{ transform: alerts ? "translateX(16px)" : "none", transitionTimingFunction: CURVE }} />
              </button>
            </>
          }
        />
        <Fail text={errs.alerts} className={PAD} />
      </section>
    </>,
  );
}

export default SecuritySettings;
