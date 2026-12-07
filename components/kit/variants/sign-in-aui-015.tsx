"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Avatar } from "@/components/kit/avatar";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { Field } from "@/components/kit/field";
import { Input } from "@/components/kit/input";
import { OtpInput } from "@/components/kit/otp-input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
// The house surface: a lit top edge, a hairline ring and a short two-layer drop.
const SURFACE =
  "bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_16px_40px_-18px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]";
const TINT = "color-mix(in_srgb,var(--color-brand)_13%,var(--color-paper))";
const WELL = "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

const CSS = `
@keyframes aui015-rise { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes aui015-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@keyframes aui015-drop { from { opacity: 0; transform: translateY(-16px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes aui015-fly { 0% { transform: none; opacity: 1 } 35% { transform: translate(-3px, 2px) rotate(-8deg) } 100% { transform: translate(40px, -34px) rotate(12deg) scale(.6); opacity: 0 } }
@keyframes aui015-land { from { opacity: 0; transform: translate(-22px, 18px) rotate(-10deg) scale(.7) } to { opacity: 1; transform: none } }
@keyframes aui015-drain { from { transform: scaleX(1) } to { transform: scaleX(0) } }
@media (prefers-reduced-motion: reduce) { .aui015 * { animation: none !important; transition: none !important } }
`;

const rise = (i: number): CSSProperties => ({ animation: `aui015-rise .55s ${EASE} ${80 + i * 50}ms both` });
const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** The product mark on a brand tile. Swap it for your own logo. */
const Mark = ({ children }: { children?: ReactNode }) => (
  <span
    aria-hidden
    className="grid h-10 w-10 place-items-center rounded-[11px] bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.28),inset_0_0_0_1px_rgb(0_0_0/0.12),0_1px_2px_color-mix(in_srgb,var(--color-brand)_40%,transparent),0_8px_20px_-8px_color-mix(in_srgb,var(--color-brand)_70%,transparent)]"
  >
    {children ?? (
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor">
        <circle cx="6.5" cy="12.5" r="3.5" />
        <circle cx="13.5" cy="12.5" r="3.5" opacity=".7" />
        <circle cx="10" cy="6.5" r="3.5" opacity=".85" />
      </svg>
    )}
  </span>
);

const Plane = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <svg viewBox="0 0 24 24" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20.5 3.5 10 14" />
    <path d="m20.5 3.5-6.5 17-4-6.5-6.5-4Z" />
  </svg>
);
const MailGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7.5 8.5 5.75 8.5-5.75" />
  </svg>
);

export interface MagicLinkSignInProps {
  brand?: string;
  title?: string;
  subtitle?: string;
  defaultEmail?: string;
  /** Sends the link. Resolve when it's sent, reject (with a message) to show an error. */
  onSend?: (email: string) => Promise<void>;
  /** Sends the link again. Defaults to `onSend`. */
  onResend?: (email: string) => Promise<void>;
  /** Checks the 6-digit code from the same email. Resolve to sign in, reject (with a message) for a wrong code. */
  onVerify?: (code: string) => Promise<void>;
  /** Seconds before Resend unlocks. */
  resendAfter?: number;
  /** Link for the Open mail button. */
  mailHref?: string;
  className?: string;
}

/**
 * aui-015 · Magic link sign-in, built from kit parts. The send arrow flies off as a paper plane, the email
 * drops into a small inbox preview, the code from the same email can be typed instead, and Resend carries a
 * timer bar that drains over the countdown.
 */
export function MagicLinkSignIn({
  brand = "Astabyte",
  title = "Sign in with email",
  subtitle = "No password. We'll email you a link and a code.",
  defaultEmail = "",
  onSend,
  onResend,
  onVerify,
  resendAfter = 30,
  mailHref = "mailto:",
  className,
}: MagicLinkSignInProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [touched, setTouched] = useState(false);
  const [stage, setStage] = useState<"form" | "flying" | "sent" | "done">("form");
  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);
  const [sends, setSends] = useState(0);
  const [left, setLeft] = useState(0);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [checking, setChecking] = useState(false);
  const alive = useRef(true);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const error = !email.trim() ? "Enter your email." : !validEmail(email) ? "Enter an email like name@company.com." : "";
  const shown = (touched && error) || formError;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  // Let the plane leave before the card swaps.
  useEffect(() => {
    if (stage !== "flying") return;
    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setStage("sent"), quick ? 0 : 440);
    return () => clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (stage === "sent" || stage === "done") heading.current?.focus({ preventScroll: true });
  }, [stage]);

  const focusEmail = () => {
    const el = form.current?.elements.namedItem("email");
    if (el instanceof HTMLInputElement) el.focus();
  };
  const send = (to: string) => (onSend ? onSend(to) : wait(1100));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pending || stage !== "form") return;
    setTouched(true);
    setFormError("");
    if (error) {
      focusEmail();
      return;
    }
    setPending(true);
    try {
      await send(email.trim());
      if (!alive.current) return;
      setStage("flying");
      setLeft(resendAfter);
      setSends((n) => n + 1);
      setNote("");
      setCode("");
      setCodeError("");
    } catch (err) {
      if (!alive.current) return;
      setFormError(err instanceof Error ? err.message : "We couldn't send the link. Try again.");
      focusEmail();
    } finally {
      if (alive.current) setPending(false);
    }
  };

  const resend = async () => {
    if (left > 0 || resending) return;
    setResending(true);
    setNote("");
    try {
      await (onResend ? onResend(email.trim()) : send(email.trim()));
      if (!alive.current) return;
      setNote("Sent again. Give it a minute.");
      setLeft(resendAfter);
      setSends((n) => n + 1);
    } catch (err) {
      if (alive.current) setNote(err instanceof Error ? err.message : "We couldn't resend it. Try again.");
    } finally {
      if (alive.current) setResending(false);
    }
  };

  const verify = async (value: string) => {
    if (checking) return;
    setChecking(true);
    setCodeError("");
    try {
      await (onVerify ? onVerify(value) : wait(900));
      if (alive.current) setStage("done");
    } catch (err) {
      if (alive.current) setCodeError(err instanceof Error ? err.message : "That code didn't work. Check the email and try again.");
    } finally {
      if (alive.current) setChecking(false);
    }
  };

  const back = () => {
    setStage("form");
    setLeft(0);
    setNote("");
    setTimeout(focusEmail, 0);
  };

  return (
    <div className={cx("aui015 relative w-full max-w-[400px] overflow-hidden rounded-[14px]", SURFACE, className)}>
      <style href="asta-sign-in-aui-015" precedence="asta">{CSS}</style>
      {/* One brand moment: a soft brand wash behind the mark. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-44" style={{ background: `linear-gradient(${TINT}, transparent)` }} />

      {stage === "form" || stage === "flying" ? (
        <form ref={form} noValidate onSubmit={submit} className="relative flex flex-col">
          <div className="px-6 pb-6 pt-7 sm:px-7">
            <div className="flex items-start justify-between gap-3" style={rise(0)}>
              <Mark />
              <Badge tone="accent" size="sm">
                No password
              </Badge>
            </div>
            <h3 className="mt-5 text-[22px] font-medium tracking-[-0.025em] text-ink" style={rise(1)}>
              {title}
            </h3>
            <p className="mt-1 text-[14px] leading-snug text-mute" style={rise(2)}>
              {subtitle}
            </p>

            <div className="mt-6" style={rise(3)}>
              <Field label="Work email" hint="Use the address your team invited." error={shown || undefined}>
                <Input
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="maya@astabyte.com"
                  iconLeft={<MailGlyph />}
                  state={shown ? "error" : "default"}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFormError("");
                    // A fix clears the error while typing; a new one waits for blur.
                    if (touched && validEmail(e.target.value)) setTouched(false);
                  }}
                  onBlur={() => email && setTouched(true)}
                />
              </Field>
            </div>

            <div style={rise(4)}>
              <Button
                type="submit"
                variant="accent"
                loading={pending}
                className="group mt-5 w-full"
                iconRight={
                  <Plane
                    className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    style={stage === "flying" ? { animation: `aui015-fly .45s ${EASE} both` } : { transitionTimingFunction: EASE }}
                  />
                }
              >
                {stage === "flying" ? "Sent" : "Email me a link"}
              </Button>
            </div>
          </div>
          <p className="flex items-center justify-center gap-1.5 bg-paper-2 px-6 py-3.5 text-[12.5px] text-mute shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
              <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
            </svg>
            Links work once and expire in 15 minutes.
          </p>
        </form>
      ) : stage === "done" ? (
        <div className="relative flex min-h-[420px] flex-col items-center justify-center px-7 text-center" role="status" style={rise(0)}>
          <Mark>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4 12 5.5 5.5L20 7" />
            </svg>
          </Mark>
          <h3 ref={heading} tabIndex={-1} className="mt-5 text-[20px] font-medium tracking-[-0.02em] text-ink outline-none">
            You&apos;re in
          </h3>
          <p className="mt-1.5 max-w-[30ch] break-words text-[14px] leading-snug text-mute">
            Signed in as <span className="text-ink">{email.trim()}</span>.
          </p>
          <Button variant="outline" size="sm" className="mt-6" onClick={back}>
            Sign out
          </Button>
        </div>
      ) : (
        <div className="relative flex flex-col">
          <div className="px-6 pb-6 pt-7 sm:px-7">
            <div className="flex items-start justify-between gap-3" style={rise(0)}>
              <Mark>
                <Plane className="h-[18px] w-[18px]" style={{ animation: `aui015-land .6s ${EASE} both` }} />
              </Mark>
              <Badge tone="accent" size="sm" dot>
                Link sent
              </Badge>
            </div>
            <h3 ref={heading} tabIndex={-1} className="mt-5 text-[22px] font-medium tracking-[-0.025em] text-ink outline-none" style={rise(1)}>
              Check your inbox
            </h3>
            <p className="mt-1 text-[14px] leading-snug text-mute" style={rise(2)}>
              We sent a link and a code to <span className="break-all font-medium text-ink">{email.trim()}</span>.
            </p>

            {/* The email itself, landing in a small inbox. */}
            <div key={sends} className={cx("mt-5 flex items-start gap-3 rounded-[11px] p-3.5", WELL)} style={{ animation: `aui015-drop .7s ${EASE} 260ms both` }} aria-hidden>
              <Avatar name={brand} size="sm" shape="square" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-ink">{brand}</span>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-mute">
                    now
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                  </span>
                </div>
                <p className="truncate text-[13px] text-ink">Your sign-in link for {brand}</p>
                <p className="truncate text-[12.5px] text-mute">Tap the button or enter the code. It expires in 15 minutes.</p>
              </div>
            </div>

            <div className="mt-5" style={rise(3)}>
              <p className="text-[13px] font-medium text-ink">
                Or enter the code
              </p>
              {/* The boxes share the card's width, so six fit on a phone too. */}
              <OtpInput
                className="mt-2 !flex w-full [&>div]:w-full [&_.block]:min-w-0 [&_.block]:flex-1 [&_.grid]:h-12 [&_.grid]:w-full [&_.grid]:text-[20px]"
                length={6}
                groupSize={3}
                label="6-digit code from the email"
                name="code"
                value={code}
                onChange={(v) => {
                  setCode(v);
                  if (codeError) setCodeError("");
                }}
                onComplete={verify}
                error={!!codeError}
                disabled={checking}
              />
              <p role={codeError ? "alert" : "status"} className={cx("mt-2 min-h-[18px] text-[12.5px]", codeError ? "text-ink" : "text-mute")}>
                {codeError || (checking ? "Checking the code…" : "")}
              </p>
            </div>

            <div className="mt-3 grid grid-cols-[1fr_auto] gap-2" style={rise(4)}>
              <Button href={mailHref} variant="accent" nudge iconRight={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 17 17 7" /><path d="M9 7h8v8" /></svg>}>
                Open mail
              </Button>
              <Button variant="outline" onClick={resend} disabled={left > 0} loading={resending} className="relative min-w-[124px] overflow-hidden">
                <span className="tabular-nums">{left > 0 ? `Resend in ${left}s` : "Resend"}</span>
                {left > 0 && <span key={sends} aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand" style={{ animation: `aui015-drain ${resendAfter}s linear both` }} />}
              </Button>
            </div>
            <p role="status" className="mt-3 min-h-[18px] text-center text-[12.5px] text-ink">
              {note && (
                <span key={note} className="inline-block" style={{ animation: `aui015-in .3s ${EASE} both` }}>
                  {note}
                </span>
              )}
            </p>
          </div>
          <p className="bg-paper-2 px-6 py-3.5 text-center text-[13px] text-mute shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            Wrong address?{" "}
            <Button variant="link" onClick={back} className="!text-brand">
              Change it
            </Button>
          </p>
        </div>
      )}
    </div>
  );
}

export default MagicLinkSignIn;
