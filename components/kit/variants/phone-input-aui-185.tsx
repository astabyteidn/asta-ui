"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { PHONE_COUNTRIES, formatPhone, type PhoneCountry } from "@/components/kit/phone-input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui185-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui185 * { animation: none !important; transition: none !important } }`;

export type PhoneChannel = "whatsapp" | "sms";

export interface PhoneVerifyFieldProps {
  /** ISO code of the one country this form accepts. */
  country?: string;
  /** Your own country list, if the one you need isn't in the starter list. */
  countries?: PhoneCountry[];
  label?: string;
  defaultChannel?: PhoneChannel;
  /** Offer only some channels. */
  channels?: PhoneChannel[];
  /** Sends the code. Reject with an Error to show its message under the field. */
  onSend?: (e164: string, channel: PhoneChannel) => void | Promise<void>;
  /** Called when "Use a different number" is pressed after a send. */
  onChangeNumber?: () => void;
  name?: string;
  disabled?: boolean;
  className?: string;
}

const CHANNEL: Record<PhoneChannel, { label: string; hint: string; d: string }> = {
  whatsapp: { label: "WhatsApp", hint: "Fastest in Indonesia", d: "M3 13l.8-2.6A5.5 5.5 0 1 1 6 12.4Z" },
  sms: { label: "SMS", hint: "Works without data", d: "M2.5 3.5h11v7.5H6.5L3.5 13.5v-2.5h-1z" },
};

/**
 * aui-185 · A one-country phone field for sign-up or 2FA. The calling code is fixed, a leading 0 is dropped as
 * people type, they pick WhatsApp or SMS, and the field turns into a "code sent" receipt once it's sent.
 */
export function PhoneVerifyField({
  country = "ID",
  countries = PHONE_COUNTRIES,
  label = "Phone number",
  defaultChannel = "whatsapp",
  channels = ["whatsapp", "sms"],
  onSend,
  onChangeNumber,
  name = "phone",
  disabled,
  className,
}: PhoneVerifyFieldProps) {
  const id = useId();
  const c = countries.find((x) => x.code === country) ?? countries[0];
  const max = c.mask.split("").filter((x) => x === "#").length;
  const [digits, setDigits] = useState("");
  const [channel, setChannel] = useState<PhoneChannel>(channels.includes(defaultChannel) ? defaultChannel : channels[0]);
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState<"edit" | "sending" | "sent">("edit");
  const [failure, setFailure] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const e164 = digits ? `+${c.dial}${digits}` : "";
  const complete = digits.length === max;
  const shown = formatPhone(digits, c.mask);
  const message = failure || (touched && !complete ? (digits ? `Enter all ${max} digits after +${c.dial}.` : "Enter your phone number.") : "");

  const clean = (raw: string) => {
    let d = raw.replace(/\D/g, "");
    // People paste +62… or type the national 0. Both drop away.
    if (d.startsWith(c.dial) && d.length > max) d = d.slice(c.dial.length);
    d = d.replace(/^0+/, "");
    return d.slice(0, max);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setFailure("");
    if (!complete) {
      input.current?.focus();
      return;
    }
    setState("sending");
    try {
      await onSend?.(e164, channel);
      setState("sent");
    } catch (err) {
      setFailure(err instanceof Error && err.message ? err.message : "We couldn’t send the code. Try again in a moment.");
      setState("edit");
      input.current?.focus();
    }
  };

  if (state === "sent")
    return (
      <div className={cx("aui185 w-full", className)}>
        <style href="asta-aui185" precedence="asta">{CSS}</style>
        <div role="status" className="flex items-start gap-3 rounded-[10px] bg-paper-2 p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent)]" style={{ animation: `aui185-in .45s ${EASE} both` }}>
          <span aria-hidden className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4 8.5 2.5 2.5 5.5-6" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-medium text-ink">Code sent by {CHANNEL[channel].label}</p>
            <p className="mt-0.5 text-[12.5px] tabular-nums text-mute">
              To +{c.dial} {shown}. It works for 10 minutes.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setState("edit");
            onChangeNumber?.();
            window.setTimeout(() => input.current?.focus(), 0);
          }}
          className="mt-2 h-8 rounded-[7px] px-2 -mx-2 text-[12.5px] font-medium text-brand outline-none transition-colors hover:bg-brand/10 focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          Use a different number
        </button>
      </div>
    );

  return (
    <form noValidate onSubmit={submit} className={cx("aui185 w-full", className)}>
      <style href="asta-aui185" precedence="asta">{CSS}</style>
      <label htmlFor={`${id}-n`} className="text-[13px] font-medium text-ink">
        {label}
      </label>
      <div
        className={cx(
          "mt-1.5 flex h-11 items-center rounded-[8px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-shadow duration-200 sm:h-10",
          message && "!shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
          "focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]",
          (disabled || state === "sending") && "opacity-60",
        )}
      >
        <span className="flex h-full shrink-0 items-center gap-1.5 border-r border-line pl-3 pr-2.5 text-[14px] tabular-nums text-ink-2" title={c.name}>
          <span className="rounded-[4px] bg-paper-2 px-1 font-mono text-[10.5px] font-medium leading-[18px] text-ink-2">{c.code}</span>+{c.dial}
        </span>
        <input
          ref={input}
          id={`${id}-n`}
          name={name}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={formatPhone("8".padEnd(max, "1"), c.mask)}
          value={shown}
          disabled={disabled || state === "sending"}
          aria-invalid={!!message || undefined}
          aria-describedby={`${id}-m`}
          onChange={(e) => {
            setDigits(clean(e.target.value));
            setFailure("");
          }}
          onBlur={() => digits && setTouched(true)}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[16px] tabular-nums text-ink outline-none placeholder:text-mute sm:text-[14px]"
        />
        <input type="hidden" name={`${name}_e164`} value={e164} />
      </div>
      <p id={`${id}-m`} className={cx("mt-1.5 min-h-[18px] text-[12.5px]", message ? "font-medium text-ink" : "text-mute")} aria-live="polite">
        {message ? (
          <>
            <span aria-hidden>! </span>
            {message}
          </>
        ) : (
          `We’ll send a 6-digit code. Standard rates may apply.`
        )}
      </p>

      {channels.length > 1 && (
        <fieldset className="mt-3" disabled={disabled || state === "sending"}>
          <legend className="text-[13px] font-medium text-ink">Send the code by</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {channels.map((ch) => (
              <label
                key={ch}
                className={cx(
                  "relative flex cursor-pointer items-center gap-2.5 rounded-[9px] p-2.5 transition-[background-color,box-shadow] duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                  channel === ch ? "bg-brand/5 shadow-[inset_0_0_0_1.5px_var(--color-brand)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:bg-paper-2",
                )}
              >
                <input type="radio" name={`${name}_channel`} value={ch} checked={channel === ch} onChange={() => setChannel(ch)} className="sr-only" />
                <span aria-hidden className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-[7px]", channel === ch ? "bg-brand text-on-brand" : "bg-paper-2 text-ink-2")}>
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d={CHANNEL[ch].d} />
                  </svg>
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-ink">{CHANNEL[ch].label}</span>
                  <span className="block truncate text-[11.5px] text-mute">{CHANNEL[ch].hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <button
        type="submit"
        disabled={disabled || state === "sending"}
        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-ink text-[13.5px] font-medium text-paper outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-60"
      >
        {state === "sending" && (
          <svg viewBox="0 0 16 16" className="h-4 w-4 animate-spin motion-reduce:animate-none" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            <path d="M8 2a6 6 0 1 1-6 6" />
          </svg>
        )}
        {state === "sending" ? "Sending code…" : `Send code by ${CHANNEL[channel].label}`}
      </button>
    </form>
  );
}

export default PhoneVerifyField;
