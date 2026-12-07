"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";

export interface CookieDetail {
  name: string;
  provider: string;
  purpose: string;
  /** e.g. "1 year", "Session". */
  expires: string;
}

export interface PreferenceCategory {
  id: string;
  label: string;
  description: string;
  /** Locked on, shown with "Always on". */
  required?: boolean;
  cookies: CookieDetail[];
}

export type CookiePreferences = Record<string, boolean>;

export interface CookiePreferenceCenterProps {
  categories?: PreferenceCategory[];
  /** Saved choice. Required categories are forced on. */
  value?: CookiePreferences;
  /** Save. Resolve when stored, throw to show an error. */
  onSave?: (prefs: CookiePreferences) => Promise<void> | void;
  /** When the choice was last saved, already formatted, e.g. "3 Dec 2026, 14:20". */
  savedAt?: string;
  title?: string;
  className?: string;
}

const CATS: PreferenceCategory[] = [
  {
    id: "necessary",
    label: "Strictly necessary",
    description: "Keep you signed in, protect forms and remember this choice.",
    required: true,
    cookies: [
      { name: "asta_session", provider: "astabyte.com", purpose: "Keeps you signed in", expires: "Session" },
      { name: "asta_csrf", provider: "astabyte.com", purpose: "Blocks forged form posts", expires: "Session" },
      { name: "asta_consent", provider: "astabyte.com", purpose: "Stores this choice", expires: "1 year" },
    ],
  },
  {
    id: "preferences",
    label: "Preferences",
    description: "Remember your language, theme and the last workspace you opened.",
    cookies: [{ name: "asta_prefs", provider: "astabyte.com", purpose: "Language and theme", expires: "1 year" }],
  },
  {
    id: "analytics",
    label: "Analytics",
    description: "Count page views without a cookie profile. Helps us fix slow pages.",
    cookies: [
      { name: "asta_pv", provider: "astabyte.com", purpose: "Counts a visit once a day", expires: "24 hours" },
      { name: "asta_perf", provider: "astabyte.com", purpose: "Measures page speed", expires: "30 days" },
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Tell us which campaign brought you here. Never sold or shared for ads.",
    cookies: [{ name: "asta_ref", provider: "astabyte.com", purpose: "Remembers the campaign link", expires: "90 days" }],
  },
];

const withRequired = (cats: PreferenceCategory[], v: CookiePreferences) => Object.fromEntries(cats.map((c) => [c.id, c.required ? true : !!v[c.id]]));
const same = (a: CookiePreferences, b: CookiePreferences) => Object.keys(a).every((k) => a[k] === b[k]);

/**
 * aui-190 · A full cookie settings page rather than a banner: a switch per category with "Always on" for the
 * required one, a table of the actual cookies behind each, an unsaved-changes bar, and one Save button with
 * success and error states. For a privacy page or account settings.
 */
export function CookiePreferenceCenter({ categories = CATS, value = { preferences: true }, onSave, savedAt = "3 Dec 2026, 14:20", title = "Cookie preferences", className }: CookiePreferenceCenterProps) {
  const uid = useId();
  const [saved, setSaved] = useState(() => withRequired(categories, value));
  const [draft, setDraft] = useState(saved);
  const [open, setOpen] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "done" | "fail">("idle");
  const [stamp, setStamp] = useState(savedAt);
  const dirty = !same(draft, saved);

  const toggle = (id: string) => {
    setDraft((d) => ({ ...d, [id]: !d[id] }));
    setState("idle");
  };
  const save = async (next = draft) => {
    setState("busy");
    try {
      await onSave?.(next);
      setSaved(next);
      setDraft(next);
      setState("done");
      setStamp("just now");
    } catch {
      setState("fail");
    }
  };

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "w-full max-w-[640px] rounded-[14px] bg-paper",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <header className="px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
        <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
          {title}
        </h3>
        <p className="mt-1 text-pretty text-[13px] text-mute">Choose what this browser may store. Changes apply from the next page you open.</p>
      </header>

      <ul className="mx-5 divide-y divide-line sm:mx-6">
        {categories.map((c) => {
          const on = !!draft[c.id];
          const expanded = open === c.id;
          return (
            <li key={c.id} className="py-4">
              <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1">
                  <p id={`${uid}-${c.id}`} className="text-[14px] font-medium tracking-[-0.01em] text-ink">
                    {c.label}
                  </p>
                  <p id={`${uid}-${c.id}-d`} className="mt-0.5 text-pretty text-[13px] leading-relaxed text-ink-2">
                    {c.description}
                  </p>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`${uid}-${c.id}-l`}
                    onClick={() => setOpen(expanded ? null : c.id)}
                    className="-ml-1.5 mt-1.5 inline-flex h-7 items-center gap-1 rounded-[6px] px-1.5 text-[12px] font-medium tabular-nums text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2/70 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
                  >
                    {expanded ? "Hide" : "Show"} {c.cookies.length} {c.cookies.length === 1 ? "cookie" : "cookies"}
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform duration-300" style={{ transform: expanded ? "rotate(180deg)" : "none", transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                </div>
                {c.required ? (
                  <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M4.5 7.5V5.5a3.5 3.5 0 0 1 7 0v2M3.5 7.5h9v6h-9z" />
                    </svg>
                    Always on
                  </span>
                ) : (
                  <span className="mt-0.5 flex shrink-0 items-center gap-2">
                    <span aria-hidden className="w-6 text-right text-[12px] text-mute">
                      {on ? "On" : "Off"}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-labelledby={`${uid}-${c.id}`}
                      aria-describedby={`${uid}-${c.id}-d`}
                      disabled={state === "busy"}
                      onClick={() => toggle(c.id)}
                      className={cx(
                        "relative h-6 w-10 rounded-full outline-none transition-[background-color] duration-200 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45",
                        on ? "bg-brand shadow-[inset_0_1px_2px_rgb(0_0_0/0.15)]" : "bg-[color-mix(in_srgb,var(--color-ink)_16%,transparent)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)]",
                      )}
                    >
                      <span aria-hidden className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-paper shadow-[0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.2),0_2px_6px_-2px_rgb(0_0_0/0.15)] transition-transform duration-300 motion-reduce:transition-none" style={{ transform: on ? "translateX(16px)" : "none", transitionTimingFunction: EASE }} />
                    </button>
                  </span>
                )}
              </div>

              <div id={`${uid}-${c.id}-l`} hidden={!expanded} className="mt-3 overflow-x-auto overscroll-x-contain rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <table className="w-full min-w-[440px] text-left text-[12.5px]">
                  <caption className="sr-only">Cookies used for {c.label}</caption>
                  <thead>
                    <tr className="text-mute">
                      <th scope="col" className="px-3 py-2.5 text-[12px] font-medium">Name</th>
                      <th scope="col" className="px-3 py-2.5 text-[12px] font-medium">Purpose</th>
                      <th scope="col" className="px-3 py-2.5 text-[12px] font-medium">Set by</th>
                      <th scope="col" className="px-3 py-2.5 text-[12px] text-right font-medium">Expires</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.cookies.map((k) => (
                      <tr key={k.name} className="border-t border-[color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[12px] text-ink">{k.name}</td>
                        <td className="px-3 py-2.5 text-ink-2">{k.purpose}</td>
                        <td className="px-3 py-2.5 text-ink-2">{k.provider}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-ink-2">{k.expires}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </li>
          );
        })}
      </ul>

      <footer className="flex flex-col gap-3 rounded-b-[14px] border-t border-line bg-[color-mix(in_srgb,var(--color-paper-2)_50%,var(--color-paper))] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <p aria-live="polite" className="min-w-0 flex-1 text-pretty text-[12.5px]">
          {state === "fail" ? (
            <span className="text-ink">
              <span className="font-medium">Not saved.</span> Your browser blocked storage. Allow cookies for this site and save again.
            </span>
          ) : state === "done" ? (
            <span className="inline-flex items-center gap-1.5 text-ink">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m4 12 5.5 5.5L20 7" />
              </svg>
              Saved. Your choices apply on the next page load.
            </span>
          ) : dirty ? (
            <span className="inline-flex items-center gap-1.5 text-ink">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
              Unsaved changes
            </span>
          ) : (
            <span className="text-mute">Last saved {stamp}</span>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" disabled={state === "busy"} onClick={() => save(withRequired(categories, {}))}>
            Reject optional
          </Button>
          <Button variant="solid" size="sm" disabled={!dirty} loading={state === "busy"} onClick={() => save()}>
            Save preferences
          </Button>
        </div>
      </footer>
    </section>
  );
}

export default CookiePreferenceCenter;
