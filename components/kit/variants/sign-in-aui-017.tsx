"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { Field } from "@/components/kit/field";
import { Input } from "@/components/kit/input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
// The house surface: a lit top edge, a hairline ring and a short two-layer drop.
const SURFACE =
  "bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_16px_40px_-18px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]";
const TINT = "color-mix(in_srgb,var(--color-brand)_13%,var(--color-paper))";
// The lit provider row: a brand ring and a soft brand halo.
const LIT = "!shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]";

const CSS = `
@keyframes aui017-rise { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes aui017-pop { from { opacity: 0; transform: scale(.94) translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui017-draw { from { stroke-dashoffset: 24 } to { stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: reduce) { .aui017 * { animation: none !important; transition: none !important } }
`;

const rise = (i: number): CSSProperties => ({ animation: `aui017-rise .55s ${EASE} ${80 + i * 50}ms both` });
const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export type SocialSignInProvider = "google" | "github" | "apple";

const GLYPHS: Record<SocialSignInProvider, { label: string; icon: ReactNode }> = {
  google: {
    label: "Google",
    icon: (
      <svg viewBox="0 0 16 16" aria-hidden>
        <path fill="currentColor" d="M8 6.6v2.9h4.1A4.3 4.3 0 0 1 8 12.4a4.4 4.4 0 0 1 0-8.8c1.1 0 2.1.4 2.9 1.1l2-2A7.3 7.3 0 0 0 8 .7a7.3 7.3 0 1 0 0 14.6c4.2 0 7-3 7-7.1 0-.5 0-1-.1-1.5H8Z" />
      </svg>
    ),
  },
  github: {
    label: "GitHub",
    icon: (
      <svg viewBox="0 0 16 16" aria-hidden>
        <path
          fill="currentColor"
          d="M8 .5a7.5 7.5 0 0 0-2.4 14.6c.4.1.5-.2.5-.4v-1.4c-2.1.5-2.5-.9-2.5-.9-.4-.9-.9-1.1-.9-1.1-.7-.5 0-.5 0-.5.8.1 1.2.8 1.2.8.7 1.2 1.8.8 2.2.6.1-.5.3-.8.5-1-1.7-.2-3.4-.8-3.4-3.7 0-.8.3-1.5.8-2-.1-.2-.3-1 .1-2 0 0 .6-.2 2.1.8a7 7 0 0 1 3.8 0c1.4-1 2.1-.8 2.1-.8.4 1 .2 1.8.1 2 .5.5.8 1.2.8 2 0 2.9-1.8 3.5-3.4 3.7.3.2.5.7.5 1.4v2.1c0 .2.1.5.5.4A7.5 7.5 0 0 0 8 .5Z"
        />
      </svg>
    ),
  },
  apple: {
    label: "Apple",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M12.15 6.9c-.95 0-2.42-1.08-3.96-1.04-2.04.03-3.91 1.18-4.96 3.01-2.12 3.68-.55 9.1 1.52 12.09 1.01 1.45 2.2 3.09 3.79 3.04 1.52-.07 2.09-.99 3.93-.99 1.83 0 2.35.99 3.96.95 1.64-.03 2.68-1.48 3.68-2.95 1.15-1.69 1.63-3.32 1.66-3.41-.04-.02-3.18-1.22-3.22-4.86-.03-3.04 2.48-4.49 2.6-4.56-1.43-2.09-3.62-2.32-4.39-2.38-2-.15-3.68 1.09-4.61 1.09Zm3.38-3.07c.84-1.01 1.4-2.43 1.25-3.83-1.21.05-2.67.8-3.54 1.82-.78.9-1.45 2.34-1.27 3.71 1.34.1 2.72-.69 3.56-1.7Z"
        />
      </svg>
    ),
  },
};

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
const MailGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7.5 8.5 5.75 8.5-5.75" />
  </svg>
);

export interface SocialSignInProps {
  title?: string;
  subtitle?: string;
  providers?: SocialSignInProvider[];
  /** Marks one provider with a "Last used" tag. */
  lastUsed?: SocialSignInProvider;
  /** Resolve when the provider flow finishes, reject (with a message) to show an error. */
  onProvider?: (provider: SocialSignInProvider) => Promise<void>;
  /** Called with the email. Resolve when the link is sent. */
  onEmail?: (email: string) => Promise<void>;
  /** Walk the brand ring across the providers once after mount, to show it off. */
  hint?: boolean;
  className?: string;
}

/**
 * aui-017 · Social-first sign-in, built from kit parts. Providers come first as full-width buttons, the one
 * you hover or tab to gets a brand ring, the last used one carries a badge, and "Continue with email" opens
 * a kit field that sends a link.
 */
export function SocialSignIn({
  title = "Sign in to Astabyte",
  subtitle = "Pick up where your team left off.",
  providers = ["google", "github", "apple"],
  lastUsed = "github",
  onProvider,
  onEmail,
  hint = false,
  className,
}: SocialSignInProps) {
  const [busy, setBusy] = useState<SocialSignInProvider | "email" | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [done, setDone] = useState<{ title: string; detail: ReactNode } | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const alive = useRef(true);
  const form = useRef<HTMLFormElement>(null);
  const opener = useRef<HTMLDivElement>(null);

  const error = !email.trim() ? "Enter your email." : !validEmail(email) ? "Enter an email like name@company.com." : "";
  const shown = (touched && error) || (emailOpen ? formError : "");
  const count = providers.length;
  const busyIndex = providers.findIndex((p) => p === busy);
  const lit = busyIndex >= 0 ? busyIndex : hover;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (!hint || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const steps = [...Array.from({ length: count }, (_, i) => i), null];
    const timers = steps.map((v, k) => setTimeout(() => setHover(v), 900 + k * 420));
    return () => timers.forEach(clearTimeout);
  }, [hint, count]);

  const focusEmail = () => {
    const el = form.current?.elements.namedItem("email");
    if (el instanceof HTMLInputElement) el.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (emailOpen) focusEmail();
  }, [emailOpen]);

  const provider = async (p: SocialSignInProvider) => {
    if (busy) return;
    setBusy(p);
    setFormError("");
    try {
      await (onProvider ? onProvider(p) : wait(1400));
      if (alive.current) setDone({ title: "You're in", detail: <>Signed in with {GLYPHS[p].label}.</> });
    } catch (err) {
      if (alive.current) setFormError(err instanceof Error ? err.message : `${GLYPHS[p].label} sign-in didn't finish. Try again.`);
    } finally {
      if (alive.current) setBusy(null);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setTouched(true);
    setFormError("");
    if (error) {
      focusEmail();
      return;
    }
    setBusy("email");
    try {
      await (onEmail ? onEmail(email.trim()) : wait(1100));
      if (alive.current)
        setDone({
          title: "Check your inbox",
          detail: (
            <>
              We sent a link to <span className="break-all text-ink">{email.trim()}</span>.
            </>
          ),
        });
    } catch (err) {
      if (!alive.current) return;
      setFormError(err instanceof Error ? err.message : "We couldn't send the link. Try again.");
      focusEmail();
    } finally {
      if (alive.current) setBusy(null);
    }
  };

  const reset = () => {
    setDone(null);
    setEmailOpen(false);
    setEmail("");
    setTouched(false);
  };

  return (
    <div className={cx("aui017 @container relative w-full max-w-[400px] overflow-hidden rounded-[14px]", SURFACE, className)}>
      <style href="asta-sign-in-aui-017" precedence="asta">{CSS}</style>
      {/* One brand moment: a soft brand wash behind the mark. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-44" style={{ background: `linear-gradient(${TINT}, transparent)` }} />

      {done ? (
        <div className="relative flex min-h-[400px] flex-col items-center justify-center p-7 text-center" role="status" style={{ animation: `aui017-pop .5s ${EASE} both` }}>
          <Mark>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="24" style={{ animation: `aui017-draw .5s .15s ${EASE} both` }} />
            </svg>
          </Mark>
          <h3 className="mt-5 text-[20px] font-medium tracking-[-0.02em] text-ink">{done.title}</h3>
          <p className="mt-1.5 max-w-[30ch] text-[14px] leading-snug text-mute">{done.detail}</p>
          <Button variant="outline" size="sm" className="mt-6" onClick={reset}>
            Start over
          </Button>
        </div>
      ) : (
        <div className="relative flex flex-col">
          <div className="px-6 pb-6 pt-7 sm:px-7">
            <div style={rise(0)}>
              <Mark />
            </div>
            <h3 className="mt-5 text-[22px] font-medium tracking-[-0.025em] text-ink" style={rise(1)}>
              {title}
            </h3>
            <p className="mt-1 text-[14px] leading-snug text-mute" style={rise(2)}>
              {subtitle}
            </p>

            <ul className="mt-6 flex flex-col gap-2" style={rise(3)} onPointerLeave={() => setHover(null)}>
              {providers.map((p, i) => {
                const isBusy = busy === p;
                return (
                  <li key={p}>
                    <Button
                      variant="outline"
                      onClick={() => provider(p)}
                      onPointerEnter={() => setHover(i)}
                      onFocus={() => setHover(i)}
                      onBlur={() => setHover(null)}
                      disabled={!!busy && !isBusy}
                      loading={isBusy}
                      iconLeft={GLYPHS[p].icon}
                      className={cx("h-11 w-full justify-start px-3.5 [&>span:first-child]:w-full [&>span:first-child]:gap-3", lit === i && LIT)}
                    >
                      <span className="min-w-0 flex-1 truncate text-left">Continue with {GLYPHS[p].label}</span>
                      {p === lastUsed && (
                        <Badge tone="accent" size="sm" className="ml-auto">
                          Last used
                        </Badge>
                      )}
                    </Button>
                  </li>
                );
              })}
            </ul>

            {formError && !emailOpen && (
              <p role="alert" className="mt-3 rounded-[9px] px-3 py-2.5 text-[13px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]" style={{ background: TINT }}>
                {formError}
              </p>
            )}

            <div className="my-5 flex items-center gap-3 text-[12px] text-mute" style={rise(4)} aria-hidden>
              <span className="h-px flex-1 bg-[color-mix(in_srgb,var(--color-ink)_9%,transparent)]" />
              or
              <span className="h-px flex-1 bg-[color-mix(in_srgb,var(--color-ink)_9%,transparent)]" />
            </div>

            {!emailOpen ? (
              <div ref={opener} style={rise(5)}>
                <Button variant="ghost" onClick={() => setEmailOpen(true)} aria-expanded={false} disabled={!!busy} iconLeft={<MailGlyph />} className="w-full">
                  Continue with email
                </Button>
              </div>
            ) : (
              <form ref={form} noValidate onSubmit={submit} className="flex flex-col" style={{ animation: `aui017-rise .45s ${EASE} both` }}>
                <Field label="Work email" error={shown || undefined}>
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
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && !email) {
                        setEmailOpen(false);
                        setTimeout(() => opener.current?.querySelector("button")?.focus(), 0);
                      }
                    }}
                  />
                </Field>
                <Button type="submit" variant="accent" loading={busy === "email"} disabled={!!busy && busy !== "email"} className="mt-3 w-full">
                  Send sign-in link
                </Button>
              </form>
            )}
          </div>

          <p className="bg-paper-2 px-6 py-3.5 text-center text-[12.5px] leading-snug text-mute shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:px-7" style={rise(6)}>
            By continuing you agree to the{" "}
            <a href="#" onClick={(e) => e.preventDefault()} className="rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
              Terms
            </a>{" "}
            and{" "}
            <a href="#" onClick={(e) => e.preventDefault()} className="rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
}

export default SocialSignIn;
