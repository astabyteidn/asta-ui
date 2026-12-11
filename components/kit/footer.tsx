"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/kit/button";
import { Input } from "@/components/kit/input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "ease-[cubic-bezier(.16,1,.3,1)]";

export interface FooterColumn {
  heading: string;
  links: { label: string; href: string }[];
}

export interface FooterProps {
  brand: ReactNode;
  /** Big word along the bottom edge. */
  wordmark: string;
  columns: FooterColumn[];
  tagline?: string;
  /** Called with the email; resolve to confirm, reject to show an error. */
  onSubscribe?: (email: string) => Promise<void>;
  legal?: ReactNode;
  className?: string;
}

/** Email field that turns into a confirmation in place. */
export function Newsletter({ onSubscribe }: { onSubscribe?: (email: string) => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMsg(email.trim() ? "Enter an email like name@company.com." : "Enter your email to subscribe.");
      setState("error");
      form.current?.querySelector("input")?.focus();
      return;
    }
    setState("busy");
    try {
      await (onSubscribe?.(email.trim()) ?? new Promise((r) => setTimeout(r, 900)));
      setState("done");
    } catch {
      setMsg("Couldn't subscribe right now. Try again in a moment.");
      setState("error");
    }
  };
  return (
    <div className="relative">
      <form
        ref={form}
        onSubmit={submit}
        noValidate
        aria-hidden={state === "done" || undefined}
        className={cx(
          "flex gap-2 transition-[opacity,transform] duration-300",
          EASE,
          state === "done" && "pointer-events-none -translate-y-2 opacity-0",
        )}
      >
        <label htmlFor="kit-footer-email" className="sr-only">
          Email address
        </label>
        <Input
          className="min-w-0 flex-1"
          id="kit-footer-email"
          state={state === "error" ? "error" : "default"}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="you@company.com"
          aria-describedby="kit-footer-msg"
          tabIndex={state === "done" ? -1 : undefined}
        />
        <Button type="submit" variant="accent" loading={state === "busy"} className="shrink-0" tabIndex={state === "done" ? -1 : undefined}>
          Subscribe
        </Button>
      </form>
      <p
        className={cx(
          "absolute inset-0 flex items-center gap-2 pl-1 text-[14px] text-ink transition-[opacity,transform] duration-500",
          EASE,
          state === "done" ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0",
        )}
        aria-hidden={state !== "done"}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-on-brand">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeDasharray="20" style={{ strokeDashoffset: state === "done" ? 0 : 20, transition: "stroke-dashoffset .5s .2s" }} />
          </svg>
        </span>
        You&apos;re in. First letter lands next week.
      </p>
      <p id="kit-footer-msg" role="status" className="mt-2 min-h-4 text-[12.5px] text-ink">
        {state === "error" ? msg : ""}
      </p>
    </div>
  );
}

/** First index whose value is >= v in a sorted array (binary search). */
function lowerBound(a: number[], v: number) {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

type Letters = { els: HTMLSpanElement[]; c: number[]; w: number[]; reach: number; left: number; still: boolean };

/**
 * Letters near the pointer lift a little and fill with brand; the rest stay a faint ink. A sweep runs once when
 * the word first scrolls into view. Letter centres are measured once on enter (and again after a resize), so a
 * pointer move is a binary search plus a few writes in one frame.
 */
function Wordmark({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const cache = useRef<Letters | null>(null);
  const live = useRef<[number, number]>([0, 0]);
  const px = useRef<number | null>(null);
  const raf = useRef(0);
  const over = useRef(false);

  const measure = () => {
    const el = box.current;
    if (!el) return null;
    const left = el.getBoundingClientRect().left;
    const els = [...el.querySelectorAll<HTMLSpanElement>("span[data-l]")];
    const c: number[] = [];
    const w: number[] = [];
    let reach = 0;
    for (const s of els) {
      const r = s.getBoundingClientRect();
      c.push(r.left - left + r.width / 2);
      w.push(r.width);
      reach = Math.max(reach, r.width * 2.5);
    }
    return (cache.current = { els, c, w, reach, left, still: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
  };

  const flush = () => {
    raf.current = 0;
    const d = cache.current;
    if (!d) return;
    const x = px.current === null ? null : px.current - d.left;
    const [a0, b0] = live.current;
    let a = 0;
    let b = 0;
    if (x !== null && !d.still) {
      a = lowerBound(d.c, x - d.reach);
      b = lowerBound(d.c, x + d.reach);
    }
    for (let i = a0; i < b0; i++) {
      if (i >= a && i < b) continue;
      d.els[i].style.transform = "";
      d.els[i].style.removeProperty("--k");
    }
    for (let i = a; i < b; i++) {
      const k = Math.max(0, 1 - Math.abs(x! - d.c[i]) / (d.w[i] * 2.5));
      d.els[i].style.transform = `translateY(${-k * 7}%)`;
      d.els[i].style.setProperty("--k", k.toFixed(3));
    }
    live.current = [a, b];
  };

  const move = (x: number | null) => {
    if (!cache.current) measure();
    px.current = x;
    if (!raf.current) raf.current = requestAnimationFrame(flush);
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    cache.current = null;
    live.current = [0, 0];
    const ro = new ResizeObserver(() => {
      cache.current = null;
    });
    ro.observe(el);
    // One sweep from left to right, the first time the word is on screen. The pointer takes over at any point.
    let sweep = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const d = measure();
        if (!d || d.still) return;
        const { left, width } = e.boundingClientRect;
        let t0 = 0;
        const step = (t: number) => {
          t0 ||= t;
          const k = Math.min(1, (t - t0) / 1500);
          if (over.current) return;
          move(k < 1 ? left - 0.2 * width + k * 1.4 * width : null);
          if (k < 1) sweep = requestAnimationFrame(step);
        };
        sweep = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(sweep);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- move and measure only touch refs
  }, [text]);

  return (
    <div
      ref={box}
      aria-hidden
      onPointerEnter={(e) => {
        over.current = true;
        measure();
        move(e.clientX);
      }}
      onPointerMove={(e) => move(e.clientX)}
      onPointerLeave={() => {
        over.current = false;
        move(null);
      }}
      className="-mb-[0.3em] mt-4 flex select-none justify-center pt-[0.1em] text-[clamp(3rem,21cqw,13rem)] font-semibold leading-none tracking-[-0.06em] [mask-image:linear-gradient(#000_45%,transparent_78%)]"
    >
      {text.split("").map((c, i) => (
        <span
          key={i}
          data-l
          data-c={c}
          className={cx(
            "relative inline-block whitespace-pre text-[color-mix(in_srgb,var(--color-ink)_11%,var(--color-paper-2))] transition-transform duration-500",
            "after:absolute after:inset-0 after:text-brand after:opacity-[var(--k,0)] after:transition-opacity after:duration-500 after:content-[attr(data-c)]",
            EASE,
          )}
        >
          {c}
        </span>
      ))}
    </div>
  );
}

/**
 * Footer in a soft well: brand and newsletter, link columns, a legal line, and a big wordmark that sinks into the
 * bottom edge and lights up under the pointer. Columns go 2-up below 620px of container width (wrap it in `@container`).
 */
export function Footer({ brand, wordmark, columns, tagline, onSubscribe, legal, className }: FooterProps) {
  return (
    <footer className={cx("@container overflow-hidden rounded-2xl bg-paper-2 px-6 pt-8 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] sm:px-8", className)}>
      <div className="grid gap-8 @min-[620px]:grid-cols-[1.25fr_2fr] @min-[620px]:gap-12">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em]">{brand}</div>
          {tagline && <p className="max-w-[30ch] text-[14px] leading-relaxed text-mute">{tagline}</p>}
          <Newsletter onSubscribe={onSubscribe} />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-6 @min-[420px]:grid-cols-3">
          {columns.map((c) => (
            <div key={c.heading}>
              <p className="text-[13px] font-medium text-ink">{c.heading}</p>
              <ul className="mt-3 flex flex-col gap-2">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="group/fl inline-flex items-center gap-1 rounded text-[14px] text-mute outline-none transition-colors hover:text-ink [@media(pointer:coarse)]:min-h-9 focus-visible:ring-2 focus-visible:ring-brand/60"
                    >
                      {l.label}
                      <span aria-hidden className={cx("-translate-x-1 text-[11px] opacity-0 transition-[translate,opacity] duration-300 group-hover/fl:translate-x-0 group-hover/fl:opacity-60", EASE)}>
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      {legal && <div className="mt-8 flex flex-wrap justify-between gap-2 border-t border-ink/8 pt-4 text-[12.5px] text-mute">{legal}</div>}
      <Wordmark text={wordmark} />
    </footer>
  );
}

export default Footer;
