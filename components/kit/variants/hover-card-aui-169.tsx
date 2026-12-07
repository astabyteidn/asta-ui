"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-lp-in { from { opacity: 0; transform: translateY(var(--asta-lp-y, 6px)) scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-lp-card { animation: none !important } }
`;
const PAD = 12;
const WIDTH = 320;

export interface LinkPreview {
  title: string;
  description?: string;
  /** Shown on the card's footer. Defaults to the link's host. */
  domain?: string;
  /** A short line such as "6 min read · 2 Dec 2026". */
  meta?: string;
  /** A cover image. Give its natural size so the card doesn't jump. */
  image?: { src: string; width: number; height: number; alt?: string };
}

export interface LinkPreviewCardProps {
  href: string;
  /** The link text inside the paragraph. */
  children: ReactNode;
  preview: LinkPreview;
  /** ms before it opens on hover. */
  openDelay?: number;
  /** ms before it closes after the pointer leaves. */
  closeDelay?: number;
  /** Open the link in a new tab, with rel="noopener". */
  external?: boolean;
  className?: string;
}

const host = (href: string) => {
  try {
    return new URL(href).host.replace(/^www\./, "");
  } catch {
    return href;
  }
};

/**
 * aui-169 · An inline link that previews where it goes, like a rich unfurl: cover, title, summary and the
 * domain, so people can judge a link before leaving the page. Opens after a short hover or on keyboard focus,
 * flips above when there's no room below and shifts to stay on screen. Taps on touch just follow the link.
 */
export function LinkPreviewCard({ href, children, preview, openDelay = 450, closeDelay = 200, external = true, className }: LinkPreviewCardProps) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const domain = preview.domain ?? host(href);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
  };
  const later = (next: boolean) => {
    clear();
    timer.current = setTimeout(() => setOpen(next), next ? openDelay : closeDelay);
  };
  useEffect(() => clear, []);

  // Place once per open, before paint: below by default, above when it doesn't fit, nudged sideways.
  useLayoutEffect(() => {
    const el = card.current;
    const w = wrap.current;
    if (!open || !el || !w) return;
    const a = w.getBoundingClientRect();
    const h = el.offsetHeight;
    const width = Math.min(WIDTH, window.innerWidth - PAD * 2);
    const above = window.innerHeight - a.bottom < h + PAD && a.top > h + PAD;
    const left = Math.min(Math.max(PAD, a.left), window.innerWidth - width - PAD) - a.left;
    el.style.width = `${width}px`;
    el.style.left = `${Math.round(left)}px`;
    el.style.top = above ? "auto" : "100%";
    el.style.bottom = above ? "100%" : "auto";
    el.style.paddingTop = above ? "0" : "8px";
    el.style.paddingBottom = above ? "8px" : "0";
    el.style.setProperty("--asta-lp-y", above ? "-6px" : "6px");
    el.style.transformOrigin = `${Math.max(16, -left + 24)}px ${above ? "100%" : "0"}`;
  }, [open]);

  return (
    <span
      ref={wrap}
      className={cx("relative inline-block", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && later(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && later(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          clear();
          setOpen(false);
        }
      }}
    >
      <style href="asta-link-preview" precedence="asta">
        {CSS}
      </style>
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        aria-describedby={open ? `${uid}-c` : undefined}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && later(true)}
        onBlur={() => later(false)}
        className="rounded-[3px] font-medium text-ink underline decoration-[color-mix(in_srgb,var(--color-ink)_30%,transparent)] decoration-1 underline-offset-[3px] outline-none transition-[text-decoration-color] duration-150 hover:decoration-ink focus-visible:ring-2 focus-visible:ring-brand/50"
      >
        {children}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>

      {open && (
        <span ref={card} id={`${uid}-c`} role="tooltip" className="asta-lp-card absolute z-40 block animate-[asta-lp-in_.22s_cubic-bezier(.16,1,.3,1)]" style={{ top: "100%", paddingTop: 8, width: WIDTH }}>
          <a
            href={href}
            tabIndex={-1}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="block overflow-hidden rounded-[12px] bg-paper p-1.5 text-left no-underline shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_20px_44px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]"
          >
            {preview.image ? (
              <img src={preview.image.src} width={preview.image.width} height={preview.image.height} alt={preview.image.alt ?? ""} loading="lazy" decoding="async" className="block aspect-[1.91/1] w-full rounded-[8px] bg-paper-2 object-cover" />
            ) : (
              // No cover: a quiet tile with the site's initial on a dot grid.
              <span aria-hidden className="relative flex aspect-[2.6/1] w-full items-center justify-center rounded-[8px] bg-paper-2 bg-[radial-gradient(color-mix(in_srgb,var(--color-ink)_12%,transparent)_1px,transparent_1px)] bg-[length:12px_12px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-paper text-[16px] font-medium tracking-[-0.02em] text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_6px_16px_-6px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]">
                  {domain.charAt(0).toUpperCase()}
                </span>
              </span>
            )}
            <span className="block px-2.5 pb-2 pt-3">
              <span className="line-clamp-2 block text-balance text-[14px] font-medium leading-snug tracking-[-0.01em] text-ink">{preview.title}</span>
              {preview.description && <span className="mt-1 line-clamp-2 block text-pretty text-[13px] leading-relaxed text-mute">{preview.description}</span>}
              <span className="mt-3 flex items-center gap-1.5 border-t border-line pt-2.5 text-[11.5px] text-mute">
                <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                  <path d="M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM1.5 8h13M8 1.5c1.8 1.9 2.6 4 2.6 6.5S9.8 12.6 8 14.5C6.2 12.6 5.4 10.5 5.4 8S6.2 3.4 8 1.5Z" />
                </svg>
                <span className="truncate font-medium text-ink-2">{domain}</span>
                {preview.meta && (
                  <>
                    <span aria-hidden>·</span>
                    <span className="truncate">{preview.meta}</span>
                  </>
                )}
              </span>
            </span>
          </a>
        </span>
      )}
    </span>
  );
}

export default LinkPreviewCard;
