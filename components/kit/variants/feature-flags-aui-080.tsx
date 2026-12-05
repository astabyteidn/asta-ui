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
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "w-full max-w-[560px] rounded-[14px] bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]",
        className,
      )}
    >
      <header className="flex items-end justify-between gap-4 border-b border-line p-5">
        <div>
          <h3 id={`${uid}-t`} className="text-[16px] font-medium tracking-[-0.015em]">
            {title}
          </h3>
          <p className="mt-1 text-[13px] text-ink-2">Try features before they ship. Turn them off any time.</p>
        </div>
        <span className="shrink-0 text-[12.5px] tabular-nums text-mute">
          {count} of {features.length} on
        </span>
      </header>

      {features.length === 0 ? (
        <p className="p-8 text-center text-[13px] text-mute">No features to try right now. New ones show up here first.</p>
      ) : (
        <ul className="divide-y divide-line">
          {features.map((f) => {
            const isOn = on.includes(f.id);
            const locked = f.adminOnly && !isAdmin;
            const err = errors[f.id];
            return (
              <li key={f.id} className="flex gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span id={`${uid}-${f.id}`} className="text-[14px] font-medium">
                      {f.name}
                    </span>
                    {f.stage && (
                      <span
                        className={cx(
                          "rounded-[5px] px-1.5 py-px text-[11px] font-medium",
                          f.stage === "Alpha" ? "bg-ink text-paper" : f.stage === "Beta" ? "bg-brand/10 text-brand" : "bg-paper-2 text-ink-2",
                        )}
                      >
                        {f.stage}
                      </span>
                    )}
                  </p>
                  <p id={`${uid}-${f.id}-d`} className="mt-1 text-[13px] leading-relaxed text-ink-2">
                    {f.description}
                  </p>
                  {locked && (
                    <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-mute">
                      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                        <rect x="3" y="7" width="10" height="7" rx="1.5" />
                        <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
                      </svg>
                      Only workspace admins can turn this on.
                    </p>
                  )}
                  {isOn && f.feedbackHref && !err && (
                    <a
                      href={f.feedbackHref}
                      className="mt-2 inline-block rounded-[4px] text-[12.5px] font-medium text-brand underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50"
                    >
                      Send feedback
                    </a>
                  )}
                  {err && (
                    <p role="alert" className="mt-2 text-[12.5px] font-medium text-ink">
                      <span aria-hidden>! </span>
                      {err}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
                  <Switch
                    checked={isOn}
                    disabled={locked || saving === f.id}
                    onCheckedChange={(v) => toggle(f.id, v)}
                    aria-label={`${f.name}${locked ? ", admins only" : ""}`}
                  />
                  <span className="text-[11.5px] text-mute" aria-live="polite">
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
