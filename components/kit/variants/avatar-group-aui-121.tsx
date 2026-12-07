"use client";

import { useEffect, useId, useRef, useState } from "react";
import { avatarFill, initials } from "@/components/kit/avatar";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui121-join { from { opacity: 0; transform: translateY(4px) scale(.9) } }
@keyframes aui121-leave { to { opacity: 0; transform: scale(.9) } }
@keyframes aui121-pop { from { opacity: 0; transform: translateY(-4px) scale(.97) } }
@media (prefers-reduced-motion: reduce) { .aui121 * { animation: none !important; transition-duration: 0s !important } }`;

export type PresenceState = "editing" | "viewing" | "idle";

export interface PresencePerson {
  id: string;
  name: string;
  src?: string;
  state: PresenceState;
  /** Where they are, e.g. "Pricing table". Shown in the list and the follow chip. */
  where?: string;
}

export interface PresenceAvatarsProps {
  people: PresencePerson[];
  /** Faces shown before the rest fold into "+N". */
  max?: number;
  /** The id of the person following someone, if any. */
  following?: string | null;
  /** Click a face to follow that person's cursor; click again or Stop to stop. */
  onFollow?: (id: string | null) => void;
  /** Hides the "N here" summary next to the faces. */
  hideSummary?: boolean;
  className?: string;
}

const WORD: Record<PresenceState, string> = { editing: "Editing", viewing: "Viewing", idle: "Away" };

function Face({ p, size = 32 }: { p: PresencePerson; size?: number }) {
  const [broken, setBroken] = useState(false);
  return (
    <span
      className={cx("flex select-none items-center justify-center overflow-hidden rounded-full text-[11px] font-medium", !(p.src && !broken) && avatarFill(p.name), p.state === "idle" && "opacity-55")}
      style={{ width: size, height: size }}
    >
      {p.src && !broken ? <img src={p.src} alt="" width={size} height={size} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover" /> : initials(p.name)}
    </span>
  );
}

/** A tiny badge on the face: a pencil while editing, a moon while away. Never colour alone. */
function Mark({ state }: { state: PresenceState }) {
  if (state === "viewing") return null;
  return (
    <span aria-hidden className={cx("absolute -bottom-0.5 -right-0.5 grid h-[15px] w-[15px] place-items-center rounded-full shadow-[0_0_0_2px_var(--color-paper)]", state === "editing" ? "bg-brand text-on-brand" : "bg-paper-2 text-ink-2")}>
      <svg viewBox="0 0 16 16" className="h-[9px] w-[9px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={state === "editing" ? "M10.5 3.5l2 2L6 12H4v-2z" : "M12.5 9.5A5 5 0 1 1 6.5 3.5a4 4 0 0 0 6 6Z"} />
      </svg>
    </span>
  );
}

/**
 * Who is in this document right now. Editors get a blue ring and a pencil, people away fade and get a moon.
 * Faces slide in as people join and fade as they leave. Click a face to follow that person, and "+N" opens
 * everyone with where they are.
 */
export function PresenceAvatars({ people, max = 4, following = null, onFollow, hideSummary, className }: PresenceAvatarsProps) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // Keep people who just left for a moment so they can fade out.
  const [prev, setPrev] = useState(people);
  const [gone, setGone] = useState<PresencePerson[]>([]);
  if (prev !== people) {
    const ids = new Set(people.map((p) => p.id));
    setGone((g) => [...g.filter((x) => !ids.has(x.id)), ...prev.filter((p) => !ids.has(p.id))]);
    setPrev(people);
  }
  useEffect(() => {
    if (!gone.length) return;
    const t = setTimeout(() => setGone([]), 260);
    return () => clearTimeout(t);
  }, [gone]);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  // Editors first, then viewers, then people away.
  const order = { editing: 0, viewing: 1, idle: 2 };
  const sorted = [...people].sort((a, b) => order[a.state] - order[b.state]);
  const shown = sorted.length - max === 1 ? sorted : sorted.slice(0, max);
  const rest = sorted.length - shown.length;
  const editors = people.filter((p) => p.state === "editing");
  const followed = people.find((p) => p.id === following);

  const summary = !people.length
    ? "Only you"
    : editors.length
      ? `${editors[0].name.split(" ")[0]}${editors.length > 1 ? ` and ${editors.length - 1} more` : ""} editing`
      : `${people.length} viewing`;

  return (
    <div ref={root} className={cx("aui121 relative inline-flex flex-wrap items-center gap-x-3 gap-y-2", className)}>
      <style href="asta-avatar-group-aui-121" precedence="asta">{CSS}</style>
      <ul aria-label={`${people.length} ${people.length === 1 ? "person" : "people"} here`} className="flex items-center">
        {shown.map((p, i) => {
          const on = following === p.id;
          return (
            <li key={p.id} className={cx("relative", i > 0 && "-ml-2")} style={{ zIndex: shown.length - i, animation: "aui121-join .4s cubic-bezier(.16,1,.3,1) both" }}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${p.name}, ${WORD[p.state].toLowerCase()}${p.where ? ` in ${p.where}` : ""}. ${on ? "Stop following" : "Follow"}`}
                title={`${p.name} · ${WORD[p.state]}`}
                onClick={() => onFollow?.(on ? null : p.id)}
                className={cx(
                  "relative block rounded-full outline-none transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
                  p.state === "editing" ? "shadow-[0_0_0_2px_var(--color-paper),0_0_0_3.5px_var(--color-brand)]" : "shadow-[0_0_0_2px_var(--color-paper)]",
                  on && "-translate-y-0.5",
                )}
              >
                <Face p={p} />
                <Mark state={p.state} />
              </button>
            </li>
          );
        })}
        {gone.map((p) => (
          <li key={`gone-${p.id}`} aria-hidden className="relative -ml-2" style={{ animation: "aui121-leave .25s cubic-bezier(.16,1,.3,1) both" }}>
            <span className="block rounded-full shadow-[0_0_0_2px_var(--color-paper)]">
              <Face p={p} />
            </span>
          </li>
        ))}
        {rest > 0 && (
          <li className="relative -ml-2">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`${uid}-list`}
              aria-label={`Show everyone, ${rest} more`}
              onClick={() => setOpen((o) => !o)}
              className="grid h-8 min-w-8 place-items-center rounded-full bg-paper-2 px-1.5 text-[11px] font-medium tabular-nums text-ink-2 shadow-[0_0_0_2px_var(--color-paper),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] outline-none transition-[color,background-color,transform] duration-150 hover:bg-paper hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.96] aria-expanded:bg-paper aria-expanded:text-ink"
            >
              +{rest}
            </button>
          </li>
        )}
      </ul>

      {!hideSummary && (
        <p className="text-[12px] text-mute" aria-live="polite">
          {summary}
        </p>
      )}

      {followed && (
        <span className="inline-flex h-7 items-center gap-1.5 rounded-[7px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] pl-2.5 pr-1 text-[12px] font-medium text-brand">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
          Following {followed.name.split(" ")[0]}
          <button type="button" onClick={() => onFollow?.(null)} className="h-5 rounded-[5px] bg-paper px-1.5 text-[11.5px] font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] outline-none transition-[transform] duration-150 active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50">
            Stop
          </button>
        </span>
      )}

      {open && (
        <div
          id={`${uid}-list`}
          className="absolute left-0 top-full z-20 mt-2 w-[min(288px,calc(100vw-40px))] rounded-[12px] bg-paper p-1.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]"
          style={{ animation: "aui121-pop .2s cubic-bezier(.16,1,.3,1) both", transformOrigin: "top left" }}
        >
          <p className="px-2 pb-1.5 pt-1.5 text-[12px] font-medium tabular-nums text-mute">{people.length} in this document</p>
          <ul className="max-h-[240px] overflow-y-auto overscroll-contain">
            {sorted.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={following === p.id}
                  onClick={() => {
                    onFollow?.(following === p.id ? null : p.id);
                    setOpen(false);
                  }}
                  className="flex min-h-11 w-full items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:bg-paper-2"
                >
                  <span className="relative">
                    <Face p={p} size={28} />
                    <Mark state={p.state} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium tracking-[-0.01em] text-ink">{p.name}</span>
                    <span className="block truncate text-[12px] text-mute">
                      {WORD[p.state]}
                      {p.where && ` · ${p.where}`}
                    </span>
                  </span>
                  {following === p.id && <span className="rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">Following</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default PresenceAvatars;
