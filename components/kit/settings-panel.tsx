"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";
import { Field, fieldInputClass } from "@/components/kit/field";
import { Input } from "@/components/kit/input";
import { Switch } from "@/components/kit/switch";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const RING = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const EASE = "ease-[cubic-bezier(.16,1,.3,1)]";
const SPRING = "linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938,1.077 20.4%,1.121 22.5%,1.149 25.5%,1.163,1.154 34.6%,1.017 52.2%,.993 62.5%,.998 85%,1)";
const KEYFRAMES = `@keyframes asta-settings-tick { from { stroke-dashoffset: 1 } }
@media (prefers-reduced-motion: reduce) { .asta-settings-a { animation: none !important; transition: none !important } }`;

export interface Settings {
  name: string;
  email: string;
  notify: { product: boolean; mentions: boolean; digest: boolean };
  theme: "light" | "dark" | "system";
  language: string;
}

/* ---------- small private pieces ---------- */

const THEMES: { value: Settings["theme"]; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

/** A tiny window in the given theme. These colours are the preview itself, so they don't follow the page theme. */
function MiniUI({ dark, className }: { dark?: boolean; className?: string }) {
  const bar = dark ? "bg-white/22" : "bg-black/14";
  return (
    <span className={cx("absolute inset-0 flex flex-col p-2 pb-0", dark ? "bg-[#101113]" : "bg-[#ececea]", className)}>
      <span className={cx("flex flex-1 flex-col gap-1 rounded-t-md p-1.5", dark ? "bg-[#1d1e21]" : "bg-white")}>
        <span className={cx("h-1 w-2/5 rounded-full", bar)} />
        <span className={cx("h-1 w-3/4 rounded-full", bar)} />
        <span className="mt-0.5 h-2 w-1/3 rounded-[3px] bg-brand" />
      </span>
    </span>
  );
}

function ThemePicker({ value, onChange }: { value: Settings["theme"]; onChange: (v: Settings["theme"]) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (d: number) => {
    const i = (THEMES.findIndex((t) => t.value === value) + d + THEMES.length) % THEMES.length;
    onChange(THEMES[i].value);
    refs.current[i]?.focus();
  };
  return (
    <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-2.5">
      {THEMES.map((t, i) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") move(1);
              else if (e.key === "ArrowLeft" || e.key === "ArrowUp") move(-1);
              else return;
              e.preventDefault();
            }}
            className={cx(
              "flex flex-col items-start gap-2 rounded-[12px] p-1.5 pb-2.5 text-left outline-none transition-[box-shadow,background-color] duration-200 focus-visible:ring-2 focus-visible:ring-brand/50",
              on ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] shadow-[inset_0_0_0_1.5px_var(--color-brand)]" : `${RING} hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]`,
            )}
          >
            <span aria-hidden className="relative h-14 w-full overflow-hidden rounded-[7px] shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
              <MiniUI dark={t.value === "dark"} />
              {t.value === "system" && <MiniUI dark className="[clip-path:polygon(62%_0,100%_0,100%_100%,38%_100%)]" />}
            </span>
            <span className="flex w-full items-center justify-between px-1 text-[13px] font-medium text-ink">
              {t.label}
              <span className={cx("grid h-4 w-4 place-items-center rounded-full transition-[background-color,box-shadow] duration-200", on ? "bg-brand" : RING)}>
                <span className={cx("h-1.5 w-1.5 rounded-full bg-on-brand transition-[transform,opacity] duration-200", EASE, on ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-6 first:pt-0">
      <h4 className="mb-4 text-[15px] font-medium tracking-[-0.01em] text-ink">{title}</h4>
      {children}
    </section>
  );
}

const NOTIFY = [
  ["product", "Product updates", "New features, once a month."],
  ["mentions", "Mentions", "When someone tags you in a comment."],
  ["digest", "Weekly digest", "A summary every Monday morning."],
] as const;

/* ---------- the panel ---------- */

export interface SettingsPanelHandle {
  /** Returns false (and nudges the save bar) when there are unsaved changes. */
  requestLeave: () => boolean;
}

export interface SettingsPanelProps {
  initial: Settings;
  /** Persist the settings; the bar shows a spinner until it resolves. */
  onSave?: (s: Settings) => Promise<void>;
  languages?: string[];
  className?: string;
}

/**
 * A settings form whose save bar slides up as soon as anything differs from the saved values. Reset puts
 * everything back; Save shows progress, then "Saved", then the bar slides away. `requestLeave()` (via ref)
 * shakes the bar when there are unsaved changes.
 */
export const SettingsPanel = forwardRef<SettingsPanelHandle, SettingsPanelProps>(function SettingsPanel(
  { initial, onSave, languages = ["English", "Bahasa Indonesia", "Deutsch", "日本語"], className },
  ref,
) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const bar = useRef<HTMLDivElement>(null);
  const langId = useId();

  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const showBar = dirty || status !== "idle";
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);

  const nudge = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    bar.current?.animate(
      [{ transform: "none" }, { transform: "translateX(-8px)" }, { transform: "translateX(7px)" }, { transform: "translateX(-4px)" }, { transform: "translateX(2px)" }, { transform: "none" }],
      { duration: 450, easing: "cubic-bezier(.16,1,.3,1)" },
    );
  };
  useImperativeHandle(ref, () => ({
    requestLeave: () => {
      if (dirtyRef.current) nudge();
      return !dirtyRef.current;
    },
  }));

  useEffect(() => {
    if (status !== "saved") return;
    const t = setTimeout(() => setStatus("idle"), 1400);
    return () => clearTimeout(t);
  }, [status]);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    if (status === "saved") setStatus("idle");
  };

  const save = async () => {
    setStatus("saving");
    await (onSave?.(draft) ?? new Promise((r) => setTimeout(r, 900)));
    setSaved(draft);
    setStatus("saved");
  };

  return (
    <div
      className={cx(
        "relative w-full max-w-[520px] overflow-hidden rounded-xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]",
        className,
      )}
    >
      <style href="asta-settings" precedence="asta">{KEYFRAMES}</style>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (dirty) save();
        }}
      >
        <div className="max-h-[640px] overflow-y-auto overscroll-contain px-5 pb-20 pt-5 sm:px-6 [&>section+section]:shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
          <Section title="Profile">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Display name">
                <Input name="name" value={draft.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
              </Field>
              <Field label="Email">
                <Input name="email" type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} />
              </Field>
            </div>
          </Section>
          <Section title="Notifications">
            <div className="flex flex-col gap-4">
              {NOTIFY.map(([key, label, hint]) => (
                <Switch key={key} label={label} description={hint} checked={draft.notify[key]} onCheckedChange={(v) => set("notify", { ...draft.notify, [key]: v })} />
              ))}
            </div>
          </Section>
          <Section title="Appearance">
            <ThemePicker value={draft.theme} onChange={(v) => set("theme", v)} />
            <div className="mt-4 flex items-center justify-between gap-4">
              <label htmlFor={langId} className="text-[14px] font-medium text-ink">
                Language
              </label>
              <div className="relative">
                <select
                  id={langId}
                  name="language"
                  value={draft.language}
                  onChange={(e) => set("language", e.target.value)}
                  className={cx(fieldInputClass, "cursor-pointer appearance-none pr-9")}
                >
                  {languages.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
                <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
          </Section>
        </div>

        {/* Save bar: springs up while there are changes, and drops away quicker. */}
        <div
          className="asta-settings-a pointer-events-none absolute inset-x-3 bottom-3"
          style={{
            transform: showBar ? "none" : "translateY(calc(100% + 20px))",
            opacity: showBar ? 1 : 0,
            transition: showBar ? `transform .6s ${SPRING}, opacity .12s` : "transform .22s cubic-bezier(.16,1,.3,1), opacity .16s",
          }}
          aria-hidden={!showBar}
        >
          <div
            ref={bar}
            role="region"
            aria-label="Unsaved changes"
            className={cx(
              "flex h-13 items-center gap-2 rounded-[12px] bg-[color-mix(in_srgb,var(--color-ink)_5%,var(--color-paper))] pl-4 pr-2.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_2px_6px_rgb(0_0_0/0.08),0_18px_40px_-14px_rgb(0_0_0/0.35)]",
              showBar && "pointer-events-auto",
            )}
          >
            <span className="flex min-w-0 flex-1 items-center gap-2 text-[13.5px] font-medium" aria-live="polite">
              {status === "saved" ? (
                <>
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
                    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} className="asta-settings-a animate-[asta-settings-tick_.4s_cubic-bezier(.16,1,.3,1)_.08s_both]" />
                    </svg>
                  </span>
                  Saved
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  <span className="truncate">Unsaved changes</span>
                </>
              )}
            </span>
            {status !== "saved" && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  tabIndex={showBar ? 0 : -1}
                  disabled={status === "saving"}
                  onClick={() => setDraft(saved)}
                >
                  Reset
                </Button>
                <Button type="submit" variant="accent" size="sm" tabIndex={showBar ? 0 : -1} loading={status === "saving"}>
                  Save
                </Button>
              </>
            )}
          </div>
        </div>
      </form>
    </div>
  );
});

export default SettingsPanel;
