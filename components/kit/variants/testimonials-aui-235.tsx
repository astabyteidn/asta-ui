"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui235-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes aui235-fade { from { opacity: 0 } to { opacity: 1 } }
@media (prefers-reduced-motion: reduce) { .aui235 * { animation: none !important; transition: none !important } }
`;

export interface FeaturedStory {
  quote: string;
  name: string;
  /** Role and company, e.g. "Finance lead, Kopi Senja". */
  title: string;
  /** Photo URL. Without one, initials are shown. */
  avatar?: string;
  /** The headline result, e.g. "62%". */
  metric?: string;
  /** What the metric means, e.g. "less time spent on invoices". */
  metricLabel?: string;
  /** The company's name, shown above the metric. */
  company?: string;
}

export interface FeaturedTestimonialProps {
  stories?: FeaturedStory[];
  /** Section title for screen readers and the eyebrow. */
  label?: string;
  defaultIndex?: number;
  onChange?: (index: number) => void;
  className?: string;
}

const STORIES: FeaturedStory[] = [
  {
    quote: "We used to spend the last three days of every month chasing invoices. Now reminders go out on their own and most clients pay before the due date.",
    name: "Rani Putri",
    title: "Finance lead, Kopi Senja",
    company: "Kopi Senja",
    metric: "62%",
    metricLabel: "less time on invoices each month",
  },
  {
    quote: "Our clients approve quotes from their phone in a minute. The deal used to sit in someone's inbox for a week.",
    name: "Dimas Arya",
    title: "Founder, Studio Lintas",
    company: "Studio Lintas",
    metric: "4 days",
    metricLabel: "faster from quote to signed",
  },
  {
    quote: "Moving 1.400 customers over took one afternoon. Nobody on the team had to learn a new screen, it just looked like the old one but quicker.",
    name: "Sari Wulandari",
    title: "Operations, Toko Rimba",
    company: "Toko Rimba",
    metric: "1.400",
    metricLabel: "customers moved in one afternoon",
  },
];

const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

function Face({ s, size }: { s: FeaturedStory; size: "sm" | "lg" }) {
  const box = size === "lg" ? "size-11 text-[14px]" : "size-9 text-[12px]";
  return s.avatar ? (
    <img src={s.avatar} alt="" width={size === "lg" ? 44 : 36} height={size === "lg" ? 44 : 36} loading="lazy" className={cx("shrink-0 rounded-full object-cover", box)} />
  ) : (
    <span aria-hidden className={cx("grid shrink-0 place-items-center rounded-full bg-ink font-medium text-paper", box)}>
      {initials(s.name)}
    </span>
  );
}

/**
 * aui-235 · One customer story at a time. Signature: a large quote beside the result it led to, faces as tabs to pick
 * the next story, ← → between them, and a soft crossfade. Nothing moves until someone asks, so there is no autoplay
 * to pause.
 */
export function FeaturedTestimonial({ stories = STORIES, label = "Customer stories", defaultIndex = 0, onChange, className }: FeaturedTestimonialProps) {
  const id = useId();
  const [i, setI] = useState(Math.min(defaultIndex, stories.length - 1));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (n: number, focus = false) => {
    const next = (n + stories.length) % stories.length;
    setI(next);
    onChange?.(next);
    if (focus) tabs.current[next]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: stories.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key], true);
  };
  const s = stories[i];
  if (!s) return null;

  return (
    <section aria-label={label} className={cx("aui235 w-full max-w-[880px]", className)}>
      <style href="asta-aui235" precedence="asta">
        {CSS}
      </style>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${i}`}
        className="grid overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
      >
        <figure key={`q-${i}`} className="flex min-w-0 flex-col justify-between gap-8 p-6 sm:p-8">
          <div>
            <svg viewBox="0 0 32 24" className="h-5 w-7 text-brand" fill="currentColor" aria-hidden>
              <path d="M0 24V14C0 6 4.4 1.4 12 0l1.4 3.2C9 4.8 7 7.6 7 11h6v13H0Zm18 0V14c0-8 4.4-12.6 12-14l1.4 3.2C27 4.8 25 7.6 25 11h6v13H18Z" opacity=".9" />
            </svg>
            <blockquote className="mt-5 text-pretty text-[19px] leading-[1.5] tracking-[-0.018em] text-ink sm:text-[21px]" style={{ animation: `aui235-in .5s ${EASE} both` }}>
              {s.quote}
            </blockquote>
          </div>
          <figcaption className="flex items-center gap-3" style={{ animation: `aui235-fade .5s ${EASE} 80ms both` }}>
            <Face s={s} size="lg" />
            <span>
              <span className="block text-[14px] font-medium tracking-[-0.01em] text-ink">{s.name}</span>
              <span className="block text-[13px] text-mute">{s.title}</span>
            </span>
          </figcaption>
        </figure>
        {s.metric && (
          <div key={`m-${i}`} className="flex flex-col justify-end p-3 pt-0 md:pl-0 md:pt-3">
            <div className="flex h-full flex-col justify-end gap-2 rounded-[10px] bg-paper-2 p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:p-6">
            {s.company && (
              <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-mute">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
                {s.company}
              </p>
            )}
            <p className="whitespace-nowrap text-[44px] font-medium leading-none tracking-[-0.04em] tabular-nums text-ink sm:text-[52px]" style={{ animation: `aui235-in .55s ${EASE} 60ms both` }}>
              {s.metric}
            </p>
            {s.metricLabel && (
              <p className="max-w-[220px] text-pretty text-[13.5px] leading-snug text-ink-2" style={{ animation: `aui235-fade .5s ${EASE} 120ms both` }}>
                {s.metricLabel}
              </p>
            )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div role="tablist" aria-label={label} onKeyDown={onKey} className="flex min-w-0 gap-1 overflow-x-auto rounded-[12px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {stories.map((t, n) => {
            const on = n === i;
            return (
              <button
                key={t.name}
                ref={(el) => {
                  tabs.current[n] = el;
                }}
                id={`${id}-tab-${n}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${id}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => go(n)}
                className={cx(
                  "flex shrink-0 items-center gap-2.5 rounded-[9px] py-1.5 pl-1.5 pr-3 text-left transition-[background-color,box-shadow,opacity] duration-200 max-sm:pr-1.5",
                  on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] opacity-100" : "opacity-70 hover:bg-paper/60 hover:opacity-100",
                  FOCUS,
                )}
              >
                <Face s={t} size="sm" />
                <span className="max-sm:sr-only">
                  <span className="block text-[13px] font-medium text-ink">{t.name}</span>
                  <span className="block text-[11.5px] text-mute">{t.company ?? t.title}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="mr-1.5 text-[12px] tabular-nums text-mute" aria-hidden>
            {i + 1} / {stories.length}
          </span>
          {[
            { d: "M10 3.5 5.5 8l4.5 4.5", label: "Previous story", step: -1 },
            { d: "m6 3.5 4.5 4.5L6 12.5", label: "Next story", step: 1 },
          ].map((b) => (
            <Button key={b.label} variant="outline" size="sm" iconOnly aria-label={b.label} onClick={() => go(i + b.step)}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={b.d} />
              </svg>
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedTestimonial;
