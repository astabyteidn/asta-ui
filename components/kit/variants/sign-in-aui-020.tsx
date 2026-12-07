"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Avatar } from "@/components/kit/avatar";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { Checkbox } from "@/components/kit/checkbox";
import { Field } from "@/components/kit/field";
import { Input } from "@/components/kit/input";
import { DEFAULT_PASSWORD_RULES, PasswordField, passwordStrength } from "@/components/kit/password-input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui020-pop { from { opacity: 0; transform: scale(.92) } to { opacity: 1; transform: none } }
@keyframes aui020-draw { from { stroke-dashoffset: 24 } to { stroke-dashoffset: 0 } }
@keyframes aui020-in { from { opacity: 0; transform: translateY(-3px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui020 * { animation: none !important } }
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

/** An error line that matches Field's, for the parts that aren't wrapped in a Field. */
const ErrorLine = ({ id, children }: { id: string; children: string }) => (
  <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12.5px] leading-snug text-ink" style={{ animation: `aui020-in .3s ${EASE} both` }}>
    <svg viewBox="0 0 24 24" className="mt-px h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5" />
      <path d="M12 16.25h.01" />
    </svg>
    {children}
  </p>
);

export interface SignUpCardProps {
  brand?: string;
  title?: string;
  subtitle?: string;
  /** How many of the four password rules must pass. */
  minStrength?: 1 | 2 | 3 | 4;
  termsHref?: string;
  /** Prefilled values, handy for demos. */
  defaults?: { name?: string; email?: string; password?: string };
  /** Resolve when the account exists, reject (with a message) to show an error. */
  onSubmit?: (data: { name: string; email: string; password: string }) => Promise<void>;
  className?: string;
}

/**
 * aui-020 · Sign-up card built from kit parts. An Avatar builds your initials as you type your name, the
 * PasswordField meter fills and ticks off each rule, and Checkbox holds the terms. Errors show on blur or submit.
 */
export function SignUpCard({
  brand = "Astabyte",
  title = "Create your account",
  subtitle = "14 days free. No card needed.",
  minStrength = 3,
  termsHref = "#",
  defaults,
  onSubmit,
  className,
}: SignUpCardProps) {
  const id = useId();
  const [name, setName] = useState(defaults?.name ?? "");
  const [email, setEmail] = useState(defaults?.email ?? "");
  const [password, setPassword] = useState(defaults?.password ?? "");
  const [terms, setTerms] = useState(false);
  const [touched, setTouched] = useState({ name: false, email: false, password: false, terms: false });
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [formError, setFormError] = useState("");
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const strength = passwordStrength(password, DEFAULT_PASSWORD_RULES);
  const errors = {
    name: !name.trim() ? "Enter your name." : "",
    email: !email.trim() ? "Enter your email." : !validEmail(email) ? "Enter an email like name@company.com." : "",
    password: !password ? "Choose a password." : password.length < 8 ? "Use at least 8 characters." : strength.score < minStrength ? "Add a number, a symbol or an uppercase letter." : "",
    terms: terms ? "" : "Accept the terms to continue.",
  };
  type Key = keyof typeof errors;
  const show = (k: Key) => (touched[k] ? errors[k] : "");
  // A fix clears the error while typing; a new one waits for blur or submit.
  const untouchIf = (k: Key, fixed: boolean) => touched[k] && fixed && setTouched((t) => ({ ...t, [k]: false }));
  const blur = (k: Key, has: boolean) => has && setTouched((t) => ({ ...t, [k]: true }));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "loading") return;
    setTouched({ name: true, email: true, password: true, terms: true });
    setFormError("");
    const key = (["name", "email", "password", "terms"] as const).find((k) => errors[k]);
    if (key) {
      const first = key === "terms" ? document.getElementById(`${id}-terms`) : e.currentTarget.elements.namedItem(key);
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setState("loading");
    try {
      await (onSubmit ? onSubmit({ name: name.trim(), email: email.trim(), password }) : wait(1300));
      if (alive.current) setState("done");
    } catch (err) {
      if (!alive.current) return;
      setState("idle");
      setFormError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  };

  const reset = () => {
    setName("");
    setEmail("");
    setPassword("");
    setTerms(false);
    setTouched({ name: false, email: false, password: false, terms: false });
    setState("idle");
  };

  const link = "rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <div className={cx("aui020 relative w-full max-w-[420px] overflow-hidden rounded-[14px]", SURFACE, className)}>
      <style href="asta-sign-in-aui-020" precedence="asta">{CSS}</style>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-44" style={{ background: `linear-gradient(${TINT}, transparent)` }} />

      {state === "done" ? (
        <div className="relative flex min-h-[520px] flex-col items-center justify-center px-7 text-center" role="status" style={{ animation: `aui020-pop .5s ${EASE} both` }}>
          <Avatar name={name.trim()} size="xl" />
          <h3 className="mt-5 text-[20px] font-medium tracking-[-0.02em] text-ink">Welcome to {brand}, {name.trim().split(" ")[0]}</h3>
          <p className="mt-1.5 max-w-[30ch] text-[14px] leading-snug text-mute">
            Confirm your email to finish. We sent a link to <span className="break-all text-ink">{email.trim()}</span>.
          </p>
          <Badge tone="accent" dot className="mt-4">
            Trial ends in 14 days
          </Badge>
          <Button variant="outline" size="sm" className="mt-6" onClick={reset}>
            Start over
          </Button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="relative flex flex-col">
          <div className="px-6 pt-7 sm:px-7">
            <div className="flex items-start justify-between gap-3">
              <Mark />
              <Badge tone="accent" size="sm">
                14-day trial
              </Badge>
            </div>
            <h3 className="mt-5 text-[22px] font-medium tracking-[-0.025em] text-ink">{title}</h3>
            <p className="mt-1 text-[14px] leading-snug text-mute">{subtitle}</p>

            <div className="mt-6 flex flex-col gap-3.5">
              <Field label="Full name" error={show("name") || undefined}>
                <Input
                  name="name"
                  autoComplete="name"
                  placeholder="Maya Lindqvist"
                  // The avatar builds your initials as you type.
                  iconLeft={<Avatar name={name.trim() || "?"} size="xs" className="!h-6 !w-6 -ml-1" />}
                  state={show("name") ? "error" : "default"}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    untouchIf("name", !!e.target.value.trim());
                  }}
                  onBlur={() => blur("name", !!name)}
                />
              </Field>
              <Field label="Work email" error={show("email") || undefined}>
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
                  onChange={(e) => {
                    setEmail(e.target.value);
                    untouchIf("email", validEmail(e.target.value));
                  }}
                  onBlur={() => blur("email", !!email)}
                />
              </Field>
              <div>
                <PasswordField
                  value={password}
                  placeholder="At least 8 characters"
                  aria-invalid={!!show("password") || undefined}
                  onChange={(v, s) => {
                    setPassword(v);
                    untouchIf("password", v.length >= 8 && s.score >= minStrength);
                  }}
                  onBlur={() => blur("password", !!password)}
                />
                {show("password") && <ErrorLine id={`${id}-pw-e`}>{show("password")}</ErrorLine>}
              </div>
            </div>

            <div className="mt-4">
              <Checkbox
                id={`${id}-terms`}
                name="terms"
                checked={terms}
                onCheckedChange={(v) => {
                  setTerms(v);
                  untouchIf("terms", v);
                }}
                label={
                  <span className="text-[13.5px] text-ink-2">
                    I agree to the{" "}
                    <a href={termsHref} onClick={(e) => termsHref === "#" && e.preventDefault()} className={link}>
                      Terms
                    </a>{" "}
                    and{" "}
                    <a href={termsHref} onClick={(e) => termsHref === "#" && e.preventDefault()} className={link}>
                      Privacy Policy
                    </a>
                    .
                  </span>
                }
              />
              {show("terms") && <ErrorLine id={`${id}-terms-e`}>{show("terms")}</ErrorLine>}
            </div>

            {formError && (
              <p role="alert" className="mt-4 rounded-[9px] px-3 py-2.5 text-[13px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]" style={{ background: TINT }}>
                {formError}
              </p>
            )}

            <Button type="submit" variant="accent" loading={state === "loading"} iconRight={<Arrow />} className="mb-6 mt-5 w-full">
              Create account
            </Button>
          </div>
          <p className="bg-paper-2 px-6 py-3.5 text-center text-[13px] text-mute shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:px-7">
            Already have an account?{" "}
            <a href="#" onClick={(e) => e.preventDefault()} className={link}>
              Sign in
            </a>
          </p>
        </form>
      )}
    </div>
  );
}

export default SignUpCard;
