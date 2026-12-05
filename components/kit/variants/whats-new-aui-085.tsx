"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui085-in { from { opacity: 0; transform: translateY(12px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes aui085-fade { from { opacity: 0 } to { opacity: 1 } }
@media (prefers-reduced-motion: reduce) { .aui085, .aui085 * { animation-duration: .01ms !important; transition: none !important } }`;

export interface SpotlightSlide {
  id: string;
  /** A short tag over the title, e.g. "New" or "Improved". */
  tag?: string;
  title: string;
  body: string;
  /** A picture of the feature: a screenshot or a small mock. A neutral frame is drawn without one. */
  visual?: ReactNode;
  /** A link to try it, shown on this slide. */
  action?: { label: string; onClick: () => void };
}

export interface ReleaseSpotlightProps {
  open: boolean;
  onClose: () => void;
  slides?: SpotlightSlide[];
  /** The release, e.g. "Astabyte 2.4". */
  release?: string;
  /** Called on the last slide's main button. Defaults to `onClose`. */
  onFinish?: () => void;
  /** Position over the nearest positioned parent instead of the viewport. */
  contained?: boolean;
  /** Move focus into the dialog when it opens. Keep it on; turn it off only for a preview that opens itself. */
  autoFocus?: boolean;
  className?: string;
}

const SAMPLE: SpotlightSlide[] = [
  { id: "a", tag: "New", title: "Shared views", body: "Save a filtered table as a view and share it with your team. Everyone sees the same rows." },
  { id: "b", tag: "Improved", title: "Faster search", body: "Results show as you type, across projects, files and comments." },
  { id: "c", tag: "New", title: "Weekly digest", body: "A Monday email with what changed in the projects you follow." },
];

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 16 16" className={cx("h-3.5 w-3.5", flip && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" />
  </svg>
);

/** The frame shown when a slide has no visual. */
const Placeholder = ({ n }: { n: number }) => (
  <div className="flex h-full w-full items-center justify-center">
    <div className="w-[62%] rounded-[10px] bg-paper p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_12px_28px_-18px_rgb(0_0_0/0.35)]">
      <div className="h-2 w-1/3 rounded-full bg-brand" />
      {[0.9, 0.7, 0.8].slice(0, 2 + (n % 2)).map((w, i) => (
        <div key={i} className="mt-2 h-2 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]" style={{ width: `${w * 100}%` }} />
      ))}
    </div>
  </div>
);

/**
 * aui-085 · A release spotlight shown once after an update: a short paged dialog, one feature per slide with a
 * picture, dots to jump, arrow keys to page and Esc to close. It focuses its first button and keeps Tab inside.
 */
export function ReleaseSpotlight({ open, onClose, slides = SAMPLE, release = "What’s new", onFinish, contained = false, autoFocus = true, className }: ReleaseSpotlightProps) {
  const uid = useId();
  const [i, setI] = useState(0);
  const dialog = useRef<HTMLDivElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  const last = i === slides.length - 1;
  const s = slides[Math.min(i, slides.length - 1)];

  // Start from the first slide each time it opens, focus the main button, and give focus back on close.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setI(0);
  }
  useEffect(() => {
    if (!open || !autoFocus) return;
    restore.current = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => dialog.current?.querySelector<HTMLElement>("[data-primary]")?.focus({ preventScroll: true }), 30);
    return () => {
      window.clearTimeout(t);
      restore.current?.focus?.({ preventScroll: true });
    };
  }, [open, autoFocus]);

  if (!open || !s) return null;

  const go = (n: number) => setI(Math.max(0, Math.min(slides.length - 1, n)));
  const finish = () => (onFinish ?? onClose)();

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    } else if (e.key === "ArrowRight" && !(e.target instanceof HTMLInputElement)) go(i + 1);
    else if (e.key === "ArrowLeft") go(i - 1);
    else if (e.key === "Tab") {
      const f = [...(dialog.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? [])];
      if (!f.length) return;
      const first = f[0];
      const end = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        end.focus();
      } else if (!e.shiftKey && document.activeElement === end) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div className={cx("aui085 inset-0 z-50 flex items-end justify-center p-4 sm:items-center", contained ? "absolute" : "fixed", className)}>
      <style href="asta-aui085" precedence="asta">{CSS}</style>
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-[rgb(0_0_0/0.32)]" style={{ animation: `aui085-fade .25s ${EASE} both` }} />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-t`}
        aria-describedby={`${uid}-b`}
        onKeyDown={onKey}
        className="relative max-h-full w-full max-w-[440px] overflow-y-auto overscroll-contain rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_30px_70px_-30px_rgb(0_0_0/0.5)]"
        style={{ animation: `aui085-in .45s ${EASE} both` }}
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-paper-2">
          {/* Every slide's picture sits in the same spot; only the current one shows. */}
          {slides.map((x, k) => (
            <div
              key={x.id}
              aria-hidden={k !== i}
              className="absolute inset-0 transition-[transform,opacity] duration-500"
              style={{ transform: `translateX(${(k - i) * 8}%)`, opacity: k === i ? 1 : 0, transitionTimingFunction: EASE }}
            >
              {x.visual ?? <Placeholder n={k} />}
            </div>
          ))}
          <span className="absolute left-3 top-3 rounded-[6px] bg-paper px-2 text-[11.5px] font-medium leading-6 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">{release}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-[8px] bg-paper/90 text-ink-2 outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
              <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
            </svg>
          </button>
        </div>

        <div className="p-5" aria-live="polite">
          <div key={s.id} style={{ animation: `aui085-fade .35s ${EASE} both` }}>
            {s.tag && (
              <span className={cx("inline-flex rounded-[5px] px-1.5 text-[11.5px] font-medium leading-5", s.tag === "New" ? "bg-brand/10 text-brand" : "bg-paper-2 text-ink-2")}>{s.tag}</span>
            )}
            <h2 id={`${uid}-t`} className="mt-2 text-[18px] font-medium tracking-[-0.02em] text-ink">
              {s.title}
            </h2>
            <p id={`${uid}-b`} className="mt-1.5 text-[13.5px] leading-relaxed text-mute">
              {s.body}
            </p>
            {s.action && (
              <button type="button" onClick={s.action.onClick} className="-mx-1.5 mt-2 inline-flex h-8 items-center gap-1.5 rounded-[7px] px-1.5 text-[13px] font-medium text-brand outline-none transition-colors hover:bg-brand/10 focus-visible:ring-2 focus-visible:ring-brand/50">
                {s.action.label}
                <Arrow />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5">
          <div className="flex items-center gap-0.5" role="group" aria-label="Slides">
            {slides.map((x, k) => (
              <button
                key={x.id}
                type="button"
                onClick={() => go(k)}
                aria-label={`${x.title}, ${k + 1} of ${slides.length}`}
                aria-current={k === i ? "step" : undefined}
                className="group grid h-7 w-5 place-items-center rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <span
                  className={cx("h-1.5 rounded-full transition-[transform,background-color] duration-300", k === i ? "w-3.5 bg-ink" : "w-1.5 bg-[color-mix(in_srgb,var(--color-ink)_20%,transparent)] group-hover:bg-[color-mix(in_srgb,var(--color-ink)_40%,transparent)]")}
                  style={{ transitionTimingFunction: EASE }}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {i > 0 ? (
              <button type="button" onClick={() => go(i - 1)} className="h-9 rounded-[8px] px-3 text-[13px] font-medium text-ink-2 outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
                Back
              </button>
            ) : (
              <button type="button" onClick={onClose} className="h-9 rounded-[8px] px-3 text-[13px] font-medium text-ink-2 outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
                Skip
              </button>
            )}
            <button
              type="button"
              data-primary
              onClick={() => (last ? finish() : go(i + 1))}
              className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-ink px-3.5 text-[13px] font-medium text-paper outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              {last ? "Start using it" : "Next"}
              {!last && <Arrow />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReleaseSpotlight;
