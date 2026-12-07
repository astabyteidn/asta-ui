"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Avatar } from "@/components/kit/avatar";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { Field } from "@/components/kit/field";
import { Input, PasswordInput } from "@/components/kit/input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui018-in { from { opacity: 0; transform: translateX(14px) } to { opacity: 1; transform: none } }
@keyframes aui018-back { from { opacity: 0; transform: translateX(-14px) } to { opacity: 1; transform: none } }
@keyframes aui018-pop { from { opacity: 0; transform: scale(.92) } to { opacity: 1; transform: none } }
@keyframes aui018-draw { from { stroke-dashoffset: 24 } to { stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: reduce) { .aui018 * { animation: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";

// The house surface: a lit top edge, a hairline ring and a short two-layer drop.
const SURFACE =
  "bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_16px_40px_-18px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]";
const TINT = "color-mix(in_srgb,var(--color-brand)_13%,var(--color-paper))";

/** The product mark on a brand tile. Swap it for your own logo. */
const Mark = () => (
  <span
    aria-hidden
    className="grid h-10 w-10 place-items-center rounded-[11px] bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.28),inset_0_0_0_1px_rgb(0_0_0/0.12),0_1px_2px_color-mix(in_srgb,var(--color-brand)_40%,transparent),0_8px_20px_-8px_color-mix(in_srgb,var(--color-brand)_70%,transparent)]"
  >
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor">
      <circle cx="6.5" cy="12.5" r="3.5" />
      <circle cx="13.5" cy="12.5" r="3.5" opacity=".7" />
      <circle cx="10" cy="6.5" r="3.5" opacity=".85" />
    </svg>
  </span>
);
const MailGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7.5 8.5 5.75 8.5-5.75" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 12h16" />
    <path d="m14 6 6 6-6 6" />
  </svg>
);

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const nameFrom = (email: string) =>
  email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(" ") || email;

export interface StepSignInProps {
  brand?: string;
  title?: string;
  subtitle?: string;
  defaultEmail?: string;
  /** Step 1. Resolve to move on (optionally with the account's display name), reject (with a message) to show an error. */
  onEmail?: (email: string) => Promise<void | { name?: string }>;
  /** Step 2. Resolve to finish, reject (with a message) to show an error. */
  onSubmit?: (data: { email: string; password: string }) => Promise<void>;
  className?: string;
}

/**
 * aui-018 · Two-step sign-in built from kit parts. The email comes first; then the card slides to an account
 * chip with an Avatar, a brand progress rail fills to step 2, and a Caps Lock hint appears while you type.
 */
export function StepSignIn({ brand = "Astabyte", title = "Sign in to Astabyte", subtitle = "Enter your work email to continue.", defaultEmail = "", onEmail, onSubmit, className }: StepSignInProps) {
  const [step, setStep] = useState<0 | 1>(0);
  const [dir, setDir] = useState<"in" | "back">("in");
  const [email, setEmail] = useState(defaultEmail);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [caps, setCaps] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const alive = useRef(true);
  const body = useRef<HTMLDivElement>(null);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Focus the new step's field after a move, without scrolling the page.
  useEffect(() => {
    if (!moved) return;
    body.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [step, moved]);

  const fail = (k: "email" | "password", msg: string) => {
    setErrors((e) => ({ ...e, [k]: msg }));
    body.current?.querySelector("input")?.focus({ preventScroll: true });
  };

  const next = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const msg = !email.trim() ? "Enter your email." : !validEmail(email) ? "Enter an email like name@company.com." : "";
    if (msg) return fail("email", msg);
    setPending(true);
    try {
      const res = await (onEmail ? onEmail(email.trim()) : wait(700));
      if (!alive.current) return;
      setName((res && res.name) || nameFrom(email.trim()));
      setErrors({ email: "", password: "" });
      setMoved(true);
      setDir("in");
      setStep(1);
    } catch (err) {
      if (alive.current) fail("email", err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      if (alive.current) setPending(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const msg = !password ? "Enter your password." : password.length < 8 ? "Use at least 8 characters." : "";
    if (msg) return fail("password", msg);
    setPending(true);
    try {
      await (onSubmit ? onSubmit({ email: email.trim(), password }) : wait(1200));
      if (alive.current) setDone(true);
    } catch (err) {
      if (alive.current) fail("password", err instanceof Error ? err.message : "That password doesn't match. Try again.");
    } finally {
      if (alive.current) setPending(false);
    }
  };

  const back = () => {
    setMoved(true);
    setDir("back");
    setStep(0);
    setPassword("");
    setCaps(false);
    setErrors({ email: "", password: "" });
  };

  const reset = () => {
    setMoved(false);
    setDone(false);
    setStep(0);
    setPassword("");
  };

  const capsCheck = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.("CapsLock") ?? false);

  return (
    <div className={cx("aui018 relative w-full max-w-[400px] overflow-hidden rounded-[14px]", SURFACE, className)}>
      <style href="asta-sign-in-aui-018" precedence="asta">{CSS}</style>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-44" style={{ background: `linear-gradient(${TINT}, transparent)` }} />

      {done ? (
        <div className="relative flex min-h-[400px] flex-col items-center justify-center px-7 text-center" role="status" style={{ animation: `aui018-pop .5s ${EASE} both` }}>
          <span className="grid h-14 w-14 place-items-center rounded-[16px] bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_10px_24px_-10px_color-mix(in_srgb,var(--color-brand)_80%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="24" style={{ animation: `aui018-draw .5s .15s ${EASE} both` }} />
            </svg>
          </span>
          <h3 className="mt-5 text-[20px] font-medium tracking-[-0.02em] text-ink">Welcome back, {name.split(" ")[0]}</h3>
          <p className="mt-1.5 max-w-[28ch] text-[14px] leading-snug text-mute">Opening your {brand} workspace.</p>
          <Button variant="outline" size="sm" className="mt-6" onClick={reset}>
            Sign out
          </Button>
        </div>
      ) : (
        <>
          <div className="relative px-6 pt-7 sm:px-7">
            <div className="flex items-start justify-between gap-3">
              <Mark />
              <Badge tone="accent" size="sm">
                Step {step + 1} of 2
              </Badge>
            </div>
            {/* The rail fills to the current step. */}
            <div aria-hidden className="mt-5 flex gap-1.5">
              {[0, 1].map((i) => (
                <span key={i} className="relative h-1 flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-brand)_16%,var(--color-paper))]">
                  <span
                    className="absolute inset-0 origin-left rounded-full bg-brand transition-transform duration-500 motion-reduce:transition-none"
                    style={{ transform: `scaleX(${i <= step ? 1 : 0})`, transitionTimingFunction: EASE }}
                  />
                </span>
              ))}
            </div>
          </div>

          <div ref={body} key={step} className="relative px-6 pb-6 pt-5 sm:px-7" style={moved ? { animation: `aui018-${dir} .36s ${EASE} both` } : undefined}>
            {step === 0 ? (
              <form noValidate onSubmit={next} className="flex flex-col">
                <h3 className="text-[22px] font-medium tracking-[-0.025em] text-ink">{title}</h3>
                <p className="mt-1 text-[14px] leading-snug text-mute">{subtitle}</p>
                <Field label="Work email" error={errors.email || undefined} hint="We'll check which sign-in your team uses." className="mt-6">
                  <Input
                    name="email"
                    type="email"
                    autoComplete="username"
                    inputMode="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="maya@astabyte.com"
                    iconLeft={<MailGlyph />}
                    state={errors.email ? "error" : "default"}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((x) => ({ ...x, email: "" }));
                    }}
                  />
                </Field>
                <Button type="submit" variant="accent" loading={pending} iconRight={<Arrow />} className="mt-5 w-full">
                  Continue
                </Button>
              </form>
            ) : (
              <form noValidate onSubmit={submit} className="flex flex-col">
                <h3 className="text-[22px] font-medium tracking-[-0.025em] text-ink">Enter your password</h3>
                {/* The account chip: who you're signing in as, with a way back. */}
                <div className="mt-4 flex items-center gap-3 rounded-[11px] p-2.5 pr-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_22%,transparent)]" style={{ background: TINT }}>
                  <Avatar name={name} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium text-ink">{name}</span>
                    <span className="block truncate text-[12.5px] text-mute">{email.trim()}</span>
                  </span>
                  <Button variant="ghost" size="xs" onClick={back}>
                    Change
                  </Button>
                </div>
                <Field
                  label="Password"
                  error={errors.password || undefined}
                  hint={caps ? "Caps Lock is on." : undefined}
                  aside={
                    <a href="#" onClick={(e) => e.preventDefault()} className="rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
                      Forgot password?
                    </a>
                  }
                  className="mt-5"
                >
                  <PasswordInput
                    placeholder="At least 8 characters"
                    state={errors.password ? "error" : "default"}
                    value={password}
                    onKeyUp={capsCheck}
                    onKeyDown={capsCheck}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((x) => ({ ...x, password: "" }));
                    }}
                  />
                </Field>
                {/* Keeps the username next to the password for password managers. */}
                <input type="email" name="username" autoComplete="username" value={email.trim()} readOnly hidden />
                <Button type="submit" variant="accent" loading={pending} className="mt-5 w-full">
                  Sign in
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

export default StepSignIn;
