"use client";

import { Button } from "@/components/kit/button";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui156-in { from { opacity: 0; transform: translateY(4px) scale(.97) } to { opacity: 1; transform: none } }
@keyframes aui156-fade { from { opacity: 0 } to { opacity: 1 } }
@media (prefers-reduced-motion: reduce) { .aui156 * { animation: none !important; transition: none !important } }
`;

export interface HoverPerson {
  name: string;
  /** Job title, e.g. "Product designer". */
  role: string;
  team?: string;
  /** Local time with the city, e.g. "14:20 in Jakarta". */
  localTime?: string;
  status?: "online" | "away" | "offline";
  /** Short stats, e.g. [{ label: "Projects", value: "12" }]. */
  stats?: { label: string; value: string }[];
  email?: string;
}

export interface ProfileHoverCardProps {
  /** The inline text that opens the card, e.g. "@Nadia". Defaults to the person's name. */
  children?: ReactNode;
  person?: HoverPerson;
  /** Fetch the person when the card first opens. The card keeps its size and shows placeholders meanwhile. */
  load?: () => Promise<HoverPerson>;
  /** Wait before opening on hover, in ms. Focus opens at once. */
  openDelay?: number;
  closeDelay?: number;
  /** Where the card lines up with the mention. */
  align?: "start" | "center" | "end";
  onMessage?: (p: HoverPerson) => void;
  onViewProfile?: (p: HoverPerson) => void;
  className?: string;
}

const PERSON: HoverPerson = {
  name: "Nadia Putri",
  role: "Product designer",
  team: "Design systems",
  localTime: "14:20 in Jakarta",
  status: "online",
  stats: [
    { label: "Projects", value: "12" },
    { label: "Reviews this week", value: "8" },
  ],
  email: "nadia@astabyte.com",
};
const STATUS = { online: "Online", away: "Away", offline: "Offline" };
const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

/**
 * aui-156 · A profile hover card for @mentions. Signature: hover waits a beat before it opens so passing the
 * cursor over text doesn't flash cards, keyboard focus opens it at once, the pointer can travel into the card, and
 * a lazy load keeps the final layout with placeholders.
 */
export function ProfileHoverCard({ children, person, load, openDelay = 450, closeDelay = 180, align = "center", onMessage, onViewProfile, className }: ProfileHoverCardProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<HoverPerson | null>(person ?? (load ? null : PERSON));
  const [error, setError] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loading = useRef(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = children ?? `@${(person ?? PERSON).name.split(" ")[0]}`;

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const fetchIt = useCallback(() => {
    if (!load || data || loading.current) return;
    loading.current = true;
    setError(false);
    load()
      .then((p) => setData(p))
      .catch(() => setError(true))
      .finally(() => {
        loading.current = false;
      });
  }, [load, data]);
  const show = (delay: number) => {
    clear();
    timer.current = setTimeout(() => {
      setOpen(true);
      fetchIt();
    }, delay);
  };
  const hide = (delay = closeDelay) => {
    clear();
    timer.current = setTimeout(() => setOpen(false), delay);
  };
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);

  const p = data;
  return (
    <span
      className={cx("aui156 relative inline-block", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && show(open ? 0 : openDelay)}
      onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
      onFocus={() => show(0)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide(0);
      }}
    >
      <style href="asta-aui156" precedence="asta">
        {CSS}
      </style>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-c`}
        onClick={() => {
          clear();
          if (!open) fetchIt();
          setOpen((o) => !o);
        }}
        className={cx("rounded-[5px] bg-[color-mix(in_srgb,var(--color-brand)_9%,transparent)] px-1 py-px font-medium text-brand transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-brand)_15%,transparent)] aria-expanded:bg-[color-mix(in_srgb,var(--color-brand)_15%,transparent)]", FOCUS)}
      >
        {label}
      </button>
      {open && (
        <span
          id={`${id}-c`}
          role="dialog"
          aria-label={p ? `${p.name}, ${p.role}` : "Profile"}
          aria-busy={!p && !error}
          className={cx(
            "absolute top-full z-50 block w-[min(320px,calc(100vw-32px))] pt-2 text-left",
            align === "start" ? "left-0" : align === "end" ? "right-0" : "left-1/2 -translate-x-1/2",
          )}
        >
          {/* The pt-2 above is a bridge, so moving the pointer down into the card doesn't close it. */}
          <span
            className="block origin-top rounded-[12px] bg-paper p-4 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_18px_40px_-12px_color-mix(in_srgb,var(--color-ink)_26%,transparent)] sm:p-5"
            style={{ animation: `aui156-in .2s ${EASE} both` }}
          >
            {error ? (
              <span className="flex min-h-[148px] flex-col items-start justify-center gap-2">
                <span className="text-[13.5px] font-medium text-ink">Couldn&apos;t load this profile</span>
                <span className="text-[12.5px] text-mute">Check your connection, then try again.</span>
                <Button variant="outline" size="sm" onClick={fetchIt} className="mt-1">
                  Try again
                </Button>
              </span>
            ) : (
              <>
                <span className="flex items-start gap-3">
                  <span className="relative shrink-0">
                    {p ? (
                      <span className="grid size-11 place-items-center rounded-full bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-[14px] font-medium tracking-[-0.01em] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.2)]" style={{ animation: `aui156-fade .3s ${EASE} both` }}>
                        {initials(p.name)}
                      </span>
                    ) : (
                      <span className="block size-11 animate-pulse rounded-full bg-paper-2 motion-reduce:animate-none" />
                    )}
                    {p?.status === "online" && <span aria-hidden className="absolute bottom-0 right-0 size-3 rounded-full bg-brand shadow-[0_0_0_2px_var(--color-paper)]" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    {p ? (
                      <>
                        <span className="block truncate text-[15px] font-medium tracking-[-0.015em] text-ink">{p.name}</span>
                        <span className="mt-0.5 block truncate text-[13px] text-mute">
                          {p.role}
                          {p.team && ` · ${p.team}`}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-mute">
                          {p.status && (
                            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                              <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", p.status === "online" ? "bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" : p.status === "away" ? "bg-[color-mix(in_srgb,var(--color-ink)_45%,transparent)]" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,transparent)]")} />
                              {STATUS[p.status]}
                            </span>
                          )}
                          {p.localTime && (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                <circle cx="8" cy="8" r="5.75" />
                                <path d="M8 5v3l2 1.25" />
                              </svg>
                              {p.localTime}
                            </span>
                          )}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="block h-4 w-28 animate-pulse rounded-[4px] bg-paper-2 motion-reduce:animate-none" />
                        <span className="mt-1.5 block h-3.5 w-40 animate-pulse rounded-[4px] bg-paper-2 motion-reduce:animate-none" />
                        <span className="mt-2 block h-4 w-24 animate-pulse rounded-[6px] bg-paper-2 motion-reduce:animate-none" />
                      </>
                    )}
                  </span>
                </span>
                <span className="mt-4 grid grid-cols-2 gap-2">
                  {(p?.stats ?? [
                    { label: "", value: "" },
                    { label: "", value: "" },
                  ]).slice(0, 2).map((s, i) => (
                    <span key={i} className="block rounded-[10px] bg-paper-2 px-3 py-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                      {p ? (
                        <>
                          <span className="block truncate text-[17px] font-medium leading-tight tracking-[-0.025em] tabular-nums text-ink">{s.value}</span>
                          <span className="mt-0.5 block truncate text-[11.5px] text-mute">{s.label}</span>
                        </>
                      ) : (
                        <span className="block h-[41px]" />
                      )}
                    </span>
                  ))}
                </span>
                <span className="mt-4 flex gap-2">
                  <Button size="sm" disabled={!p} onClick={() => p && onMessage?.(p)} className="flex-1">
                    Send message
                  </Button>
                  <Button variant="outline" size="sm" disabled={!p} onClick={() => p && onViewProfile?.(p)} className="flex-1">
                    View profile
                  </Button>
                </span>
              </>
            )}
          </span>
        </span>
      )}
    </span>
  );
}

export default ProfileHoverCard;
