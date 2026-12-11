"use client";

import { Avatar as A } from "@base-ui/react/avatar";
import type { CSSProperties, ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarStatus = "online" | "away" | "busy" | "offline";

const SIZE: Record<AvatarSize, { box: string; text: string; dot: string }> = {
  xs: { box: "h-6 w-6", text: "text-[10px]", dot: "h-1.5 w-1.5" },
  sm: { box: "h-8 w-8", text: "text-[12px]", dot: "h-2 w-2" },
  md: { box: "h-10 w-10", text: "text-[14px]", dot: "h-2.5 w-2.5" },
  lg: { box: "h-12 w-12", text: "text-[16px]", dot: "h-3 w-3" },
  xl: { box: "h-16 w-16", text: "text-[20px]", dot: "h-3.5 w-3.5" },
};
// Each status has its own shape too, so it reads without the colour: online solid, away a crescent, busy a bar, offline a ring.
const PAPER = "var(--color-paper)";
const STATUS: Record<AvatarStatus, string> = {
  online: "var(--color-brand)",
  away: `radial-gradient(closest-side at 30% 30%, ${PAPER} 92%, var(--color-ink-2) 100%)`,
  busy: `linear-gradient(${PAPER}, ${PAPER}) center / 60% 20% no-repeat, var(--color-ink)`,
  offline: `radial-gradient(closest-side, ${PAPER} 48%, var(--color-mute) 56%)`,
};

// Fallback fills: the name picks one, so the same person always gets the same colour.
const FILLS = [
  "bg-brand text-on-brand",
  "bg-[color-mix(in_srgb,var(--color-brand)_16%,var(--color-paper))] text-brand",
  "bg-[color-mix(in_srgb,var(--color-ink)_12%,var(--color-paper))] text-ink",
  "bg-[color-mix(in_srgb,var(--color-brand)_32%,var(--color-paper))] text-ink",
  "bg-[color-mix(in_srgb,var(--color-ink)_22%,var(--color-paper))] text-ink",
];

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

/** The fallback fill classes for a name. The same name always gets the same fill. */
export const avatarFill = (name: string) => FILLS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % FILLS.length];

export interface AvatarProps {
  name: string;
  /** Image URL. Falls back to initials if missing or it fails to load. */
  src?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  /** `circle` (default) or a soft `square` for teams and workspaces. */
  shape?: "circle" | "square";
  className?: string;
}

/**
 * A person or workspace, on Base UI Avatar: the image only appears once it has loaded (no broken-image flash),
 * and initials on a fill picked from the name show while it loads or if it fails.
 */
export function Avatar({ name, src, size = "md", status, shape = "circle", className }: AvatarProps) {
  const s = SIZE[size];
  const round = shape === "circle" ? "rounded-full" : "rounded-[30%]";
  return (
    <span className={cx("relative inline-flex shrink-0", s.box, className)} role="img" aria-label={status ? `${name} (${status})` : name}>
      <A.Root className={cx("flex h-full w-full select-none overflow-hidden bg-paper-2 font-medium tracking-[-0.02em]", round, s.text)}>
        {src && <A.Image src={src} alt="" className="h-full w-full object-cover animate-[kit-av-in_.3s_ease-out] motion-reduce:animate-none" />}
        <A.Fallback delay={src ? 250 : undefined} className={cx("flex h-full w-full items-center justify-center", avatarFill(name))}>
          {initials(name)}
        </A.Fallback>
      </A.Root>
      {/* React 19 dedupes this by href, so a group of avatars adds it once. */}
      <style href="kit-avatar" precedence="default">{`@keyframes kit-av-in { from { opacity: 0 } }`}</style>
      {status && (
        <span
          aria-hidden
          className={cx("absolute bottom-0 right-0 rounded-full shadow-[0_0_0_2px_var(--color-paper)]", s.dot, shape === "square" && "-bottom-0.5 -right-0.5")}
          style={{ background: STATUS[status] }}
        />
      )}
    </span>
  );
}

// Fanning out moves each face right by 14px per position (from -10px overlap to a 4px gap) with transform,
// so hovering never reflows the row.
const FAN_ONLY = "group-hover/av:[transform:translateX(calc(var(--av-i)*14px))]";
const FAN = `-ml-2.5 ${FAN_ONLY}`;

/**
 * Overlapping avatars that fan out on hover. Anything past `max` collapses into a "+N" chip.
 */
export function AvatarGroup({ people, max = 4, size = "md", children }: { people: { name: string; src?: string }[]; max?: number; size?: AvatarSize; children?: ReactNode }) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  const s = SIZE[size];
  return (
    <div className="group/av flex items-center" aria-label={`${people.length} people`}>
      {shown.map((p, i) => (
        <span
          key={p.name}
          title={p.name}
          className={cx(
            "relative rounded-full shadow-[0_0_0_2px_var(--color-paper)] transition-[transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:z-10 hover:-translate-y-1",
            i > 0 && FAN,
          )}
          style={i > 0 ? ({ "--av-i": i } as CSSProperties) : undefined}
        >
          <Avatar name={p.name} src={p.src} size={size} />
        </span>
      ))}
      {rest > 0 && (
        <span
          className={cx(
            "relative inline-flex items-center justify-center rounded-full bg-paper-2 font-medium tabular-nums text-ink-2 shadow-[0_0_0_2px_var(--color-paper)] transition-[transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)]",
            FAN,
            s.box,
            s.text,
          )}
          style={{ "--av-i": shown.length } as CSSProperties}
        >
          +{rest}
        </span>
      )}
      {children && (
        <span className={cx("inline-flex items-center transition-[transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)]", FAN_ONLY)} style={{ "--av-i": shown.length - 1 + (rest > 0 ? 1 : 0) } as CSSProperties}>
          {children}
        </span>
      )}
    </div>
  );
}

export default Avatar;
