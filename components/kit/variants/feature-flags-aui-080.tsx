"use client";

import { useId, useState } from "react";
import { Switch } from "@/components/kit/switch";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface BetaFeature {
  id: string;
  name: string;
  description: string;
  /** How finished it is. Shown as a word next to the name. */
  stage?: "Alpha" | "Beta" | "Early access";
  /** Only workspace admins can turn it on. */
  adminOnly?: boolean;
  /** Where "Send feedback" goes once it is on. */
  feedbackHref?: string;
}

export interface BetaOptInProps {
  features?: BetaFeature[];
  /** Ids that are on (controlled). */
  value?: string[];
  defaultValue?: string[];
  /** Called per switch. Return a promise to save; reject to flip it back with a message. */
  onToggle?: (id: string, on: boolean) => void | Promise<void>;
  /** Whether the viewer is an admin. Admin-only features are locked otherwise. */
  isAdmin?: boolean;
  title?: string;
  className?: string;
}

const EASE = "cubic-bezier(.16,1,.3,1)";
const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const HAIR = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";
const BADGE = "inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium";
const BRAND_SOFT = "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand";
const STAGE: Record<NonNullable<BetaFeature["stage"]>, string> = {
  Alpha: "bg-ink text-paper",
  Beta: BRAND_SOFT,
  "Early access": `bg-paper-2 text-ink-2 ${HAIR}`,
};
const CSS = `
@keyframes aui080-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui080-row { animation: none !important } }
`;
const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={cx("h-4 w-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const FEATURES: BetaFeature[] = [
  { id: "ai-summary", name: "Thread summaries", description: "A three-line summary at the top of long comment threads.", stage: "Beta", feedbackHref: "#" },
  { id: "split-view", name: "Split view", description: "Open two documents side by side in one tab.", stage: "Early access", feedbackHref: "#" },
  { id: "offline", name: "Offline editing", description: "Keep writing without a connection. Changes sync when you're back.", stage: "Alpha", feedbackHref: "#" },
  { id: "sso-groups", name: "SSO group sync", description: "Map identity provider groups to workspace roles.", stage: "Beta", adminOnly: true },
];

/**
 * aui-080 · A labs page where people opt into unfinished features themselves. Each row says how finished the
 * feature is, saves on toggle, flips back with a reason when saving fails, and offers feedback once it's on.
 */
export function BetaOptIn({
  features = FEATURES,
  value,
  defaultValue = ["ai-summary"],
  onToggle,
  isAdmin = false,
  title = "Labs",
  className,
}: BetaOptInProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue);
  const [saving, setSaving] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const on = value ?? inner;

  const toggle = async (id: string, next: boolean) => {
    const prev = on;
    const nextList = next ? [...on, id] : on.filter((x) => x !== id);
    if (value === undefined) setInner(nextList);
    setErrors((e) => ({ ...e, [id]: "" }));
    setSaving(id);
    try {
      await onToggle?.(id, next);
    } catch {
      if (value === undefined) setInner(prev);
      setErrors((e) => ({ ...e, [id]: `Couldn't turn it ${next ? "on" : "off"}. Check your connection and try again.` }));
    } finally {
      setSaving(null);
    }
  };

  const count = features.filter((f) => on.includes(f.id)).length;

  return (
    <section aria-labelledby={`${uid}-t`} className={cx("w-full max-w-[540px] text-ink", CARD, className)}>
      <style href="asta-aui080" precedence="asta">
        {CSS}
      </style>
      <header className="flex items-start justify-between gap-4 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink", HAIR)}>
            <Icon d="M6 2h4M6.5 2v4L3 12.5A1 1 0 0 0 3.9 14h8.2a1 1 0 0 0 .9-1.5L9.5 6V2M4.6 10h6.8" />
          </span>
          <div className="min-w-0">
            <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em]">
              {title}
            </h3>
            <p className="mt-0.5 text-pretty text-[13px] text-mute">Try features before they ship. Turn them off any time.</p>
          </div>
        </div>
        <span className={cx(BADGE, "mt-0.5 shrink-0 tabular-nums", count ? BRAND_SOFT : cx("bg-paper-2 text-ink-2", HAIR))}>
          {count} of {features.length} on
        </span>
      </header>

      {features.length === 0 ? (
        <div className="mx-4 mb-4 rounded-[10px] bg-paper-2 px-6 py-10 text-center shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:mx-5 sm:mb-5">
          <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">Nothing to try right now</p>
          <p className="mt-1 text-[13px] text-mute">New features show up here first.</p>
        </div>
      ) : (
        <ul className="space-y-1 px-2 pb-2 sm:px-3 sm:pb-3">
          {features.map((f, i) => {
            const isOn = on.includes(f.id);
            const locked = f.adminOnly && !isAdmin;
            const err = errors[f.id];
            return (
              <li
                key={f.id}
                className={cx("aui080-row flex gap-4 rounded-[10px] px-3 py-3.5 transition-[background-color] duration-150", isOn ? "bg-paper-2/70" : "hover:bg-paper-2/50")}
                style={{ animation: `aui080-in .4s ${EASE} ${40 + i * 40}ms both` }}
              >
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span id={`${uid}-${f.id}`} className="text-[14px] font-medium tracking-[-0.01em]">
                      {f.name}
                    </span>
                    {f.stage && <span className={cx(BADGE, STAGE[f.stage])}>{f.stage}</span>}
                  </p>
                  <p id={`${uid}-${f.id}-d`} className="mt-0.5 text-pretty text-[13px] leading-relaxed text-ink-2">
                    {f.description}
                  </p>
                  {locked && (
                    <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-mute">
                      <Icon d="M4 7.2h8v6.3H4zM5.6 7.2V5.2a2.4 2.4 0 0 1 4.8 0v2" className="h-3.5 w-3.5" />
                      Only workspace admins can turn this on.
                    </p>
                  )}
                  {isOn && f.feedbackHref && !err && (
                    <a
                      href={f.feedbackHref}
                      className="group mt-2 inline-flex items-center gap-1 rounded-[4px] text-[12.5px] font-medium text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                    >
                      Send feedback
                      <Icon d="m6 4 4 4-4 4" className="h-3.5 w-3.5 transition-[transform] duration-200 group-hover:translate-x-0.5" />
                    </a>
                  )}
                  {err && (
                    <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12.5px] font-medium text-ink">
                      <Icon d="M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 5.5v3M8 10.6h.01" className="mt-px h-3.5 w-3.5" />
                      {err}
                    </p>
                  )}
                </div>
                <div className="flex w-12 shrink-0 flex-col items-end gap-1.5 pt-0.5">
                  <Switch
                    checked={isOn}
                    disabled={locked || saving === f.id}
                    onCheckedChange={(v) => toggle(f.id, v)}
                    aria-label={`${f.name}${locked ? ", admins only" : ""}`}
                  />
                  <span className={cx("text-[11.5px] tabular-nums", isOn && saving !== f.id ? "font-medium text-brand" : "text-mute")} aria-live="polite">
                    {saving === f.id ? "Saving…" : isOn ? "On" : "Off"}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default BetaOptIn;
