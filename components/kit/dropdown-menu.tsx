"use client";

import { DropdownMenu as Menu } from "radix-ui";
import type { ReactNode } from "react";
import { buttonClass, type ButtonVariant } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface MenuItem {
  label: string;
  icon?: ReactNode;
  /** Shown on the right, e.g. "⌘D". Display only. */
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  /** Makes the item a check item: the tick draws when it turns true, and picking it keeps the menu open. */
  checked?: boolean;
  onSelect?: () => void;
}
export interface MenuGroup {
  label?: string;
  items: MenuItem[];
}

export interface DropdownMenuProps {
  /** Trigger content. */
  children: ReactNode;
  groups: MenuGroup[];
  align?: "start" | "end";
  variant?: ButtonVariant;
  className?: string;
  /** Accessible name for the trigger when its content is only an icon. */
  label?: string;
}

const KEYFRAMES = `@keyframes kit-menu-in { from { opacity: 0; transform: scale(.92) } }
@keyframes kit-menu-out { to { opacity: 0; transform: scale(.97) } }
@keyframes kit-menu-tick { from { stroke-dashoffset: 1 } }`;

const ROW =
  "group/item flex h-9 w-full cursor-pointer select-none items-center gap-2.5 rounded-md px-2 text-[13.5px] text-ink outline-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-ink/8 data-[disabled]:opacity-40";

const Row = ({ icon, label, shortcut, checked }: MenuItem) => (
  <>
    {icon && <span className="inline-flex h-4 w-4 shrink-0 text-mute group-data-[highlighted]/item:text-brand [&_svg]:h-4 [&_svg]:w-4">{icon}</span>}
    <span className="flex-1 truncate">{label}</span>
    {shortcut && <kbd className="font-sans text-[12px] tracking-wide text-mute">{shortcut}</kbd>}
    {checked && <Tick />}
  </>
);

const Tick = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} className="animate-[kit-menu-tick_.28s_cubic-bezier(.16,1,.3,1)_.06s_both] [stroke-dasharray:1] motion-reduce:animate-none" />
  </svg>
);

/**
 * An action menu on Radix Dropdown Menu. It scales in from the trigger (the origin follows the side it
 * opened on) and flips when there is no room. Arrow keys, Home/End, type-ahead, Escape and focus return
 * come from Radix.
 */
export function DropdownMenu({ children, groups, align = "start", variant = "outline", className, label }: DropdownMenuProps) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger aria-label={label} className={cx(buttonClass({ variant }), "group/trigger data-[state=open]:bg-ink/6", className)}>
        {children}
        <svg
          viewBox="0 0 24 24"
          className="-mr-1 h-3.5 w-3.5 text-mute transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-data-[state=open]/trigger:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Content
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className={cx(
            "z-50 min-w-[232px] rounded-xl bg-paper p-1.5 outline-none",
            "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_16px_40px_-14px_rgb(0_0_0/0.35),0_4px_10px_-6px_rgb(0_0_0/0.15)]",
            "origin-[var(--radix-dropdown-menu-content-transform-origin)]",
            "data-[state=open]:animate-[kit-menu-in_.18s_cubic-bezier(.16,1,.3,1)_both] data-[state=closed]:animate-[kit-menu-out_.1s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:!animate-none",
          )}
        >
          <style href="asta-dropdown-menu" precedence="asta">{KEYFRAMES}</style>
          {groups.map((g, gi) => (
            <Menu.Group key={gi}>
              {gi > 0 && <Menu.Separator className="mx-1 my-1.5 h-px bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]" />}
              {g.label && <Menu.Label className="truncate px-2 pb-1.5 pt-1 text-[12px] font-medium text-mute">{g.label}</Menu.Label>}
              {g.items.map((it) =>
                it.checked === undefined ? (
                  <Menu.Item key={it.label} disabled={it.disabled} onSelect={it.onSelect} className={ROW}>
                    <Row {...it} />
                  </Menu.Item>
                ) : (
                  <Menu.CheckboxItem
                    key={it.label}
                    disabled={it.disabled}
                    checked={it.checked}
                    onSelect={(e) => {
                      e.preventDefault();
                      it.onSelect?.();
                    }}
                    className={ROW}
                  >
                    <Row {...it} />
                  </Menu.CheckboxItem>
                ),
              )}
            </Menu.Group>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

export default DropdownMenu;
