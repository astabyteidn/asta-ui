"use client";

import { useEffect, useId, useRef, useState } from "react";
import { avatarFill, initials } from "@/components/kit/avatar";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui221-in { from { opacity: 0; transform: translateY(-4px) } }
@keyframes aui221-seat { from { opacity: 0; transform: scaleY(.6) } }
@keyframes aui221-spin { to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: reduce) { .aui221 * { animation: none !important; transition-duration: 0s !important } }`;

export interface SeatMember {
  name: string;
  /** e.g. "Owner", "Admin", "Member". */
  role?: string;
}

export interface TeamSeatsProps {
  members?: SeatMember[];
  /** Invites sent but not accepted. They hold a seat. */
  pending?: number;
  /** Seats on the plan. */
  seats?: number;
  /** Price of one seat per month. */
  seatPrice?: number;
  formatPrice?: (n: number) => string;
  /** Most seats the stepper allows. */
  maxSeats?: number;
  /** Save a new seat count. Reject with an Error to show its message. */
  onSeatsChange?: (seats: number) => Promise<void> | void;
  inviteUrl?: string;
  /** Make a new link. The old one stops working. Resolve with the new URL. */
  onResetLink?: () => Promise<string> | string;
  /** How long a link stays valid. */
  expiry?: string;
  onExpiryChange?: (v: string) => void;
  className?: string;
}

const MEMBERS: SeatMember[] = [
  { name: "Nadia Halim", role: "Owner" },
  { name: "Rani Putri", role: "Admin" },
  { name: "Dimas Arya" },
  { name: "Bayu Pratama" },
  { name: "Sekar Ayu" },
  { name: "Galih Saputra" },
];
const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const Icon = ({ d, className = "h-3.5 w-3.5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const COPY = "M9 9h11v11H9zM5 15H4V4h11v1";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const LINK = "M10 14l4-4M9 6.5l1.5-1.5a4 4 0 0 1 5.5 5.5L14.5 12M15 17.5 13.5 19A4 4 0 0 1 8 13.5L9.5 12";
const WARN = "M12 8v5M12 16.5h.01M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z";

const BTN =
  "inline-flex h-8 shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13px] font-medium outline-none transition-[background-color,color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-45";
const OUTLINE = `${BTN} bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] hover:bg-paper-2`;
const SOLID = `${BTN} bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]`;
const GHOST = `${BTN} text-ink-2 hover:bg-paper-2 hover:text-ink`;

const Spin = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden style={{ animation: "aui221-spin .8s linear infinite" }}>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" />
    <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Seats at a glance: one cell per seat (filled for members, outlined for pending invites, empty for free), the
 * faces of who holds them, and a shareable invite link with copy, expiry and reset. When every seat is taken the
 * link turns off and a stepper adds seats with the new monthly total before you save.
 */
export function TeamSeats({
  members = MEMBERS,
  pending = 2,
  seats: seatsProp = 8,
  seatPrice = 75000,
  formatPrice = rupiah,
  maxSeats = 50,
  onSeatsChange,
  inviteUrl = "https://astabyte.com/join/k7Qm-29xa",
  onResetLink,
  expiry: expiryProp,
  onExpiryChange,
  className,
}: TeamSeatsProps) {
  const id = useId();
  const [seats, setSeats] = useState(seatsProp);
  const [draft, setDraft] = useState(seatsProp);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState(inviteUrl);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [expiryInner, setExpiryInner] = useState("7 days");
  const expiry = expiryProp ?? expiryInner;
  const [note, setNote] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const used = members.length + pending;
  const full = used >= seats;
  const minSeats = Math.max(1, used);
  const delta = draft - seats;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setNote("Invite link copied.");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setNote("Copy didn't work. Select the link and copy it by hand.");
    }
  };
  const reset = async () => {
    setResetting(true);
    try {
      const next = await (onResetLink ?? (() => new Promise<string>((r) => setTimeout(() => r(`https://astabyte.com/join/${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 6)}`), 700))))();
      if (!alive.current) return;
      setUrl(next);
      setConfirm(false);
      setNote("New link made. The old one no longer works.");
    } finally {
      if (alive.current) setResetting(false);
    }
  };
  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await (onSeatsChange ?? (() => new Promise<void>((r) => setTimeout(r, 800))))(draft);
      if (!alive.current) return;
      setSeats(draft);
      setNote(`Seats updated to ${draft}.`);
    } catch (e) {
      if (alive.current) setError(e instanceof Error && e.message ? e.message : "Seats weren't updated. Try again.");
    } finally {
      if (alive.current) setSaving(false);
    }
  };

  return (
    <section aria-labelledby={`${id}-t`} className={cx("aui221 w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]", className)}>
      <style href="asta-team-members-aui-221" precedence="asta">{CSS}</style>
      <div className="p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 id={`${id}-t`} className="text-[15px] font-medium tracking-[-0.01em] text-ink">
            Seats
          </h3>
          <p className="text-[13px] tabular-nums text-ink-2">
            <span className="font-medium text-ink">{used}</span> of {seats} used
          </p>
        </div>

        <div role="img" aria-label={`${members.length} members, ${pending} pending invites, ${Math.max(0, seats - used)} free seats`} className="mt-3 flex gap-1">
          {Array.from({ length: Math.max(seats, used) }, (_, i) => (
            <span
              key={i}
              className={cx(
                "h-2.5 flex-1 origin-bottom rounded-[3px]",
                i < members.length ? "bg-ink" : i < used ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
              )}
              style={{ animation: `aui221-seat .35s cubic-bezier(.16,1,.3,1) ${i * 25}ms both` }}
            />
          ))}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-mute" aria-hidden>
          <li className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[2px] bg-ink" /> {members.length} members
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[2px] shadow-[inset_0_0_0_1.5px_var(--color-ink)]" /> {pending} pending
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[2px] bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]" /> {Math.max(0, seats - used)} free
          </li>
        </ul>

        <ul aria-label="Members" className="mt-4 flex flex-wrap gap-1.5">
          {members.map((m) => (
            <li key={m.name} title={`${m.name}${m.role ? `, ${m.role}` : ""}`} className="inline-flex h-7 items-center gap-1.5 rounded-[8px] bg-paper-2 pl-0.5 pr-2 text-[12px] text-ink-2">
              <span aria-hidden className={cx("grid h-6 w-6 place-items-center rounded-full text-[10px] font-medium", avatarFill(m.name))}>
                {initials(m.name)}
              </span>
              {m.name.split(" ")[0]}
              {m.role && <span className="text-mute">· {m.role}</span>}
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-line p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={`${id}-url`} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink">
            <Icon d={LINK} /> Invite link
          </label>
          <span className="inline-flex items-center gap-1.5 text-[12px] text-mute">
            <label htmlFor={`${id}-exp`}>Expires after</label>
            <select
              id={`${id}-exp`}
              name="expiry"
              value={expiry}
              disabled={full}
              onChange={(e) => {
                setExpiryInner(e.target.value);
                onExpiryChange?.(e.target.value);
              }}
              className="h-7 rounded-[6px] bg-paper-2 px-1.5 text-[16px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-50 sm:text-[12.5px]"
            >
              {["1 day", "7 days", "30 days", "Never"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </span>
        </div>
        <div className="mt-2 flex gap-2">
          <input
            id={`${id}-url`}
            readOnly
            value={full ? "Paused while every seat is taken" : url}
            disabled={full}
            onFocus={(e) => e.currentTarget.select()}
            className="h-9 min-w-0 flex-1 rounded-[8px] bg-paper-2 px-3 text-[16px] text-ink-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:text-mute sm:text-[13px]"
          />
          <button type="button" onClick={copy} disabled={full} className={cx(OUTLINE, "h-9")} aria-label={copied ? "Copied" : "Copy invite link"}>
            <Icon d={copied ? CHECK : COPY} />
            <span className="max-sm:hidden">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
        {!full &&
          (confirm ? (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-paper-2 px-3 py-2" style={{ animation: "aui221-in .25s cubic-bezier(.16,1,.3,1) both" }}>
              <p className="text-[12.5px] text-ink-2">Anyone with the current link won&apos;t be able to join.</p>
              <span className="flex gap-1">
                <button type="button" className={cx(GHOST, "h-7 px-2.5 text-[12.5px]")} onClick={() => setConfirm(false)} disabled={resetting}>
                  Keep link
                </button>
                <button type="button" className={cx(SOLID, "h-7 px-2.5 text-[12.5px]")} onClick={reset} disabled={resetting}>
                  {resetting && <Spin />}
                  Reset link
                </button>
              </span>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirm(true)} className="mt-2 rounded-[5px] text-[12.5px] font-medium text-ink-2 underline-offset-4 outline-none hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
              Reset link
            </button>
          ))}

        {(full || delta !== 0) && (
          <div className={cx("mt-4 rounded-[10px] p-3", full && delta === 0 ? "bg-ink text-paper" : "bg-paper-2")} style={{ animation: "aui221-in .3s cubic-bezier(.16,1,.3,1) both" }}>
            {full && delta === 0 && (
              <p className="mb-2.5 flex items-start gap-2 text-[12.5px]">
                <Icon d={WARN} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Every seat is taken. Add seats to invite more people.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className={cx("flex items-center rounded-[8px]", full && delta === 0 ? "bg-paper/10" : "bg-paper shadow-[inset_0_0_0_1px_var(--color-line)]")} role="group" aria-label="Seats">
                <button type="button" aria-label="Remove a seat" disabled={draft <= minSeats || saving} onClick={() => setDraft((d) => d - 1)} className="grid h-8 w-8 place-items-center rounded-l-[8px] text-[16px] outline-none hover:bg-[color-mix(in_srgb,currentColor_8%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-35">
                  −
                </button>
                <span className="min-w-[64px] text-center text-[13px] tabular-nums" aria-live="polite">
                  {draft} seats
                </span>
                <button type="button" aria-label="Add a seat" disabled={draft >= maxSeats || saving} onClick={() => setDraft((d) => d + 1)} className="grid h-8 w-8 place-items-center rounded-r-[8px] text-[16px] outline-none hover:bg-[color-mix(in_srgb,currentColor_8%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-35">
                  +
                </button>
              </div>
              {delta !== 0 ? (
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] tabular-nums text-ink-2">
                    {delta > 0 ? "+" : "−"}
                    {formatPrice(Math.abs(delta) * seatPrice)}/mo
                  </span>
                  <button type="button" className={cx(GHOST, "h-8 px-2.5")} onClick={() => setDraft(seats)} disabled={saving}>
                    Cancel
                  </button>
                  <button type="button" className={SOLID} onClick={save} disabled={saving}>
                    {saving && <Spin />}
                    {saving ? "Saving" : "Save seats"}
                  </button>
                </div>
              ) : (
                <span className="text-[12px] opacity-80">{formatPrice(seatPrice)} per seat a month</span>
              )}
            </div>
            {delta !== 0 && <p className="mt-2 text-[12px] text-mute">New total {formatPrice(draft * seatPrice)} a month, prorated from today.</p>}
            {error && (
              <p role="alert" className="mt-2 text-[12.5px] font-medium text-ink">
                {error}
              </p>
            )}
          </div>
        )}
        {!full && delta === 0 && (
          <button type="button" onClick={() => setDraft(seats + 1)} className="mt-4 block rounded-[5px] text-[12.5px] font-medium text-ink-2 underline-offset-4 outline-none hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
            Change seat count
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {note}
      </p>
    </section>
  );
}

export default TeamSeats;
