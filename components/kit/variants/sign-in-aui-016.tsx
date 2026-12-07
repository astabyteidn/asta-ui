"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from "react";
import { Button } from "@/components/kit/button";
import { Checkbox } from "@/components/kit/checkbox";
import { Field } from "@/components/kit/field";
import { Input, PasswordInput } from "@/components/kit/input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
// The house surface: a lit top edge, a hairline ring and a short two-layer drop.
const SURFACE =
  "bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_24px_56px_-24px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]";
const TINT = "color-mix(in_srgb,var(--color-brand)_13%,var(--color-paper))";

const CSS = `
@keyframes aui016-rise { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
@keyframes aui016-art { from { opacity: 0; transform: scale(1.06) } to { opacity: 1; transform: none } }
@keyframes aui016-plate { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes aui016-draw { from { stroke-dashoffset: 24 } to { stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: reduce) { .aui016 * { animation: none !important; transition: none !important } }
`;

const rise = (i: number): CSSProperties => ({ animation: `aui016-rise .6s ${EASE} ${140 + i * 55}ms both` });
const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** The product mark on a brand tile. Swap it for your own logo. */
const Mark = () => (
  <span
    aria-hidden
    className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.28),inset_0_0_0_1px_rgb(0_0_0/0.12),0_1px_2px_color-mix(in_srgb,var(--color-brand)_40%,transparent),0_8px_20px_-8px_color-mix(in_srgb,var(--color-brand)_70%,transparent)]"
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
const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {back ? (
      <>
        <path d="M20 12H5" />
        <path d="m11 6-6 6 6 6" />
      </>
    ) : (
      <>
        <path d="M4 12h15" />
        <path d="m13 6 6 6-6 6" />
      </>
    )}
  </svg>
);

export interface SplitSignInProps {
  brand?: string;
  /** Small line above the headline. */
  eyebrow?: string;
  /** Headline. Use "\n" for the line break. */
  title?: string;
  /** One short line under the brand in the footer. */
  tagline?: string;
  image?: string;
  imageAlt?: string;
  /** Caption plate on the painting. Empty hides it. */
  caption?: string;
  backHref?: string;
  onBack?: () => void;
  signUpHref?: string;
  /** Resolve to finish, reject (with a message) to show an error. */
  onSubmit?: (data: { email: string; password: string }) => Promise<void>;
  className?: string;
}

/**
 * aui-016 · Sign-in beside a painting, built from kit parts. The painting settles in from a slow zoom and
 * drifts with the pointer; the form beside it has a brand wash, kit fields and a brand action. On a phone
 * the painting becomes a short banner above the form.
 */
export function SplitSignIn({
  brand = "Astabyte",
  eyebrow = "Sign in to",
  title = "Where good\nwork begins",
  tagline = "Shared notes for teams that think slowly.",
  image = "/lab/art/grande-jatte.webp",
  imageAlt = "A pointillist painting of people resting in a sunny park by the river",
  caption = "Georges Seurat · A Sunday on La Grande Jatte, 1884",
  backHref = "#",
  onBack,
  signUpHref = "#",
  onSubmit,
  className,
}: SplitSignInProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [formError, setFormError] = useState("");
  const alive = useRef(true);
  const art = useRef<HTMLImageElement>(null);
  const box = useRef<DOMRect | null>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Measure once on enter, so the move handler never reads layout.
  const enter = (e: PointerEvent<HTMLDivElement>) => {
    box.current = e.currentTarget.getBoundingClientRect();
  };
  const drift = (e: PointerEvent<HTMLDivElement> | null) => {
    const img = art.current;
    if (!img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = box.current;
    if (!e || !r) {
      img.style.transform = "scale(1.06)";
      return;
    }
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    img.style.transform = `scale(1.06) translate(${(-x * 14).toFixed(1)}px, ${(-y * 10).toFixed(1)}px)`;
  };

  const check = {
    email: (v: string) => (!v.trim() ? "Enter your email." : !validEmail(v) ? "Enter an email like name@company.com." : ""),
    password: (v: string) => (!v ? "Enter your password." : v.length < 8 ? "Use at least 8 characters." : ""),
  };
  const errors = { email: check.email(email), password: check.password(password) };
  const show = (k: "email" | "password") => (touched[k] ? errors[k] : "");
  // A fix clears the error while typing; a new one waits for blur or submit.
  const edit = (k: "email" | "password", v: string) => {
    if (k === "email") setEmail(v);
    else setPassword(v);
    if (touched[k] && !check[k](v)) setTouched((t) => ({ ...t, [k]: false }));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "loading") return;
    setTouched({ email: true, password: true });
    setFormError("");
    if (errors.email || errors.password) {
      const first = e.currentTarget.elements.namedItem(errors.email ? "email" : "password");
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setState("loading");
    try {
      await (onSubmit ? onSubmit({ email: email.trim(), password }) : wait(1200));
      if (alive.current) setState("done");
    } catch (err) {
      if (!alive.current) return;
      setState("idle");
      setFormError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  };

  const reset = () => {
    setPassword("");
    setTouched({ email: false, password: false });
    setState("idle");
  };

  const [line1, line2] = title.split("\n");
  const name = email.trim().split("@")[0].split(/[._-]/)[0];
  const first = name ? name[0].toUpperCase() + name.slice(1) : "";
  const pwError = show("password") || formError;

  return (
    <div className={cx("aui016 @container w-full max-w-[900px]", className)}>
      <style href="asta-sign-in-aui-016" precedence="asta">{CSS}</style>
      <div className={cx("grid overflow-hidden rounded-[16px] @min-[660px]:grid-cols-[1fr_1.05fr]", SURFACE)}>
        <div onPointerEnter={enter} onPointerMove={drift} onPointerLeave={() => drift(null)} className="relative h-[180px] overflow-hidden bg-paper-2 @min-[660px]:h-auto @min-[660px]:min-h-[560px]">
          <div className="absolute inset-0" style={{ animation: `aui016-art 1.4s ${EASE} both` }}>
            <img ref={art} src={image} alt={imageAlt} width={900} height={1100}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] will-change-transform"
              style={{ transform: "scale(1.06)", transitionTimingFunction: EASE }}
            />
          </div>
          {caption && (
            <span
              className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] truncate rounded-[8px] bg-paper px-2.5 py-1.5 text-[12px] text-ink-2 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_4px_12px_-4px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]"
              style={{ animation: `aui016-plate .7s ${EASE} 900ms both` }}
            >
              {caption}
            </span>
          )}
        </div>

        <div className="relative flex flex-col">
          {/* One brand moment: a soft brand wash at the top of the form. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48" style={{ background: `linear-gradient(${TINT}, transparent)` }} />

          <div className="relative flex flex-1 flex-col px-6 pb-6 pt-5 @min-[660px]:px-10 @min-[660px]:pt-7">
            <div style={rise(0)}>
              {onBack || backHref === "#" ? (
                <Button variant="ghost" size="sm" iconLeft={<Arrow back />} className="-ml-3" onClick={() => onBack?.()}>
                  Back
                </Button>
              ) : (
                <Button href={backHref} variant="ghost" size="sm" iconLeft={<Arrow back />} className="-ml-3">
                  Back
                </Button>
              )}
            </div>

            {state === "done" ? (
              <div className="flex flex-1 flex-col justify-center py-10" role="status">
                <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_10px_24px_-10px_color-mix(in_srgb,var(--color-brand)_80%,transparent)]" style={rise(0)}>
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="24" style={{ animation: `aui016-draw .5s .2s ${EASE} both` }} />
                  </svg>
                </span>
                <h3 className="mt-6 text-[clamp(1.9rem,5.4cqw,2.5rem)] font-medium leading-[1.05] tracking-[-0.035em] text-ink" style={rise(1)}>
                  Welcome back{first ? `, ${first}` : ""}.
                </h3>
                <p className="mt-2 text-[14.5px] text-mute" style={rise(2)}>
                  Your notes are where you left them.
                </p>
                <div style={rise(3)}>
                  <Button variant="outline" size="sm" className="mt-6" onClick={reset}>
                    Sign out
                  </Button>
                </div>
              </div>
            ) : (
              <form noValidate onSubmit={submit} className="flex flex-1 flex-col justify-center py-7 @min-[660px]:py-8">
                <div className="flex items-center gap-3" style={rise(1)}>
                  <Mark />
                  <p className="text-[14px] text-mute">
                    {eyebrow} <span className="font-medium text-ink">{brand}</span>
                  </p>
                </div>
                <h3 className="mt-5 text-[clamp(1.9rem,5.4cqw,2.5rem)] font-medium leading-[1.05] tracking-[-0.035em] text-ink" style={rise(2)}>
                  {line1}
                  {line2 && (
                    <>
                      <br />
                      {line2}
                    </>
                  )}
                </h3>

                <div className="mt-7 flex flex-col gap-3.5" style={rise(3)}>
                  <Field label="Email" error={show("email") || undefined}>
                    <Input
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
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
                    error={pwError || undefined}
                    aside={
                      <a href="#" onClick={(e) => e.preventDefault()} className="rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
                        Forgot password?
                      </a>
                    }
                  >
                    <PasswordInput
                      placeholder="At least 8 characters"
                      state={pwError ? "error" : "default"}
                      value={password}
                      onChange={(e) => edit("password", e.target.value)}
                      onBlur={() => password && setTouched((t) => ({ ...t, password: true }))}
                    />
                  </Field>
                </div>

                <Checkbox name="remember" defaultChecked label="Keep me signed in" className="mt-4" />

                <div style={rise(4)}>
                  <Button type="submit" variant="accent" loading={state === "loading"} nudge iconRight={<Arrow />} className="mt-5 w-full">
                    Sign in
                  </Button>
                </div>
              </form>
            )}
          </div>

          <div className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-paper-2 px-6 py-3.5 text-[13px] text-mute shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)] @min-[660px]:px-10" style={rise(5)}>
            {tagline && <span className="min-w-0">{tagline}</span>}
            <span>
              New here?{" "}
              <a
                href={signUpHref}
                onClick={(e) => signUpHref === "#" && e.preventDefault()}
                className="rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                Create an account
              </a>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SplitSignIn;
