"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { Field } from "@/components/kit/field";
import { Input, PasswordInput } from "@/components/kit/input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui019-ridge { from { opacity: 0; transform: scale(.94) } to { opacity: 1; transform: none } }
@keyframes aui019-ring { 0% { opacity: .55; transform: scale(.92) } 100% { opacity: 0; transform: scale(1.45) } }
@keyframes aui019-scan { 0% { transform: translateY(-34px); opacity: 0 } 15% { opacity: 1 } 85% { opacity: 1 } 100% { transform: translateY(34px); opacity: 0 } }
@keyframes aui019-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui019-pop { from { opacity: 0; transform: scale(.92) } to { opacity: 1; transform: none } }
@keyframes aui019-draw { from { stroke-dashoffset: 24 } to { stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: reduce) { .aui019 * { animation: none !important } }
`;

// The house surface: a lit top edge, a hairline ring and a short two-layer drop.
const SURFACE =
  "bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_16px_40px_-18px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]";
const TINT = "color-mix(in_srgb,var(--color-brand)_13%,var(--color-paper))";
const TILE = "shadow-[inset_0_1px_0_rgb(255_255_255/0.28),inset_0_0_0_1px_rgb(0_0_0/0.12),0_1px_2px_color-mix(in_srgb,var(--color-brand)_40%,transparent),0_8px_20px_-8px_color-mix(in_srgb,var(--color-brand)_70%,transparent)]";

/** The product mark on a brand tile. Swap it for your own logo. */
const Mark = () => (
  <span aria-hidden className={cx("grid h-10 w-10 place-items-center rounded-[11px] bg-brand text-on-brand", TILE)}>
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor">
      <circle cx="6.5" cy="12.5" r="3.5" />
      <circle cx="13.5" cy="12.5" r="3.5" opacity=".7" />
      <circle cx="10" cy="6.5" r="3.5" opacity=".85" />
    </svg>
  </span>
);

const RIDGES = [
  "M6.2 5.4A8.5 8.5 0 0 1 20.5 11.5",
  "M3.6 9.2a8.5 8.5 0 0 0-.1 1.3v1.8",
  "M7.2 19.4c-.5-1.5-.7-3.1-.7-4.9v-3.9a5.5 5.5 0 0 1 11 0v1.6",
  "M9.3 21c-.6-1.9-.8-4-.8-6.3v-4a3.5 3.5 0 0 1 7 0",
  "M12 10.4v4.2c0 2.4.5 4.6 1.4 6.6",
  "M17.5 15.8c0 1.8-.2 3.4-.6 4.8",
  "M20.5 14.4v.6",
];

/** Ridges fade in one by one on mount. */
const Fingerprint = ({ className, stagger = false }: { className?: string; stagger?: boolean }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
    {RIDGES.map((d, i) => (
      <path key={d} d={d} style={stagger ? { animation: `aui019-ridge .6s ${EASE} ${200 + i * 70}ms both`, transformOrigin: "12px 13px" } : undefined} />
    ))}
  </svg>
);
const LaptopGlyph = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 16V6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5V16" />
    <path d="M3.5 16h17l1 2.5a1 1 0 0 1-.9 1.5H3.4a1 1 0 0 1-.9-1.5Z" />
  </svg>
);
const MailGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7.5 8.5 5.75 8.5-5.75" />
  </svg>
);

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export interface PasskeySignInProps {
  brand?: string;
  title?: string;
  subtitle?: string;
  /** The saved passkey shown under the button, e.g. "MacBook Pro · iCloud Keychain". Empty hides it. */
  device?: string;
  deviceMeta?: string;
  /** Run the WebAuthn ceremony here. Resolve to finish, reject (with a message) to show an error. */
  onPasskey?: () => Promise<void>;
  /** The password fallback. Resolve to finish, reject (with a message) to show an error. */
  onPassword?: (data: { email: string; password: string }) => Promise<void>;
  className?: string;
}

/**
 * aui-019 · Passkey sign-in built from kit parts. The fingerprint draws in ridge by ridge on a brand tile, rings
 * pulse from it while your device answers, and a password fallback (Field + PasswordInput) slides in on request.
 */
export function PasskeySignIn({
  brand = "Astabyte",
  title = "Sign in to Astabyte",
  subtitle = "One touch. No password to remember.",
  device = "MacBook Pro · iCloud Keychain",
  deviceMeta = "Last used 2 days ago",
  onPasskey,
  onPassword,
  className,
}: PasskeySignInProps) {
  const [mode, setMode] = useState<"passkey" | "password">("passkey");
  const [waiting, setWaiting] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [passkeyError, setPasskeyError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ email: "", password: "", form: "" });
  const alive = useRef(true);
  const body = useRef<HTMLDivElement>(null);
  const [switched, setSwitched] = useState(false);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // After switching modes, focus the first control of the new one without scrolling the page.
  useEffect(() => {
    if (!switched) return;
    body.current?.querySelector<HTMLElement>("input, button")?.focus({ preventScroll: true });
  }, [mode, switched]);

  const go = (m: "passkey" | "password") => {
    setSwitched(true);
    setErrors({ email: "", password: "", form: "" });
    setMode(m);
  };

  const passkey = async () => {
    if (waiting) return;
    setWaiting(true);
    setPasskeyError("");
    try {
      await (onPasskey ? onPasskey() : wait(2000));
      if (alive.current) setDone("with your passkey");
    } catch (err) {
      if (alive.current) setPasskeyError(err instanceof Error ? err.message : "That didn't work. Try again or use your password.");
    } finally {
      if (alive.current) setWaiting(false);
    }
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (waiting) return;
    const next = {
      email: !email.trim() ? "Enter your email." : !validEmail(email) ? "Enter an email like name@company.com." : "",
      password: !password ? "Enter your password." : password.length < 8 ? "Use at least 8 characters." : "",
      form: "",
    };
    setErrors(next);
    if (next.email || next.password) {
      const first = e.currentTarget.elements.namedItem(next.email ? "email" : "password");
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setWaiting(true);
    try {
      await (onPassword ? onPassword({ email: email.trim(), password }) : wait(1200));
      if (alive.current) setDone(`as ${email.trim()}`);
    } catch (err) {
      if (alive.current) setErrors((x) => ({ ...x, form: err instanceof Error ? err.message : "Something went wrong. Try again." }));
    } finally {
      if (alive.current) setWaiting(false);
    }
  };

  const reset = () => {
    setSwitched(false);
    setDone(null);
    setPassword("");
    setMode("passkey");
  };

  return (
    <div className={cx("aui019 relative w-full max-w-[400px] overflow-hidden rounded-[14px]", SURFACE, className)}>
      <style href="asta-sign-in-aui-019" precedence="asta">{CSS}</style>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-56" style={{ background: `linear-gradient(${TINT}, transparent)` }} />

      {done ? (
        <div className="relative flex min-h-[420px] flex-col items-center justify-center px-7 text-center" role="status" style={{ animation: `aui019-pop .5s ${EASE} both` }}>
          <span className={cx("grid h-14 w-14 place-items-center rounded-[16px] bg-brand text-on-brand", TILE)}>
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="24" style={{ animation: `aui019-draw .5s .15s ${EASE} both` }} />
            </svg>
          </span>
          <h3 className="mt-5 text-[20px] font-medium tracking-[-0.02em] text-ink">You&apos;re in</h3>
          <p className="mt-1.5 max-w-[30ch] break-words text-[14px] leading-snug text-mute">Signed in to {brand} {done}.</p>
          <Button variant="outline" size="sm" className="mt-6" onClick={reset}>
            Sign out
          </Button>
        </div>
      ) : (
        <>
          <div className="relative flex items-start justify-between gap-3 px-6 pt-7 sm:px-7">
            <Mark />
            <Badge tone="accent" size="sm" dot>
              Passkey ready
            </Badge>
          </div>
          <div className="relative px-6 pt-5 sm:px-7">
            <h3 className="text-[22px] font-medium tracking-[-0.025em] text-ink">{title}</h3>
            <p className="mt-1 text-[14px] leading-snug text-mute">{mode === "passkey" ? subtitle : "Use the email and password on your account."}</p>
          </div>

          <div ref={body} key={mode} className="relative px-6 pb-6 pt-6 sm:px-7" style={switched ? { animation: `aui019-in .32s ${EASE} both` } : undefined}>
            {mode === "passkey" ? (
              <div className="flex flex-col">
                {/* The fingerprint on a brand tile. Rings pulse from it while the device answers. */}
                <div className="relative grid place-items-center rounded-[12px] py-7 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_20%,transparent)]" style={{ background: TINT }}>
                  <span className="relative grid h-[72px] w-[72px] place-items-center">
                    {waiting &&
                      [0, 1].map((i) => (
                        <span key={i} aria-hidden className="absolute inset-0 rounded-[20px] shadow-[inset_0_0_0_1.5px_var(--color-brand)]" style={{ animation: `aui019-ring 1.6s ${EASE} ${i * 0.8}s infinite` }} />
                      ))}
                    <span className={cx("relative grid h-[72px] w-[72px] place-items-center overflow-hidden rounded-[20px] bg-brand text-on-brand", TILE)}>
                      <Fingerprint className="h-9 w-9" stagger />
                      {waiting && <span aria-hidden className="absolute inset-x-2 top-1/2 h-px bg-on-brand/80" style={{ animation: `aui019-scan 1.4s ${EASE} infinite` }} />}
                    </span>
                  </span>
                  <p aria-live="polite" className="mt-4 text-[13px] text-ink-2">
                    {waiting ? "Waiting for your device…" : "Face ID, Touch ID or a security key"}
                  </p>
                </div>

                {passkeyError && (
                  <p role="alert" className="mt-3 rounded-[9px] bg-paper-2 px-3 py-2.5 text-[13px] text-ink" style={{ animation: `aui019-in .3s ${EASE} both` }}>
                    {passkeyError}
                  </p>
                )}

                <Button variant="accent" loading={waiting} onClick={passkey} iconLeft={<Fingerprint className="h-4 w-4" />} className="mt-4 w-full">
                  {passkeyError ? "Try your passkey again" : "Sign in with a passkey"}
                </Button>

                {device && (
                  <div className="mt-4 flex items-center gap-3 rounded-[11px] p-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]">
                    <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] text-brand shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_20%,transparent)]" style={{ background: TINT }}>
                      <LaptopGlyph />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium text-ink">{device}</span>
                      <span className="block truncate text-[12px] text-mute">{deviceMeta}</span>
                    </span>
                    <Badge tone="accent" size="sm">
                      Saved
                    </Badge>
                  </div>
                )}

                <Button variant="ghost" size="sm" onClick={() => go("password")} className="mx-auto mt-4">
                  Use a password instead
                </Button>
              </div>
            ) : (
              <form noValidate onSubmit={submit} className="flex flex-col gap-3.5">
                <Field label="Email" error={errors.email || undefined}>
                  <Input
                    name="email"
                    type="email"
                    autoComplete="username webauthn"
                    inputMode="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="maya@astabyte.com"
                    iconLeft={<MailGlyph />}
                    state={errors.email ? "error" : "default"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => email && setErrors((x) => ({ ...x, email: !validEmail(email) ? "Enter an email like name@company.com." : "" }))}
                  />
                </Field>
                <Field label="Password" error={errors.password || undefined}>
                  <PasswordInput
                    placeholder="At least 8 characters"
                    state={errors.password ? "error" : "default"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((x) => ({ ...x, password: "" }));
                    }}
                  />
                </Field>
                {errors.form && (
                  <p role="alert" className="rounded-[9px] bg-paper-2 px-3 py-2.5 text-[13px] text-ink">
                    {errors.form}
                  </p>
                )}
                <Button type="submit" variant="accent" loading={waiting} className="mt-1.5 w-full">
                  Sign in
                </Button>
                <Button variant="ghost" size="sm" onClick={() => go("passkey")} iconLeft={<Fingerprint className="h-4 w-4" />} className="mx-auto">
                  Use a passkey instead
                </Button>
              </form>
            )}
          </div>
          <p className="relative bg-paper-2 px-6 py-3.5 text-center text-[13px] text-mute shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:px-7">
            New to {brand}?{" "}
            <a href="#" onClick={(e) => e.preventDefault()} className="rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
              Create an account
            </a>
          </p>
        </>
      )}
    </div>
  );
}

export default PasskeySignIn;
