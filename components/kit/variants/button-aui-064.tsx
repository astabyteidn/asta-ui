"use client";

import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type RaisedTone = "primary" | "dark" | "outline" | "light" | "ghost";
export type RaisedSize = "sm" | "md" | "lg";

// A soft vertical gradient, a lit top edge, a darker ring and a small drop, so the button reads as raised, not flat.
const TONE: Record<RaisedTone, string> = {
  primary:
    "text-on-brand bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-brand)_78%,white)_0%,var(--color-brand)_55%,color-mix(in_srgb,var(--color-brand)_86%,black)_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.28),inset_0_-1px_0_rgb(0_0_0/0.12),0_0_0_1px_color-mix(in_srgb,var(--color-brand)_78%,black),0_2px_4px_-1px_color-mix(in_srgb,var(--color-brand)_45%,transparent),0_6px_14px_-6px_color-mix(in_srgb,var(--color-brand)_50%,transparent)] hover:brightness-[1.06]",
  dark: "text-paper bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-ink)_72%,var(--color-paper))_0%,var(--color-ink)_60%,var(--color-ink)_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_1px_var(--color-ink),0_2px_4px_-1px_rgb(0_0_0/0.35),0_6px_14px_-6px_rgb(0_0_0/0.4)] hover:brightness-[1.12]",
  outline:
    "text-ink bg-[linear-gradient(180deg,var(--color-paper)_0%,color-mix(in_srgb,var(--color-paper-2)_70%,var(--color-paper))_100%)] shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_13%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_4px_10px_-6px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] hover:brightness-[0.98]",
  // For dark surfaces: a pale raised button with a deeper drop.
  light:
    "text-ink bg-[linear-gradient(180deg,var(--color-paper)_0%,var(--color-paper-2)_100%)] shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_rgb(0_0_0/0.25),0_6px_16px_-6px_rgb(0_0_0/0.5)] hover:brightness-[0.97]",
  ghost: "text-ink-2 hover:bg-paper-2 hover:text-ink",
};

const SIZE: Record<RaisedSize, string> = {
  sm: "h-8 gap-1.5 rounded-[7px] px-3 text-[13px]",
  md: "h-9 gap-2 rounded-[8px] px-3.5 text-[13.5px]",
  lg: "h-11 gap-2 rounded-[9px] px-5 text-[15px]",
};

const ICON_ONLY: Record<RaisedSize, string> = { sm: "w-8 px-0", md: "w-9 px-0", lg: "w-11 px-0" };

/** The class string, for links and other elements that should look like a raised button. */
export function raisedClass({ tone = "primary", size = "md", iconOnly = false }: { tone?: RaisedTone; size?: RaisedSize; iconOnly?: boolean } = {}) {
  return cx(
    "relative inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-[transform,color,background-color] duration-150 ease-[cubic-bezier(.16,1,.3,1)] active:scale-[0.98] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&_svg]:size-4 [&_svg]:shrink-0",
    SIZE[size],
    TONE[tone],
    iconOnly && ICON_ONLY[size],
  );
}

export interface RaisedButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: RaisedTone;
  size?: RaisedSize;
  /** Square button for a lone icon. Give it an `aria-label`. */
  iconOnly?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

/** A raised button in five tones: primary, dark, outline, light (for dark surfaces) and ghost. */
export function RaisedButton({ tone, size, iconOnly, iconLeft, iconRight, className, children, type = "button", ...rest }: RaisedButtonProps) {
  return (
    <button type={type} {...rest} className={cx(raisedClass({ tone, size, iconOnly }), className)}>
      {iconLeft}
      {children}
      {iconRight}
    </button>
  );
}

export default RaisedButton;
