"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui241-in { from { opacity: 0; transform: translateY(-4px) } }
@media (prefers-reduced-motion: reduce) { .aui241 * { animation: none !important; transition-duration: 0s !important } }`;

export interface RotateResult {
  /** The new full secret. Shown once. */
  secret: string;
}

export interface ApiKeyRotateProps {
  /** Name of the key, e.g. "Production server". */
  name?: string;
  /** Environment label, e.g. "Live". */
  environment?: string;
  /** The current secret. Masked until revealed. */
  secret?: string;
  /** Characters kept visible at the start and end while masked. */
  visible?: [number, number];
  /** In words, e.g. "3 min ago from 103.28.12.4". */
  lastUsed?: string;
  created?: string;
  /** Grace periods to offer, in hours. 0 means the old key stops at once. */
  graceOptions?: number[];
  /** Make a new secret. The old one keeps working for `graceHours`. Reject with an Error to show it. */
  onRotate?: (graceHours: number) => Promise<RotateResult> | RotateResult;
  /** Stop the old key before its grace period ends. */
  onRevokeOld?: () => Promise<void> | void;
  /** Hide a revealed secret again after this many seconds. */
  autoHide?: number;
  className?: string;
}

const Icon = ({ d, className = "h-3.5 w-3.5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const EYE = "M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12ZM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z";
const EYE_OFF = "M4 4l16 16M9.9 5.7A9.9 9.9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.7 3.4M6.4 7.2A16.6 16.6 0 0 0 2.5 12S6 18.5 12 18.5a9.6 9.6 0 0 0 4.1-.9M10 10.2a2.5 2.5 0 0 0 3.6 3.6";
const COPY = "M9 9h11v11H9zM5 15H4V4h11v1";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const ROTATE = "M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4";
const WARN = "M12 8v5M12 16.5h.01M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z";

const ICON_BTN =
  "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:text-ink";

const mask = (s: string, [a, b]: [number, number]) => `${s.slice(0, a)}${"•".repeat(Math.max(4, Math.min(16, s.length - a - b)))}${s.slice(-b)}`;
const graceLabel = (h: number) => (h === 0 ? "Stop it now" : h < 24 ? `Keep it ${h} ${h === 1 ? "hour" : "hours"}` : `Keep it ${h / 24} ${h === 24 ? "day" : "days"}`);
const stamp = (d: Date) => `${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;


const demoRotate = () =>
  new Promise<RotateResult>((r) =>
    setTimeout(() => r({ secret: `ak_live_${Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("")}` }), 900),
  );

/**
 * One key, rotated safely. Reveal shows the secret for a short while and hides it again; Copy copies it. Rotate asks
 * how long the old key should keep working, makes a new one and shows its secret once. The old key then sits below
 * with the time it stops, and can be revoked early.
 */
export function ApiKeyRotate({
  name = "Production server",
  environment = "Live",
  secret: initial = "ak_live_8c1e5b0d47f2a9c3e6b18d0f72a43f9a",
  visible = [8, 4],
  lastUsed = "3 min ago",
  created = "12 Aug 2026",
  graceOptions = [0, 1, 24, 168],
  onRotate,
  onRevokeOld,
  autoHide = 30,
  className,
}: ApiKeyRotateProps) {
  const id = useId();
  const [secret, setSecret] = useState(initial);
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState<"idle" | "choose" | "rotating" | "fresh">("idle");
  const [grace, setGrace] = useState(graceOptions.includes(24) ? 24 : graceOptions[0] ?? 0);
  const [old, setOld] = useState<{ secret: string; until: Date } | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const hideT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const copyT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(hideT.current);
      clearTimeout(copyT.current);
    };
  }, []);

  const reveal = () => {
    clearTimeout(hideT.current);
    if (shown) return setShown(false);
    setShown(true);
    hideT.current = setTimeout(() => setShown(false), autoHide * 1000);
  };
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setNote("Secret copied.");
      clearTimeout(copyT.current);
      copyT.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setNote("Copy didn't work. Reveal the secret and copy it by hand.");
    }
  };
  const rotate = async () => {
    setStep("rotating");
    setError("");
    try {
      const res = await (onRotate ?? demoRotate)(grace);
      if (!alive.current) return;
      setOld(grace > 0 ? { secret, until: new Date(Date.now() + grace * 3600_000) } : null);
      setSecret(res.secret);
      setShown(true);
      clearTimeout(hideT.current);
      setStep("fresh");
      setNote(grace > 0 ? "New secret made. The old one keeps working for now." : "New secret made. The old one stopped working.");
    } catch (e) {
      if (!alive.current) return;
      setError(e instanceof Error && e.message ? e.message : "The key wasn't rotated. Your current secret still works.");
      setStep("choose");
    }
  };
  const revokeOld = async () => {
    setRevoking(true);
    try {
      await onRevokeOld?.();
      if (!alive.current) return;
      setOld(null);
      setNote("Old secret revoked.");
    } finally {
      if (alive.current) setRevoking(false);
    }
  };

  const fresh = step === "fresh";

  return (
    <section aria-labelledby={`${id}-t`} className={cx("aui241 w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-api-keys-aui-241" precedence="asta">{CSS}</style>
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id={`${id}-t`} className="flex items-center gap-2 text-[15px] font-medium tracking-[-0.01em] text-ink">
              {name}
              <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
                {environment}
              </span>
            </h3>
            <p className="mt-1 text-[13px] text-mute">
              Created {created} · last used {fresh ? "never" : lastUsed}
            </p>
          </div>
          {step === "idle" && (
            <Button variant="outline" size="sm" onClick={() => setStep("choose")} iconLeft={<Icon d={ROTATE} />}>
              Rotate
            </Button>
          )}
        </div>

        {fresh && (
          <p className="mt-4 flex items-start gap-2 rounded-[10px] bg-[color-mix(in_srgb,var(--color-brand)_7%,transparent)] px-3 py-2.5 text-[13px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" style={{ animation: "aui241-in .3s cubic-bezier(.16,1,.3,1) both" }}>
            <Icon d={WARN} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
            Copy this secret now. Once you leave this page it is shown masked for good.
          </p>
        )}

        <label htmlFor={`${id}-s`} className="mt-5 block text-[12px] text-mute">
          {fresh ? "New secret" : "Secret"}
        </label>
        <div className={cx("mt-1.5 flex items-center gap-1 rounded-[10px] bg-paper-2 py-1 pl-3 pr-1 transition-[box-shadow] duration-300", fresh ? "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_45%,transparent),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_12%,transparent)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
          <input
            id={`${id}-s`}
            readOnly
            value={shown ? secret : mask(secret, visible)}
            onFocus={(e) => shown && e.currentTarget.select()}
            spellCheck={false}
            className="h-8 min-w-0 flex-1 bg-transparent font-mono text-[16px] text-ink outline-none sm:text-[13px]"
          />
          <button type="button" onClick={reveal} aria-pressed={shown} aria-label={shown ? "Hide secret" : "Reveal secret"} className={ICON_BTN}>
            <Icon d={shown ? EYE_OFF : EYE} className="h-4 w-4" />
          </button>
          <Button variant={fresh ? "solid" : "outline"} size="sm" onClick={() => copy(secret)} aria-label={copied ? "Copied" : "Copy secret"} className="max-sm:w-8 max-sm:!px-0">
            <Icon d={copied ? CHECK : COPY} />
            <span className="max-sm:hidden">{copied ? "Copied" : "Copy"}</span>
          </Button>
        </div>
        {shown && !fresh && <p className="mt-1.5 text-[12px] text-mute">Hides again in {autoHide} seconds.</p>}

        {(step === "choose" || step === "rotating") && (
          <fieldset className="mt-4 rounded-[10px] bg-paper-2 p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" disabled={step === "rotating"} style={{ animation: "aui241-in .3s cubic-bezier(.16,1,.3,1) both" }}>
            <legend className="float-left mb-2.5 w-full text-[13px] font-medium text-ink">What happens to the current secret?</legend>
            <div className="clear-left grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {graceOptions.map((h) => (
                <label key={h} className="relative">
                  <input type="radio" name={`${id}-grace`} value={h} checked={grace === h} onChange={() => setGrace(h)} className="peer sr-only" />
                  <span className="flex h-9 cursor-pointer items-center justify-center rounded-[8px] px-2 text-center text-[12.5px] text-mute transition-[background-color,box-shadow,color] duration-150 hover:text-ink peer-checked:bg-paper peer-checked:font-medium peer-checked:text-ink peer-checked:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50 peer-disabled:opacity-60">
                    {graceLabel(h)}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-2.5 text-[12px] text-mute">{grace === 0 ? "Requests with the current secret fail as soon as you rotate." : "Both secrets work until then, so you can deploy the new one first."}</p>
            {error && (
              <p role="alert" className="mt-2.5 flex items-start gap-2 text-[12.5px] font-medium text-ink">
                <Icon d={WARN} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}
            <div className="mt-3 flex justify-end gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => setStep("idle")}>
                Cancel
              </Button>
              <Button variant="solid" size="sm" onClick={rotate} loading={step === "rotating"}>
                Rotate secret
              </Button>
            </div>
          </fieldset>
        )}
        {fresh && (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 mt-3"
            onClick={() => {
              setShown(false);
              setStep("idle");
            }}
          >
            I&apos;ve saved it
          </Button>
        )}
      </div>

      {old && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-4 sm:px-6" style={{ animation: "aui241-in .3s cubic-bezier(.16,1,.3,1) both" }}>
          <div className="min-w-0">
            <p className="truncate font-mono text-[12.5px] text-ink-2">{mask(old.secret, visible)}</p>
            <p className="mt-0.5 text-[12px] tabular-nums text-mute">Old secret, stops working {stamp(old.until)}</p>
          </div>
          <Button variant="outline" size="sm" onClick={revokeOld} loading={revoking}>
            Revoke old secret
          </Button>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {note}
      </p>
    </section>
  );
}

export default ApiKeyRotate;
