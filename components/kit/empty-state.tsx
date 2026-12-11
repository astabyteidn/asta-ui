"use client";

import type { CSSProperties, ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";
const SPRING = "linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938,1.077 20.4%,1.121 22.5%,1.149 25.5%,1.163,1.154 34.6%,1.017 52.2%,.993 62.5%,.998 85%,1)";

export type EmptyStateVariant = "no-data" | "no-results" | "error";
export interface EmptyStateAction {
  label: string;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
}
export interface EmptyStateProps {
  variant?: EmptyStateVariant;
  /** Overrides the variant's default title. */
  title?: ReactNode;
  description?: ReactNode;
  /** For "no-results": the search, shown in the default title. */
  query?: string;
  primary?: EmptyStateAction;
  secondary?: EmptyStateAction;
  /** Your own drawing instead of the built-in one. */
  illustration?: ReactNode;
  size?: "sm" | "md";
  className?: string;
}

/* ---------- drawings ---------- */

// The mark on the front card, on a 24 x 24 grid.
const MARK: Record<EmptyStateVariant, string[]> = {
  "no-data": ["M12 5v14", "M5 12h14"],
  "no-results": ["M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Z", "m20 20-4.4-4.4"],
  error: ["M20 11a8 8 0 1 0-.7 4.5", "M20 5v6h-6"],
};

const bar = (w: string) => <span className={cx("h-1.5 rounded-full bg-ink/10", w)} />;
const CARD =
  "kit-es-card absolute flex h-[76px] w-[60px] flex-col gap-1.5 rounded-[10px] bg-paper p-2.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_1px_2px_rgb(0_0_0/0.06),0_10px_24px_-10px_rgb(0_0_0/0.28)]";

// Three kit cards in a hand. They fan out when the block appears, and a little more on hover.
function Drawing({ variant, size }: { variant: EmptyStateVariant; size: "sm" | "md" }) {
  return (
    <div className={cx("relative flex items-center justify-center", size === "sm" ? "h-20 w-28 scale-[.8]" : "h-28 w-44")} aria-hidden>
      <span className="kit-es-disc absolute h-24 w-40 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-brand)_16%,transparent),transparent)]" />
      <span className={cx(CARD, "kit-es-l")}>
        {bar("w-full")}
        {bar("w-2/3")}
      </span>
      <span className={cx(CARD, "kit-es-r")}>
        {bar("w-2/3 self-end")}
        {bar("w-full")}
      </span>
      <span className={cx(CARD, "kit-es-f items-center justify-center")}>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--color-brand)_13%,transparent)] text-brand">
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {MARK[variant].map((d, i) => (
              <path key={d} d={d} pathLength={1} className="kit-es-draw" style={{ "--d": `${360 + i * 140}ms` } as CSSProperties} />
            ))}
          </svg>
        </span>
      </span>
    </div>
  );
}

/* ---------- copy ---------- */

const COPY: Record<EmptyStateVariant, { title: (q?: string) => string; description: string }> = {
  "no-data": { title: () => "Nothing here yet", description: "Make your first item and it will show up here." },
  "no-results": { title: (q) => (q ? `No results for “${q}”` : "No results"), description: "Try a shorter search or check the spelling." },
  error: { title: () => "This didn’t load", description: "Something went wrong on our side. Try again in a moment." },
};

const enter = (ms: number): CSSProperties => ({ animation: `kit-es-in .6s ${CURVE} ${ms}ms both` });

/**
 * What a list shows when it has nothing to show. Three small cards fan out, then the title, the text and up to
 * two actions rise in. The cards fan a little wider on hover. Three variants: no data yet, no search results and
 * a neutral error. Re-mount it (change its `key`) to play it again.
 */
export function EmptyState({ variant = "no-data", title, description, query, primary, secondary, illustration, size = "md", className }: EmptyStateProps) {
  const copy = COPY[variant];
  const sm = size === "sm";
  const action = (a: EmptyStateAction, kind: "primary" | "secondary") => {
    const look = { variant: kind === "primary" ? ("accent" as const) : ("ghost" as const), size: sm ? ("xs" as const) : ("sm" as const), iconLeft: a.icon };
    return a.href ? (
      <Button {...look} href={a.href} onClick={a.onClick}>
        {a.label}
      </Button>
    ) : (
      <Button {...look} onClick={a.onClick}>
        {a.label}
      </Button>
    );
  };

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cx("kit-es flex flex-col items-center text-center", sm ? "px-4 py-8" : "px-6 py-12", className)}
    >
      <style href="asta-empty-state" precedence="asta">{`
        .kit-es-card { transform: translate(var(--x, 0), var(--y, 0)) rotate(var(--r, 0deg)); transition: transform .6s ${SPRING}; animation: kit-es-fan .7s ${SPRING} backwards; }
        .kit-es-l { --x: -32px; --y: 4px; --r: -10deg; }
        .kit-es-r { --x: 32px; --y: 4px; --r: 10deg; }
        .kit-es-f { --y: -3px; }
        @media (hover: hover) {
          .kit-es:hover .kit-es-l { --x: -42px; --y: 7px; --r: -16deg; }
          .kit-es:hover .kit-es-r { --x: 42px; --y: 7px; --r: 16deg; }
          .kit-es:hover .kit-es-f { --y: -8px; }
        }
        .kit-es-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: kit-es-draw .6s ${CURVE} var(--d, 0ms) forwards; }
        .kit-es-disc { animation: kit-es-disc .8s ${CURVE} both; }
        @keyframes kit-es-fan { from { opacity: 0; transform: translateY(12px) scale(.9); } }
        @keyframes kit-es-draw { to { stroke-dashoffset: 0; } }
        @keyframes kit-es-disc { from { opacity: 0; transform: scale(.85); } }
        @keyframes kit-es-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) {
          .kit-es, .kit-es * { animation: none !important; transition: none !important; }
          .kit-es-draw { stroke-dashoffset: 0; }
        }
      `}</style>

      {illustration ?? <Drawing variant={variant} size={size} />}

      <h3 className={cx("font-medium tracking-[-0.02em] text-ink", sm ? "mt-3 text-[14.5px]" : "mt-5 text-[17px]")} style={enter(180)}>
        {title ?? copy.title(query)}
      </h3>
      <p className={cx("max-w-[34ch] leading-relaxed text-mute", sm ? "mt-1 text-[12.5px]" : "mt-1.5 text-[13.5px]")} style={enter(240)}>
        {description ?? copy.description}
      </p>
      {(primary || secondary) && (
        <div className={cx("flex flex-wrap items-center justify-center gap-2", sm ? "mt-4" : "mt-6")} style={enter(300)}>
          {primary && action(primary, "primary")}
          {secondary && action(secondary, "secondary")}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
