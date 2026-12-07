"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { PHONE_COUNTRIES, formatPhone, type PhoneCountry } from "@/components/kit/phone-input";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const KEY = "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";
const WELL = "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";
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
        <div role="status" className={cx("flex items-start gap-3 rounded-[10px] p-4", WELL)} style={{ animation: `aui185-in .45s ${EASE} both` }}>
          <span aria-hidden className="mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-on-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4 12 5.5 5.5L20 7" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">Code sent by {CHANNEL[channel].label}</p>
            <p className="mt-0.5 text-[13px] text-mute">
              To <span className="whitespace-nowrap tabular-nums text-ink-2">+{c.dial} {shown}</span>. It works for 10 minutes.
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setState("edit");
            onChangeNumber?.();
            window.setTimeout(() => input.current?.focus(), 0);
          }}
          className="-mx-2 mt-2 text-brand hover:text-brand"
        >
          Use a different number
        </Button>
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
          "mt-2 flex h-11 items-center rounded-[9px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] transition-shadow duration-200",
          message && "!shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
          "focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]",
          (disabled || state === "sending") && "opacity-60",
        )}
      >
        <span className="flex h-full shrink-0 items-center gap-2 border-r border-line pl-2 pr-3 text-[14px] tabular-nums text-ink-2" title={c.name}>
          <span className={cx("rounded-[6px] px-1.5 text-[11px] font-medium leading-[20px] text-ink-2", WELL)}>{c.code}</span>+{c.dial}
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
      <p id={`${id}-m`} className={cx("mt-2 min-h-[18px] text-[12px] text-pretty", message ? "font-medium text-ink" : "text-mute")} aria-live="polite">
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
        <fieldset className="mt-4" disabled={disabled || state === "sending"}>
          <legend className="text-[13px] font-medium text-ink">Send the code by</legend>
          <div className={cx("mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-1 rounded-[10px] p-1", WELL)}>
            {channels.map((ch) => (
              <label
                key={ch}
                className={cx(
                  "relative flex cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-2 transition-[background-color,box-shadow] duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                  channel === ch ? KEY : "hover:bg-paper/60",
                )}
              >
                <input type="radio" name={`${name}_channel`} value={ch} checked={channel === ch} onChange={() => setChannel(ch)} className="sr-only" />
                <span aria-hidden className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-[8px] transition-[background-color,color] duration-150", channel === ch ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "text-mute")}>
                  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d={CHANNEL[ch].d} />
                  </svg>
                </span>
                <span className="min-w-0">
                  <span className={cx("block text-[13px] font-medium", channel === ch ? "text-ink" : "text-ink-2")}>{CHANNEL[ch].label}</span>
                  <span className="block truncate text-[11.5px] text-mute">{CHANNEL[ch].hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <Button type="submit" variant="solid" size="md" loading={state === "sending"} disabled={disabled} className="mt-5 w-full">
        {state === "sending" ? "Sending code…" : `Send code by ${CHANNEL[channel].label}`}
      </Button>
    </form>
  );
}

export default PhoneVerifyField;
