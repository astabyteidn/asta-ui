"use client";

import { useState, type FormEvent } from "react";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { Checkbox } from "@/components/kit/checkbox";
import { Field } from "@/components/kit/field";
import { Input, PasswordInput } from "@/components/kit/input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes kit-signin-pop { from { opacity: 0; transform: scale(.94) translateY(6px) } to { opacity: 1; transform: none } }
@keyframes kit-signin-draw { from { stroke-dashoffset: 24 } to { stroke-dashoffset: 0 } }
@keyframes kit-signin-up { from { opacity: 0; transform: translateY(6px) } }
@media (prefers-reduced-motion: reduce) { .kit-signin * { animation: none !important } }
`;

// The house surface: a lit top edge, a hairline ring and a short two-layer drop.
const SURFACE =
  "bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_16px_40px_-18px_rgb(0_0_0/0.24)]";
const TINT = "color-mix(in srgb, var(--color-brand) 13%, var(--color-paper))";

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

const GoogleGlyph = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path fill="currentColor" d="M8 6.6v2.9h4.1A4.3 4.3 0 0 1 8 12.4a4.4 4.4 0 0 1 0-8.8c1.1 0 2.1.4 2.9 1.1l2-2A7.3 7.3 0 0 0 8 .7a7.3 7.3 0 1 0 0 14.6c4.2 0 7-3 7-7.1 0-.5 0-1-.1-1.5H8Z" />
  </svg>
);
const GitHubGlyph = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path
      fill="currentColor"
      d="M8 .5a7.5 7.5 0 0 0-2.4 14.6c.4.1.5-.2.5-.4v-1.4c-2.1.5-2.5-.9-2.5-.9-.4-.9-.9-1.1-.9-1.1-.7-.5 0-.5 0-.5.8.1 1.2.8 1.2.8.7 1.2 1.8.8 2.2.6.1-.5.3-.8.5-1-1.7-.2-3.4-.8-3.4-3.7 0-.8.3-1.5.8-2-.1-.2-.3-1 .1-2 0 0 .6-.2 2.1.8a7 7 0 0 1 3.8 0c1.4-1 2.1-.8 2.1-.8.4 1 .2 1.8.1 2 .5.5.8 1.2.8 2 0 2.9-1.8 3.5-3.4 3.7.3.2.5.7.5 1.4v2.1c0 .2.1.5.5.4A7.5 7.5 0 0 0 8 .5Z"
    />
  </svg>
);
const MailGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7.5 8.5 5.75 8.5-5.75" />
  </svg>
);

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export interface SignInCardProps {
  title?: string;
  subtitle?: string;
  /** Called with the credentials; resolve to finish, reject (with a message) to show an error. */
  onSubmit?: (data: { email: string; password: string }) => Promise<void>;
  onSocial?: (provider: "google" | "github") => void;
  className?: string;
}

/**
 * An email + password card built from kit parts: Field, Input, PasswordInput, Checkbox, Badge and Button.
 * Social sign-in sits on top, errors appear on blur or submit (the field shakes), the submit shows progress
 * and a success state morphs in.
 */
export function SignInCard({ title = "Welcome back", subtitle = "Sign in to continue to your workspace.", onSubmit, onSocial, className }: SignInCardProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });
  const [state, setState] = useState<"idle" | "loading" | "ok" | "done">("idle");
  const [formError, setFormError] = useState("");

  const check = {
    email: (v: string) => (!v.trim() ? "Enter your email." : !validEmail(v) ? "Enter an email like name@company.com." : ""),
    password: (v: string) => (!v ? "Enter your password." : v.length < 8 ? "Use at least 8 characters." : ""),
  };
  const errors = { email: check.email(email), password: check.password(password) };
  const show = (k: "email" | "password") => (touched[k] ? errors[k] : "");
  // Errors show on blur or submit. A value that becomes valid while typing clears its error and stays quiet
  // until the next blur, so a new error never pops up mid-word.
  const edit = (k: "email" | "password", v: string) => {
    if (k === "email") setEmail(v);
    else setPassword(v);
    if (touched[k] && !check[k](v)) setTouched((t) => ({ ...t, [k]: false }));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state !== "idle") return;
    setTouched({ email: true, password: true });
    setFormError("");
    if (errors.email || errors.password) {
      const first = e.currentTarget.elements.namedItem(errors.email ? "email" : "password");
      if (first instanceof HTMLInputElement) first.focus();
      return;
    }
    setState("loading");
    try {
      await (onSubmit?.({ email, password }) ?? new Promise((r) => setTimeout(r, 1200)));
      // The button draws its tick first, then the card changes.
      setState("ok");
      await new Promise((r) => setTimeout(r, 700));
      setState("done");
    } catch (err) {
      setState("idle");
      setFormError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  };

  const reset = () => {
    setEmail("");
    setPassword("");
    setTouched({ email: false, password: false });
    setState("idle");
  };

  return (
    <div className={cx("kit-signin relative w-full max-w-[400px] overflow-hidden rounded-[14px]", SURFACE, className)}>
      <style href="asta-sign-in" precedence="asta">{CSS}</style>
      {/* One brand moment: a soft brand wash behind the mark. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-44" style={{ background: `linear-gradient(${TINT}, transparent)` }} />

        <form
          noValidate
          onSubmit={submit}
          inert={state === "done"}
          className={cx("relative flex flex-col transition-[opacity,transform] duration-200 motion-reduce:transition-none", state === "done" && "scale-[0.98] opacity-0")}
        >
          <div className="px-6 pt-7 sm:px-7">
            <Mark />
            <h3 className="mt-5 text-[22px] font-medium tracking-[-0.025em] text-ink">{title}</h3>
            <p className="mt-1 text-[14px] leading-snug text-mute">{subtitle}</p>

            <div className="mt-6 grid grid-cols-2 gap-2">
              <Button variant="outline" iconLeft={<GoogleGlyph />} onClick={() => onSocial?.("google")}>
                Google
              </Button>
              <Button variant="outline" iconLeft={<GitHubGlyph />} onClick={() => onSocial?.("github")}>
                GitHub
              </Button>
            </div>

            <div className="my-5 flex items-center gap-3 text-[12px] text-mute" aria-hidden>
              <span className="h-px flex-1 bg-[color-mix(in_srgb,var(--color-ink)_9%,transparent)]" />
              or with email
              <span className="h-px flex-1 bg-[color-mix(in_srgb,var(--color-ink)_9%,transparent)]" />
            </div>

            <div className="flex flex-col gap-3.5">
              <Field label="Email" error={show("email") || undefined}>
                <Input
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="maya@astabyte.com"
                  iconLeft={<MailGlyph />}
                  state={show("email") ? "error" : "default"}
                  value={email}
                  onChange={(e) => edit("email", e.target.value)}
                  onBlur={() => email && setTouched((t) => ({ ...t, email: true }))}
                />
              </Field>
              <Field
                label="Password"
                error={show("password") || undefined}
                aside={
                  <a href="#" onClick={(e) => e.preventDefault()} className="rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
                    Forgot password?
                  </a>
                }
              >
                <PasswordInput
                  placeholder="At least 8 characters"
                  state={show("password") ? "error" : "default"}
                  value={password}
                  onChange={(e) => edit("password", e.target.value)}
                  onBlur={() => password && setTouched((t) => ({ ...t, password: true }))}
                />
              </Field>
            </div>

            <Checkbox name="remember" defaultChecked label="Keep me signed in for 30 days" className="mt-4" />

            {formError && (
              <p role="alert" className="mt-4 rounded-[9px] px-3 py-2.5 text-[13px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]" style={{ background: TINT }}>
                {formError}
              </p>
            )}

            <Button type="submit" variant="accent" loading={state === "loading"} className="mb-6 mt-5 w-full">
              {state === "idle" || state === "loading" ? (
                "Sign in"
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="24" style={{ animation: "kit-signin-draw .45s cubic-bezier(.16,1,.3,1) both" }} />
                  </svg>
                  <span style={{ animation: "kit-signin-up .35s .1s cubic-bezier(.16,1,.3,1) both" }}>Signed in</span>
                </>
              )}
            </Button>
          </div>
          <p className="bg-paper-2 px-6 py-3.5 text-center text-[13px] text-mute shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:px-7">
            New to Astabyte?{" "}
            <a href="#" onClick={(e) => e.preventDefault()} className="rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
              Create an account
            </a>
          </p>
        </form>
      {/* Over the form, so the card keeps its size. */}
      {state === "done" && (
        <div ref={(el) => el?.focus({ preventScroll: true })} tabIndex={-1} className="absolute inset-0 flex flex-col items-center justify-center px-7 text-center outline-none" style={{ animation: "kit-signin-pop .5s cubic-bezier(.16,1,.3,1) both" }} role="status">
          <span className="grid h-14 w-14 place-items-center rounded-[16px] bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_10px_24px_-10px_color-mix(in_srgb,var(--color-brand)_80%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="24" style={{ animation: "kit-signin-draw .5s .15s cubic-bezier(.16,1,.3,1) both" }} />
            </svg>
          </span>
          <h3 className="mt-5 text-[20px] font-medium tracking-[-0.02em] text-ink">You&apos;re in</h3>
          <p className="mt-1.5 max-w-[30ch] break-words text-[14px] leading-snug text-mute">
            Signed in as <span className="text-ink">{email}</span>.
          </p>
          <Badge tone="accent" dot className="mt-4">
            Session kept for 30 days
          </Badge>
          <Button variant="outline" size="sm" className="mt-6" onClick={reset}>
            Sign out
          </Button>
        </div>
      )}
    </div>
  );
}

export default SignInCard;
