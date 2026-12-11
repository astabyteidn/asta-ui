"use client";

import { useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const SPRING = "ease-[linear(0,.009,.035_2.1%,.141_4.4%,.723_12.9%,.938,1.077_20.4%,1.121_22.5%,1.149_25.5%,1.163,1.154_34.6%,1.017_52.2%,.993_62.5%,.998_85%,1)]";
const KEYFRAMES = `@keyframes asta-file-star { 0% { transform: scale(.6) } 55% { transform: scale(1.25) } 100% { transform: scale(1) } }
@media (prefers-reduced-motion: reduce) { .asta-file-star { animation: none !important } }`;

export interface FileCardProps {
  title: string;
  /** A short line under the title, e.g. "Edited 2 h ago". */
  meta?: ReactNode;
  /** An image URL, or any node (a rendered preview, an illustration). */
  thumbnail?: string | ReactNode;
  /** Small icon in front of the title that says what kind of file it is. */
  icon?: ReactNode;
  /** Makes the card a link. Use `onOpen` instead for client-side routing. */
  href?: string;
  onOpen?: () => void;
  starred?: boolean;
  defaultStarred?: boolean;
  /** Shows the star button. Omit it to hide starring. */
  onStarChange?: (starred: boolean) => void;
  /** A menu or buttons shown on the right of the footer (grid) or the row (list), e.g. a dropdown trigger. */
  actions?: ReactNode;
  /** Grid card or a compact list row. */
  view?: "grid" | "list";
  selected?: boolean;
  className?: string;
}

function Star({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("h-4 w-4", on && "asta-file-star animate-[asta-file-star_.42s_cubic-bezier(.16,1,.3,1)]")} fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3.2L14.49 9.18L20.94 9.7L16.02 13.91L17.53 20.2L12 16.83L6.47 20.2L7.98 13.91L3.06 9.7L9.51 9.18Z" />
    </svg>
  );
}

function Thumb({ thumbnail, title }: { thumbnail: FileCardProps["thumbnail"]; title: string }) {
  if (typeof thumbnail === "string")
    return (
      <img src={thumbnail} alt="" width={640} height={400} loading="lazy" decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  if (thumbnail) return <div className="absolute inset-0">{thumbnail}</div>;
  return <span className="absolute inset-0 grid place-items-center text-[28px] font-semibold tracking-[-0.04em] text-mute">{title.slice(0, 1).toUpperCase()}</span>;
}

/**
 * A file in a file browser: a big thumbnail with the name, a kind icon and when it was last edited. The preview
 * lifts off the card on hover, the star pops when you star it, and the same data renders as a compact list row.
 */
export function FileCard({ title, meta, thumbnail, icon, href, onOpen, starred, defaultStarred = false, onStarChange, actions, view = "grid", selected, className }: FileCardProps) {
  const [innerStar, setInnerStar] = useState(defaultStarred);
  const on = starred ?? innerStar;
  const toggle = () => {
    if (starred === undefined) setInnerStar(!on);
    onStarChange?.(!on);
  };

  // One link covers the card. Buttons sit above it so they stay clickable and focusable on their own.
  const open = href ? (
    <a href={href} className="absolute inset-0 z-[1] rounded-[inherit] outline-none" aria-label={`Open ${title}`} />
  ) : onOpen ? (
    <button type="button" onClick={onOpen} className="absolute inset-0 z-[1] cursor-pointer rounded-[inherit] outline-none" aria-label={`Open ${title}`} />
  ) : null;

  const star = onStarChange && (
    <button
      type="button"
      aria-label={on ? `Unstar ${title}` : `Star ${title}`}
      aria-pressed={on}
      onClick={toggle}
      className={cx(
        "relative z-[2] grid h-8 w-8 cursor-pointer place-items-center rounded-lg outline-none transition-[opacity,color,background-color,scale] duration-150 active:scale-90 before:absolute before:-inset-1.5 pointer-coarse:opacity-100",
        "focus-visible:opacity-100 focus-visible:shadow-[0_0_0_2px_var(--color-brand)]",
        on ? "text-brand opacity-100" : "text-ink-2 opacity-0 hover:text-ink group-hover/file:opacity-100",
        view === "grid" ? "bg-paper shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_3px_rgb(0_0_0/0.14)]" : "hover:bg-ink/6",
      )}
    >
      <Star on={on} />
    </button>
  );

  const ring = selected
    ? "bg-[color-mix(in_srgb,var(--color-brand)_7%,var(--color-paper))] shadow-[0_0_0_2px_var(--color-brand)]"
    : "bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05)] hover:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_12px_32px_-14px_rgb(0_0_0/0.24)] has-[:focus-visible]:shadow-[0_0_0_2px_var(--color-brand)]";

  const style = <style href="asta-file-card" precedence="asta">{KEYFRAMES}</style>;

  if (view === "list")
    return (
      <div className={cx("group/file relative flex h-14 items-center gap-3 rounded-[10px] px-2 transition-[box-shadow,background-color] duration-150 has-[:focus-visible]:shadow-[inset_0_0_0_2px_var(--color-brand)]", selected ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)]" : "hover:bg-ink/4", className)}>
        {style}
        {open}
        <span className="relative h-10 w-16 shrink-0 overflow-hidden rounded-[6px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
          <Thumb thumbnail={thumbnail} title={title} />
        </span>
        {icon && <span className="h-4 w-4 shrink-0 text-mute [&>svg]:h-full [&>svg]:w-full">{icon}</span>}
        <span title={title} className="min-w-0 flex-1 truncate text-[14px] font-medium text-ink">{title}</span>
        {meta && <span className="hidden shrink-0 text-[12.5px] text-mute sm:block">{meta}</span>}
        <span className="relative z-[2] flex shrink-0 items-center gap-1">
          {star}
          {actions}
        </span>
      </div>
    );

  return (
    <div className={cx("group/file relative rounded-[14px] p-1.5 transition-shadow duration-200", ring, className)}>
      {style}
      {open}
      {/* The preview floats up off the card. It sits above the link so the star stays clickable, and lets other clicks through. */}
      <div className={cx("relative z-[2] transition-transform duration-500 group-hover/file:-translate-y-1.5 group-hover/file:scale-[1.015] group-active/file:translate-y-0 group-active/file:scale-100 motion-reduce:!translate-none motion-reduce:!scale-none motion-reduce:transition-none", open && "pointer-events-none", SPRING)}>
        <span aria-hidden className="absolute inset-0 rounded-[9px] opacity-0 shadow-[0_18px_30px_-14px_rgb(0_0_0/0.45)] transition-opacity duration-200 group-hover/file:opacity-100" />
        <div className="relative aspect-[16/10] overflow-hidden rounded-[9px] bg-paper-2">
          <Thumb thumbnail={thumbnail} title={title} />
          <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]" />
        </div>
        {star && <span className="pointer-events-auto absolute right-2 top-2 z-[2]">{star}</span>}
      </div>
      <div className="flex items-center gap-2 px-2 pb-2 pt-3">
        <span className="min-w-0 flex-1">
          <span title={title} className="block truncate text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink">{title}</span>
          <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12.5px] leading-4 text-mute">
            {icon && <span className="h-3.5 w-3.5 shrink-0 [&>svg]:h-full [&>svg]:w-full">{icon}</span>}
            {meta && <span className="min-w-0 truncate">{meta}</span>}
          </span>
        </span>
        {actions && <span className="relative z-[2] shrink-0">{actions}</span>}
      </div>
    </div>
  );
}
