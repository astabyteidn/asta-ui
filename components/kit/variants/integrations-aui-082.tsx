"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { IntegrationGlyph, type IntegrationShape } from "@/components/kit/integrations";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui082-in { from { opacity: 0; transform: translateY(6px) scale(.98) } }
@keyframes aui082-flow { from { transform: translateX(-100%) } to { transform: translateX(100%) } }
@media (prefers-reduced-motion: reduce) { .aui082 * { animation: none !important; transition-duration: 0s !important } }`;

export interface ConsentScope {
  id: string;
  /** What it can do, e.g. "Read orders". */
  label: string;
  /** One line on why, e.g. "To copy new orders into your sheet." */
  detail?: string;
  /** Can't be turned off. Shown with a lock and the word Required. */
  required?: boolean;
  /** Optional scopes start on unless this is false. */
  defaultOn?: boolean;
}

export interface ConsentApp {
  name: string;
  mark?: string;
  shape?: IntegrationShape;
  filled?: boolean;
  /** Who makes it, e.g. "Gridbook Labs". */
  publisher: string;
  /** Reviewed by your team. Shows a check and the word Reviewed. */
  reviewed?: boolean;
}

export interface IntegrationConsentProps {
  app?: ConsentApp;
  scopes?: ConsentScope[];
  /** Workspaces the person can install into. */
  workspaces?: string[];
  /** Your product's name, shown as the other side of the link. */
  product?: string;
  /** Resolve to show the success state, reject with an Error to show its message. */
  onAuthorize?: (input: { workspace: string; scopes: string[] }) => Promise<void> | void;
  onCancel?: () => void;
  /** Called from the success state. */
  onDone?: () => void;
  className?: string;
}

const APP: ConsentApp = { name: "Gridbook", mark: "G", shape: "square", publisher: "Gridbook Labs", reviewed: true };
const SCOPES: ConsentScope[] = [
  { id: "orders.read", label: "Read orders and customers", detail: "To copy new orders into your sheet.", required: true },
  { id: "products.read", label: "Read products and prices", detail: "To fill in names and totals per row.", required: true },
  { id: "orders.write", label: "Update order status", detail: "Lets edits in the sheet mark an order as shipped." },
  { id: "members.read", label: "See workspace members", detail: "To show who placed each order.", defaultOn: false },
];

const Icon = ({ d, className = "h-3.5 w-3.5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const LOCK = "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3";
const WARN = "M12 8v5M12 16.5h.01M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z";
const CHEV = "m7 10 5 5 5-5";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const WELL = "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

/** The product side of the link: a plain monogram on ink. */
function ProductMark({ name }: { name: string }) {
  return (
    <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-[12px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-[18px] font-medium tracking-[-0.03em] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.2),0_6px_14px_-6px_rgb(0_0_0/0.35)]">
      {name.trim()[0]}
    </span>
  );
}

/**
 * The consent step of connecting an app: both marks joined by a line, the workspace to install into and every
 * permission the app asks for. Required ones are locked, optional ones can be turned off. Authorize shows a
 * pending button, then a success state; a failure keeps the choices and shows the reason.
 */
export function IntegrationConsent({ app = APP, scopes = SCOPES, workspaces = ["Astabyte Studio", "Astabyte Labs"], product = "Astabyte", onAuthorize, onCancel, onDone, className }: IntegrationConsentProps) {
  const id = useId();
  const [workspace, setWorkspace] = useState(workspaces[0] ?? "");
  const [on, setOn] = useState(() => new Set(scopes.filter((s) => s.required || s.defaultOn !== false).map((s) => s.id)));
  const [phase, setPhase] = useState<"idle" | "pending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const alive = useRef(true);
  const doneRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (phase === "done") doneRef.current?.focus();
  }, [phase]);

  const flip = (s: ConsentScope) => {
    if (s.required) return;
    setOn((cur) => {
      const n = new Set(cur);
      if (n.has(s.id)) n.delete(s.id);
      else n.add(s.id);
      return n;
    });
  };

  async function authorize() {
    setPhase("pending");
    setError("");
    try {
      await (onAuthorize ?? (() => new Promise<void>((r) => setTimeout(r, 1100))))({ workspace, scopes: scopes.filter((s) => on.has(s.id)).map((s) => s.id) });
      if (alive.current) setPhase("done");
    } catch (e) {
      if (!alive.current) return;
      setError(e instanceof Error && e.message ? e.message : "Authorizing failed. Try again.");
      setPhase("error");
    }
  }

  const pending = phase === "pending";
  const granted = scopes.filter((s) => on.has(s.id));

  return (
    <section
      aria-labelledby={`${id}-t`}
      className={cx("aui082 w-full max-w-[440px] p-5 sm:p-6", CARD, className)}
    >
      <style href="asta-integrations-aui-082" precedence="asta">{CSS}</style>
      <div className={cx("-mx-1 flex items-center justify-center gap-3 rounded-[10px] py-5", WELL)} aria-hidden>
        <IntegrationGlyph name={app.name} mark={app.mark} shape={app.shape} filled={app.filled} className="h-12 w-12 rounded-[12px]" />
        <span className="relative h-px w-14 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)]">
          {(pending || phase === "done") && (
            <span className={cx("absolute inset-0", phase === "done" ? "bg-brand" : "bg-ink", pending && "[animation:aui082-flow_1s_cubic-bezier(.16,1,.3,1)_infinite]")} />
          )}
        </span>
        <ProductMark name={product} />
      </div>

      {phase === "done" ? (
        <div className="mt-5 text-center" style={{ animation: "aui082-in .4s cubic-bezier(.16,1,.3,1) both" }}>
          <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-brand)_6%,transparent)]">
            <Icon d={CHECK} className="h-4 w-4" />
          </span>
          <h3 ref={doneRef} tabIndex={-1} id={`${id}-t`} className="mt-4 text-balance text-[17px] font-medium tracking-[-0.02em] text-ink outline-none">
            {app.name} is connected
          </h3>
          <p className="mx-auto mt-1.5 max-w-[340px] text-pretty text-[13.5px] leading-relaxed text-mute">
            It can now use {granted.length} {granted.length === 1 ? "permission" : "permissions"} in {workspace}. Change them any time in Settings, Integrations.
          </p>
          <Button variant="solid" className="mt-6 w-full" onClick={onDone}>
            Open integration settings
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-5 text-center">
            <h3 id={`${id}-t`} className="text-balance text-[17px] font-medium tracking-[-0.02em] text-ink">
              Connect {app.name} to {product}
            </h3>
            <p className="mt-1.5 inline-flex flex-wrap items-center justify-center gap-1.5 text-[13px] text-mute">
              by {app.publisher}
              {app.reviewed && (
                <span className="inline-flex items-center gap-1 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
                  <Icon d={CHECK} className="h-3 w-3" /> Reviewed
                </span>
              )}
            </p>
          </div>

          <label htmlFor={`${id}-ws`} className="mt-6 block text-[12px] font-medium text-mute">
            Install into
          </label>
          <div className="relative mt-1.5">
            <select
              id={`${id}-ws`}
              name="workspace"
              value={workspace}
              disabled={pending}
              onChange={(e) => setWorkspace(e.target.value)}
              className="h-10 w-full cursor-pointer appearance-none rounded-[8px] bg-paper pl-3 pr-9 text-[16px] text-ink shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none transition-[box-shadow] duration-150 hover:shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_18%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-60 sm:text-[14px]"
            >
              {workspaces.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
            <Icon d={CHEV} className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
          </div>

          <fieldset className="mt-5" disabled={pending}>
            <legend className="text-[12px] font-medium text-mute">
              {app.name} will be able to
            </legend>
            <ul className={cx("mt-1.5 rounded-[10px] p-1", WELL)}>
              {scopes.map((s) => (
                <li key={s.id}>
                  <label className={cx("flex gap-3 rounded-[7px] px-2.5 py-2.5 transition-[background-color,box-shadow] duration-150", s.required ? "cursor-default" : "cursor-pointer hover:bg-paper hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]")}>
                    <input
                      type="checkbox"
                      name="scope"
                      value={s.id}
                      checked={on.has(s.id)}
                      disabled={s.required}
                      onChange={() => flip(s)}
                      aria-describedby={s.detail ? `${id}-${s.id}` : undefined}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={cx(
                        "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-[4px] transition-[background-color,box-shadow] duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50",
                        on.has(s.id) ? "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.2)]" : "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_24%,transparent),0_1px_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
                        s.required && "opacity-55",
                      )}
                    >
                      {on.has(s.id) && <Icon d={CHECK} className="h-3 w-3" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] font-medium tracking-[-0.005em] text-ink">
                        {s.label}
                        {s.required && (
                          <span className="inline-flex items-center gap-1 rounded-[6px] bg-paper px-1.5 py-0.5 text-[11px] font-medium text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                            <Icon d={LOCK} className="h-3 w-3" /> Required
                          </span>
                        )}
                      </span>
                      {s.detail && (
                        <span id={`${id}-${s.id}`} className="mt-0.5 block text-[12.5px] leading-snug text-mute">
                          {s.detail}
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>

          {phase === "error" && (
            <p role="alert" className={cx("mt-4 flex items-start gap-2 rounded-[10px] px-3 py-2.5 text-pretty text-[12.5px] leading-relaxed text-ink", WELL)} style={{ animation: "aui082-in .3s cubic-bezier(.16,1,.3,1) both" }}>
              <Icon d={WARN} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={onCancel} disabled={pending}>
              Cancel
            </Button>
            <Button variant="solid" onClick={authorize} disabled={!workspace} loading={pending} className="sm:min-w-[168px]">
              {pending ? "Authorizing" : phase === "error" ? `Try again` : `Authorize ${app.name}`}
            </Button>
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[12px] leading-relaxed text-mute">
            <Icon d={LOCK} className="h-3 w-3 shrink-0" />You can revoke access any time. {app.name} never sees your password.</p>
        </>
      )}
    </section>
  );
}

export default IntegrationConsent;
