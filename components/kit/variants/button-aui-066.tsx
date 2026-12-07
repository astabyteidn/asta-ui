"use client";

import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode, Ref } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type GroupSize = "sm" | "md";

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Names the group for screen readers, e.g. "Message actions". */
  label: string;
  size?: GroupSize;
}

/** Joined buttons that share one raised outline. Put `GroupButton`s inside. */
export function ButtonGroup({ label, size = "md", className, children, ...rest }: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={label}
      data-size={size}
      {...rest}
      className={cx(
        "group/bg inline-flex rounded-[8px] bg-[linear-gradient(180deg,var(--color-paper)_0%,color-mix(in_srgb,var(--color-paper-2)_70%,var(--color-paper))_100%)] shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_13%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_4px_10px_-6px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface GroupButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  /** Square button for a lone icon. Give it an `aria-label`. */
  iconOnly?: boolean;
  /** Makes it a toggle and shows the pressed state. */
  pressed?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function GroupButton({ icon, iconOnly, pressed, className, children, type = "button", ...rest }: GroupButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      {...rest}
      className={cx(
        "relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium text-ink-2 outline-none transition-[background-color,color] duration-150",
        "h-9 px-3 text-[13.5px] group-data-[size=sm]/bg:h-8 group-data-[size=sm]/bg:px-2.5 group-data-[size=sm]/bg:text-[13px]",
        iconOnly && "w-9 px-0 group-data-[size=sm]/bg:w-8 group-data-[size=sm]/bg:px-0",
        // A hairline between neighbours, drawn inside so the outline stays one piece.
        "first:rounded-l-[8px] last:rounded-r-[8px] [&:not(:first-child)]:shadow-[inset_1px_0_0_color-mix(in_srgb,var(--color-ink)_11%,transparent)]",
        "hover:bg-[color-mix(in_srgb,var(--color-ink)_5%,transparent)] hover:text-ink active:bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
        "aria-pressed:bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] aria-pressed:text-ink",
        "disabled:pointer-events-none disabled:opacity-45 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

export default ButtonGroup;
