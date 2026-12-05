"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const CURVE = "cubic-bezier(.16,1,.3,1)";

export type CancelOffer =
  | { kind: "discount"; percent: number; months: number }
  | { kind: "pause"; options?: number[] }
  | { kind: "talk"; title?: string; body?: string; acceptLabel?: string };

export interface CancelReason {
  value: string;
  label: string;
  /** The offer shown on step 2 for this reason. */
  offer: CancelOffer;
}

export interface CancelPlan {
  name: string;
  /** Price per month, before tax. */
  price?: number;
  seats?: number;
  /** Already formatted, e.g. "Jan 4, 2027". */
  accessUntil: string;
}

export interface CancelInput {
  reason: string;
  /** What the person typed for "Other". */
  detail?: string;
}

export interface CancelAccept extends CancelInput {
  offer: CancelOffer["kind"];
  /** Months picked for a pause. */
  months?: number;
}

export type CancelStep = "reason" | "offer" | "confirm" | "done";

export interface CancelFlowProps {
  plan?: CancelPlan;
  reasons?: CancelReason[];
  /** Days data is kept after the period ends. */
  dataDays?: number;
  currency?: string;
  locale?: string;
  /** Resolve to accept the offer, reject to show an error. */
  onAcceptOffer?: (input: CancelAccept) => Promise<void> | void;
  /** Resolve once the subscription is cancelled, reject to show an error. */
  onCancel?: (input: CancelInput) => Promise<void> | void;
  onResubscribe?: () => Promise<void> | void;
  onExport?: () => Promise<void> | void;
  /** Shows "Keep my plan" on the first and last step. */
  onKeep?: () => void;
  /** Shows a placeholder in the final layout. */
  loading?: boolean;
  /** Start somewhere else, e.g. "done" to show the confirmation. */
  defaultStep?: CancelStep;
  title?: string;
  className?: string;
}

const DEFAULT_PLAN: CancelPlan = { name: "Pro", price: 96, seats: 8, accessUntil: "Jan 4, 2027" };

const DEFAULT_REASONS: CancelReason[] = [
  { value: "expensive", label: "Too expensive", offer: { kind: "discount", percent: 30, months: 3 } },
  { value: "feature", label: "Missing a feature", offer: { kind: "talk", title: "Tell us what's missing", body: "A product lead reads every message and replies within one working day. Some of what people ask for ships in weeks." } },
  { value: "switching", label: "Switching tools", offer: { kind: "talk", title: "Talk to us before you go", body: "Tell us what the other tool does better. We'll give you a straight answer, and help you move your data if you still want to leave." } },
  { value: "project", label: "Only needed it for a project", offer: { kind: "pause", options: [1, 2, 3] } },
  { value: "other", label: "Other", offer: { kind: "talk" } },
];

const KEYFRAMES = `@keyframes kit-cf-next { from { opacity: 0; transform: translateX(16px) } }
@keyframes kit-cf-back { from { opacity: 0; transform: translateX(-16px) } }
@keyframes kit-cf-in { from { opacity: 0; transform: translateY(4px) } }
@keyframes kit-cf-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .kit-cf, .kit-cf * { animation-duration: 0s !important; transition-duration: 0s !important } }`;

const BTN =
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium tracking-[-0.01em] outline-none transition-[background-color,color,box-shadow,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-45";
const SOLID = `${BTN} h-10 px-4 text-[14px] bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.16),0_6px_14px_-8px_rgb(0_0_0/0.45)] hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))] aria-busy:opacity-70`;
const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const OUTLINE = `${BTN} h-10 px-4 text-[14px] bg-paper text-ink ${LINE} hover:bg-paper-2 aria-busy:opacity-70`;
const GHOST = `${BTN} h-10 px-4 text-[14px] text-ink-2 hover:bg-paper-2 hover:text-ink`;
const FIELD = `w-full rounded-lg bg-paper px-3 text-[16px] text-ink outline-none transition-shadow duration-200 placeholder:text-mute sm:text-[14px] ${LINE} hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_24%,transparent)] focus:!shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]`;
const HEAD = "text-[19px] font-medium leading-tight tracking-[-0.02em] outline-none";
const LEAD = "mt-1.5 text-[13.5px] leading-relaxed text-mute";

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const LEFT = "M15 6l-6 6 6 6";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";
const CAL = "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM16 3v4M8 3v4M4 11h16";
const BOX = "M4 7h16v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1ZM3 4h18v3H3ZM10 11h4";
const USERS = "M9 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8M3 21v-1a6 6 0 0 1 12 0v1M16 3.1a4 4 0 0 1 0 7.8M21 21v-1a6 6 0 0 0-4-5.6";
const CARD = "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18M7 15h3";

const STEPS: { id: CancelStep; label: string }[] = [
  { id: "reason", label: "Reason" },
  { id: "offer", label: "Offer" },
  { id: "confirm", label: "Confirm" },
  { id: "done", label: "Done" },
];

/** Step indicator. Finished steps get a tick, the current one aria-current and a word for screen readers. */
function Steps({ step }: { step: CancelStep }) {
  const at = STEPS.findIndex((s) => s.id === step);
  return (
    <ol aria-label="Progress" className="mt-5 grid grid-cols-4">
      {STEPS.map((s, i) => {
        const done = i < at || (step === "done" && i === at);
        const current = i === at;
        return (
          <li key={s.id} aria-current={current ? "step" : undefined} className="relative flex flex-col items-center gap-1.5 text-center">
            {i > 0 && (
              <span aria-hidden className="absolute right-1/2 top-3 h-px w-full overflow-hidden bg-ink/12">
                <span className="block h-full origin-left bg-brand transition-transform duration-500" style={{ transform: `scaleX(${i <= at ? 1 : 0})`, transitionTimingFunction: CURVE }} />
              </span>
            )}
            <span
              aria-hidden
              className={cx(
                "relative grid h-6 w-6 place-items-center rounded-full text-[12px] font-medium tabular-nums shadow-[0_0_0_4px_var(--color-paper)] transition-[background-color,color] duration-300",
                done ? "bg-brand text-on-brand" : current ? "bg-ink text-paper" : "bg-paper text-mute ring-1 ring-inset ring-ink/18",
              )}
            >
              {done ? <Icon d={CHECK} className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={cx("text-[12px]", current ? "font-medium text-ink" : "text-mute")}>
              {s.label}
              <span className="sr-only">{done ? ", completed" : current ? ", current step" : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const Alert = ({ children }: { children: ReactNode }) => (
  <p role="alert" className={cx("mt-4 flex items-start gap-2 rounded-lg bg-paper px-3 py-2.5 text-[13px] text-ink", LINE)} style={{ animation: `kit-cf-in .25s ${CURVE}` }}>
    <Icon d={WARN} className="mt-px h-4 w-4 shrink-0" />
    <span>{children}</span>
  </p>
);

/**
 * A respectful cancel flow: pick a reason, see one offer that fits it, read what happens, then cancel. Cancelling is
 * always one clear button away. The offer and "Continue to cancel" carry the same weight, nothing is pre-ticked and
 * nothing asks you to type. Each step slides in and moves focus to its heading.
 */
export function CancelFlow({
  plan = DEFAULT_PLAN,
  reasons = DEFAULT_REASONS,
  dataDays = 30,
  currency = "USD",
  locale = "en-US",
  onAcceptOffer,
  onCancel,
  onResubscribe,
  onExport,
  onKeep,
  loading,
  defaultStep = "reason",
  title = "Cancel subscription",
  className,
}: CancelFlowProps) {
  const [step, setStep] = useState<CancelStep>(defaultStep);
  const [dir, setDir] = useState<"next" | "back">("next");
  const [reason, setReason] = useState(defaultStep === "reason" ? "" : (reasons[0]?.value ?? ""));
  const [detail, setDetail] = useState("");
  const [reasonError, setReasonError] = useState(false);
  const [months, setMonths] = useState(1);
  const [outcome, setOutcome] = useState<"cancelled" | "kept" | "back">("cancelled");
  const [busy, setBusy] = useState<"accept" | "cancel" | "resub" | "export" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exported, setExported] = useState(false);
  const [status, setStatus] = useState("");
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();

  const picked = reasons.find((r) => r.value === reason);
  const offer = picked?.offer ?? reasons[0]?.offer;
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);
  const input = (): CancelInput => ({ reason, ...(reason === "other" && detail.trim() && { detail: detail.trim() }) });

  // Every step change lands focus on the new heading, after the panel mounts.
  useEffect(() => {
    if (moved.current) head.current?.focus();
  }, [step, outcome]);

  const go = (to: CancelStep, d: "next" | "back" = "next") => {
    moved.current = true;
    setDir(d);
    setError(null);
    setStep(to);
  };

  const fromReason = () => {
    if (!reason) {
      setReasonError(true);
      setStatus("Pick a reason to continue.");
      root.current?.querySelector<HTMLInputElement>(`input[name="${id}-reason"]`)?.focus();
      return;
    }
    go("offer");
  };

  const run = async (kind: NonNullable<typeof busy>, fn: (() => Promise<void> | void) | undefined, fail: string) => {
    setBusy(kind);
    setError(null);
    try {
      await fn?.();
      return true;
    } catch {
      setError(fail);
      return false;
    } finally {
      setBusy(null);
    }
  };

  const accept = async () => {
    if (!offer) return;
    const ok = await run("accept", () => onAcceptOffer?.({ ...input(), offer: offer.kind, ...(offer.kind === "pause" && { months }) }), "Couldn't apply the offer. Nothing has changed. Try again in a moment.");
    if (!ok) return;
    setOutcome("kept");
    go("done");
  };

  const cancel = async () => {
    const ok = await run("cancel", () => onCancel?.(input()), "Couldn't cancel your subscription. Nothing has changed and you weren't charged. Try again in a moment.");
    if (!ok) return;
    setOutcome("cancelled");
    go("done");
  };

  const resubscribe = async () => {
    const ok = await run("resub", onResubscribe, "Couldn't restart your plan. Try again in a moment.");
    if (!ok) return;
    moved.current = true;
    setDir("next");
    setOutcome("back");
  };

  const exportData = async () => {
    const ok = await run("export", onExport, "Couldn't start the export. Try again in a moment.");
    if (!ok) return;
    setExported(true);
    setStatus("Export started. We'll email you a download link.");
  };

  const back = (to: CancelStep) => (
    <button type="button" onClick={() => go(to, "back")} className="-ml-2 mb-3 inline-flex h-8 items-center gap-1 rounded-md px-2 text-[13px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
      <Icon d={LEFT} className="h-4 w-4" />
      Back
    </button>
  );

  const keep = onKeep && (
    <button type="button" onClick={onKeep} disabled={!!busy} className={GHOST}>
      Keep my plan
    </button>
  );

  const meta = [plan.price != null && `${money(plan.price)} a month`, plan.seats != null && `${plan.seats} ${plan.seats === 1 ? "seat" : "seats"}`].filter(Boolean).join(" · ");

  let panel: ReactNode;
  if (step === "reason") {
    panel = (
      <>
        <h3 ref={head} tabIndex={-1} className={HEAD}>
          Why are you cancelling?
        </h3>
        <p className={LEAD}>Your answer picks what we show next. You can still cancel on the next screens.</p>
        <fieldset className="mt-4 min-w-0" aria-describedby={`${id}-reason-msg`}>
          <legend className="sr-only">Reason for cancelling</legend>
          <div className="flex flex-col gap-1">
            {reasons.map((r) => (
              <label key={r.value} className={cx("flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-[background-color,box-shadow] duration-150 hover:bg-ink/4", reason === r.value && "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_45%,transparent)] hover:bg-paper-2")}>
                <input
                  type="radio"
                  name={`${id}-reason`}
                  value={r.value}
                  checked={reason === r.value}
                  onChange={() => {
                    setReason(r.value);
                    setReasonError(false);
                  }}
                  className="h-[18px] w-[18px] shrink-0 cursor-pointer appearance-none rounded-full bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_26%,transparent)] outline-none transition-shadow duration-200 checked:shadow-[inset_0_0_0_5px_var(--color-brand)] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                />
                <span className="min-w-0 break-words text-[14px] text-ink">{r.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {reason === "other" && (
          <div className="mt-3 flex flex-col gap-1.5" style={{ animation: `kit-cf-in .25s ${CURVE}` }}>
            <label htmlFor={`${id}-detail`} className="text-[13px] font-medium">
              What made you decide? <span className="font-normal text-mute">Optional</span>
            </label>
            <textarea id={`${id}-detail`} name="detail" rows={3} maxLength={500} autoComplete="off" placeholder="e.g. We merged two teams and use one workspace now" value={detail} onChange={(e) => setDetail(e.target.value)} className={cx(FIELD, "min-h-[84px] resize-y py-2.5 leading-relaxed")} />
          </div>
        )}
        <p id={`${id}-reason-msg`} className={cx("mt-3 flex min-h-4 items-center gap-1.5 text-[12.5px]", reasonError ? "font-medium text-ink" : "text-mute")}>
          {reasonError && <Icon d={WARN} className="h-3.5 w-3.5 shrink-0" />}
          {reasonError ? "Pick a reason so we can show the right options." : "We only use this to improve Astabyte."}
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 @min-[420px]:flex-row @min-[420px]:justify-end">
          {keep}
          <button type="button" onClick={fromReason} className={SOLID}>
            Continue
          </button>
        </div>
      </>
    );
  } else if (step === "offer" && offer) {
    const o = offer;
    const acceptLabel = o.kind === "discount" ? `Apply ${o.percent}% off` : o.kind === "pause" ? "Pause my plan" : (o.acceptLabel ?? "Talk to us");
    panel = (
      <>
        {back("reason")}
        <h3 ref={head} tabIndex={-1} className={HEAD}>
          {o.kind === "discount" ? "Would a lower price help?" : o.kind === "pause" ? "Pause instead of cancelling?" : (o.title ?? "Can we help?")}
        </h3>
        <p className={LEAD}>One offer, based on your answer. Say no and you go straight to the last step.</p>
        <div className="mt-4 rounded-[12px] bg-paper-2 p-4 sm:p-5">
          {o.kind === "discount" ? (
            <>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[28px] font-medium leading-none tracking-[-0.03em]">{o.percent}% off</span>
                <span className="text-[14px] text-ink-2">for {o.months} months</span>
              </p>
              {plan.price != null && (
                <p className="mt-3 text-[13.5px] tabular-nums text-ink-2">
                  <s className="text-mute">{money(plan.price)}</s>
                  <span aria-hidden> → </span>
                  <span className="sr-only"> now </span>
                  <span className="font-medium text-ink">{money(plan.price * (1 - o.percent / 100))}</span> a month
                </p>
              )}
              <p className="mt-2 text-[12.5px] text-mute">Then back to the usual price. You can still cancel at any time, discount or not.</p>
            </>
          ) : o.kind === "pause" ? (
            <>
              <p className="text-[14px] text-ink-2">Keep everything as it is and stop paying for a while. Nothing is charged while paused.</p>
              <label htmlFor={`${id}-months`} className="mt-4 block text-[13px] font-medium">
                Pause for
              </label>
              <span className="relative mt-1.5 block max-w-[220px]">
                <select id={`${id}-months`} name="months" value={months} onChange={(e) => setMonths(Number(e.target.value))} className={cx(FIELD, "h-10 cursor-pointer appearance-none pr-9")}>
                  {(o.options ?? [1, 2, 3]).map((m) => (
                    <option key={m} value={m}>
                      {m} {m === 1 ? "month" : "months"}
                    </option>
                  ))}
                </select>
                <Icon d="M6 9.5l6 6 6-6" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
              </span>
              <p className="mt-2 text-[12.5px] text-mute">Your data and seats stay. Billing starts again when the pause ends.</p>
            </>
          ) : (
            <p className="text-[14px] leading-relaxed text-ink-2">{o.body ?? "Tell us what went wrong. A person on our team replies within one working day, and you can still cancel after."}</p>
          )}
        </div>
        {error && <Alert>{error}</Alert>}
        <div className="mt-5 grid gap-2 @min-[420px]:grid-cols-2">
          <button type="button" onClick={accept} disabled={!!busy} aria-busy={busy === "accept" || undefined} className={OUTLINE}>
            {busy === "accept" ? "Applying…" : acceptLabel}
          </button>
          <button type="button" onClick={() => go("confirm")} disabled={!!busy} className={OUTLINE}>
            Continue to cancel
          </button>
        </div>
      </>
    );
  } else if (step === "confirm") {
    const rows: [string, ReactNode, string][] = [
      [CAL, `Access until ${plan.accessUntil}`, "Everyone keeps working as usual until then."],
      [BOX, `Data kept for ${dataDays} days`, "Export it any time. After that it's deleted for good."],
      ...(plan.seats != null ? [[USERS, `${plan.seats} ${plan.seats === 1 ? "seat" : "seats"} freed`, "Teammates lose access when the period ends."] as [string, ReactNode, string]] : []),
      [CARD, "No more charges", "You won't be billed again unless you resubscribe."],
    ];
    panel = (
      <>
        {back("offer")}
        <h3 ref={head} tabIndex={-1} className={HEAD}>
          Here&apos;s what happens
        </h3>
        <p className={LEAD}>Cancelling stops renewal. Nothing is deleted today.</p>
        <ul className="mt-4 flex flex-col divide-y divide-ink/8 rounded-[12px] bg-paper-2 px-4">
          {rows.map(([d, t, s]) => (
            <li key={d} className="flex items-start gap-3 py-3">
              <span className={cx("mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-paper text-ink-2", LINE)}>
                <Icon d={d} className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block break-words text-[13.5px] font-medium text-ink">{t}</span>
                <span className="mt-0.5 block text-[12.5px] text-mute">{s}</span>
              </span>
            </li>
          ))}
        </ul>
        {error && <Alert>{error}</Alert>}
        <div className="mt-5 flex flex-col-reverse gap-2 @min-[420px]:flex-row @min-[420px]:justify-end">
          {keep}
          <button type="button" onClick={cancel} disabled={!!busy} aria-busy={busy === "cancel" || undefined} className={SOLID}>
            {busy === "cancel" ? "Cancelling…" : "Cancel subscription"}
          </button>
        </div>
      </>
    );
  } else {
    const kept = outcome === "kept";
    const welcome = outcome === "back";
    const o = offer;
    const heading = welcome
      ? "Welcome back"
      : kept
        ? o?.kind === "discount"
          ? `${o.percent}% off is on`
          : o?.kind === "pause"
            ? `Paused for ${months} ${months === 1 ? "month" : "months"}`
            : "Thanks, we'll be in touch"
        : "Subscription cancelled";
    const text = welcome
      ? `${plan.name} renews as usual. Nothing else changed.`
      : kept
        ? o?.kind === "discount"
          ? `Your next ${o.months} invoices for ${plan.name} are ${o.percent}% lower. Nothing else changes.`
          : o?.kind === "pause"
            ? "Nothing is charged while paused. Your data and seats are waiting when you're back."
            : "Someone from our team will reply by email within one working day. Your plan stays as it is."
        : `You keep ${plan.name} until ${plan.accessUntil}. We've emailed you a receipt.`;
    panel = (
      <div className="flex flex-col items-center py-2 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-on-brand" style={{ animation: `kit-cf-in .4s ${CURVE}` }}>
          <Icon d={CHECK} className="h-5 w-5" />
        </span>
        <h3 ref={head} tabIndex={-1} className={cx(HEAD, "mt-4")}>
          {heading}
        </h3>
        <p className={cx(LEAD, "max-w-[380px] break-words")}>{text}</p>
        {error && <Alert>{error}</Alert>}
        {!kept && !welcome && (
          <>
            <div className="mt-6 grid w-full gap-2 @min-[420px]:w-auto @min-[420px]:grid-cols-2">
              <button type="button" onClick={exportData} disabled={!!busy || exported} aria-busy={busy === "export" || undefined} className={OUTLINE}>
                {exported && <Icon d={CHECK} className="h-4 w-4" />}
                {busy === "export" ? "Starting export…" : exported ? "Export started" : "Export data"}
              </button>
              <button type="button" onClick={resubscribe} disabled={!!busy} aria-busy={busy === "resub" || undefined} className={SOLID}>
                {busy === "resub" ? "Resubscribing…" : "Resubscribe"}
              </button>
            </div>
            <p className="mt-3 min-h-4 text-[12.5px] text-mute">{exported ? "We'll email you a download link when it's ready." : `Data is kept for ${dataDays} days after ${plan.accessUntil}.`}</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div ref={root} className={cx("kit-cf @container w-full rounded-[14px] bg-paper p-5 text-ink sm:p-7", LINE, className)}>
      <style href="asta-cancel-flow" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
      <header>
        <h2 className="text-[13px] font-medium text-mute">{title}</h2>
        <p className="mt-0.5 break-words text-[15px] font-medium tracking-[-0.01em]">
          {plan.name}
          {meta && <span className="font-normal text-mute"> · {meta}</span>}
        </p>
      </header>
      <Steps step={step} />
      <div className="mt-6 overflow-x-clip [overflow-clip-margin:8px]">
        {loading ? (
          <div aria-busy="true" aria-label="Loading your plan" className="flex flex-col gap-2" style={{ animation: `kit-cf-pulse 1.6s ease-in-out infinite` }}>
            <span className="h-5 w-48 rounded-full bg-ink/8" />
            <span className="mb-3 h-3 w-64 max-w-full rounded-full bg-ink/8" />
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="h-11 rounded-lg bg-ink/5" />
            ))}
          </div>
        ) : (
          <div key={`${step}-${outcome}`} style={{ animation: `kit-cf-${dir} .32s ${CURVE}` }}>
            {panel}
          </div>
        )}
      </div>
    </div>
  );
}

export default CancelFlow;
