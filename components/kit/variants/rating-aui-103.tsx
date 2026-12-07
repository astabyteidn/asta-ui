"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface SatisfactionRatingProps {
  /** The question, e.g. "How was your chat with support?". */
  question?: string;
  /** Five labels, worst first. */
  labels?: [string, string, string, string, string];
  /** Follow-up prompt for a low (1–3) or a high (4–5) score. */
  followUp?: { low: string; high: string };
  /** Send the score and comment. Reject to show an error and keep the form. */
  onSubmit?: (result: { score: number; comment: string }) => Promise<void> | void;
  /** Called as soon as a face is picked, before any comment. */
  onScore?: (score: number) => void;
  className?: string;
}

const CSS = `
@keyframes aui103-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui103-pick { 0% { transform: scale(1) } 45% { transform: scale(1.12) } 100% { transform: scale(1.06) } }
@media (prefers-reduced-motion: reduce) { .aui103 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";

// Mouth curves from a frown to a wide smile. The eyes stay the same so the mouth carries the meaning.
const MOUTHS = ["M8 17c1.2-1.8 2.5-2.5 4-2.5s2.8.7 4 2.5", "M8.5 16.2c1-.9 2.2-1.3 3.5-1.3s2.5.4 3.5 1.3", "M8.5 15.5h7", "M8.5 14.8c1 .9 2.2 1.3 3.5 1.3s2.5-.4 3.5-1.3", "M8 14c1.2 2 2.5 2.8 4 2.8s2.8-.8 4-2.8"];

function Face({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="9.25" />
      <path d="M9 9.75v.5M15 9.75v.5" strokeWidth="2.2" />
      <path d={MOUTHS[i]} />
    </svg>
  );
}

/**
 * aui-103 · A five-face satisfaction survey for after a support chat or a checkout. Pick a face (radio group,
 * arrow keys), get a follow-up that fits the score, send it, and see a thank-you in the same space.
 */
export function SatisfactionRating({
  question = "How was your chat with support?",
  labels = ["Very poor", "Poor", "Okay", "Good", "Great"],
  followUp = { low: "Sorry about that. What went wrong?", high: "Glad it helped. What did we do well?" },
  onSubmit,
  onScore,
  className,
}: SatisfactionRatingProps) {
  const uid = useId();
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const area = useRef<HTMLTextAreaElement>(null);

  const pick = (s: number) => {
    setScore(s);
    if (state === "error") setState("idle");
    onScore?.(s);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!score || state === "sending") return;
    setState("sending");
    try {
      await onSubmit?.({ score, comment: comment.trim() });
      setState("sent");
    } catch {
      setState("error");
      area.current?.focus();
    }
  };

  const card =
    "w-full max-w-[440px] rounded-[14px] bg-paper p-5 sm:p-6 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

  if (state === "sent") {
    return (
      <div className={cx("aui103", card, className)} role="status">
        <style href="asta-rating-aui-103" precedence="asta">
          {CSS}
        </style>
        <div className="flex flex-col items-center py-4 text-center" style={{ animation: `aui103-in .5s ${EASE} both` }}>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-brand bg-[image:linear-gradient(rgb(255_255_255/0.16),transparent)] text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <p className="mt-4 text-[15px] font-medium tracking-[-0.015em] text-ink">Thanks for the feedback</p>
          <p className="mt-1 text-balance text-[13px] text-mute">
            You rated this “{labels[score - 1]}”. The support team reads every reply.
          </p>
          <Button
            size="sm"
            variant="ghost"
            className="mt-4"
            onClick={() => {
              setState("idle");
              setScore(0);
              setComment("");
            }}
          >
            Change my answer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={cx("aui103", card, className)} aria-busy={state === "sending"}>
      <style href="asta-rating-aui-103" precedence="asta">
        {CSS}
      </style>
      <fieldset>
        <legend className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{question}</legend>
        <div className="mt-4 grid grid-cols-5 gap-1 rounded-[12px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {labels.map((label, i) => {
            const s = i + 1;
            const on = score === s;
            return (
              <label
                key={label}
                className={cx(
                  "group relative flex cursor-pointer flex-col items-center gap-1.5 rounded-[9px] px-1 py-2.5 transition-[background-color,box-shadow] duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                  on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper/60",
                )}
              >
                <input type="radio" name={`${uid}-score`} value={s} checked={on} onChange={() => pick(s)} className="sr-only" />
                <span
                  className={cx(
                    "block h-8 w-8 transition-[color,opacity] duration-200 sm:h-9 sm:w-9",
                    on ? "text-brand" : score ? "text-mute opacity-70 group-hover:text-ink group-hover:opacity-100" : "text-ink-2 group-hover:text-ink",
                  )}
                  style={on ? { animation: `aui103-pick .4s ${EASE} both` } : undefined}
                >
                  <Face i={i} />
                </span>
                <span className={cx("text-center text-[11px] leading-tight sm:text-[11.5px]", on ? "font-medium text-ink" : "text-mute")}>{label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {score > 0 && (
        <div className="mt-5" style={{ animation: `aui103-in .4s ${EASE} both` }}>
          <label htmlFor={`${uid}-c`} className="text-[13px] font-medium tracking-[-0.005em] text-ink">
            {score <= 3 ? followUp.low : followUp.high} <span className="font-normal text-mute">Optional</span>
          </label>
          <textarea
            ref={area}
            id={`${uid}-c`}
            name="comment"
            rows={3}
            maxLength={500}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={score <= 3 ? "e.g. I waited 20 minutes for a reply" : "e.g. Rani fixed my DNS in one go"}
            className="mt-2 block w-full resize-none rounded-[10px] bg-paper px-3 py-2.5 text-[16px] leading-relaxed text-ink outline-none transition-[box-shadow] duration-150 placeholder:text-mute sm:text-[13.5px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),inset_0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]"
          />
          <div className="mt-1.5 flex justify-between gap-3 text-[12px] text-mute">
            <span role={state === "error" ? "alert" : undefined} className={state === "error" ? "text-ink" : ""}>
              {state === "error" ? "Couldn't send. Check your connection and send again." : "Your name is not shared."}
            </span>
            <span className="tabular-nums">{comment.length}/500</span>
          </div>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="text-[12px] text-mute">{score ? `${score} of 5` : "Pick a face to continue"}</span>
        <Button type="submit" size="sm" variant="solid" disabled={!score} loading={state === "sending"}>
          Send feedback
        </Button>
      </div>
    </form>
  );
}

export default SatisfactionRating;
