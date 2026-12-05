"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IntegrationGlyph, type IntegrationShape } from "@/components/kit/integrations";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui082-spin { to { transform: rotate(360deg) } }
@keyframes aui082-in { from { opacity: 0; transform: translateY(6px) scale(.98) } }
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
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const LOCK = "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3";
const WARN = "M12 8v5M12 16.5h.01M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z";
const CHEV = "m7 10 5 5 5-5";

const BTN =
  "inline-flex h-10 select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-[14px] font-medium outline-none transition-[background-color,color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-45";
const SOLID = `${BTN} bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.16),0_6px_14px_-8px_rgb(0_0_0/0.45)] hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]`;
const GHOST = `${BTN} text-ink-2 hover:bg-paper-2 hover:text-ink`;

/** The product side of the link: a plain monogram on ink. */
function ProductMark({ name }: { name: string }) {
  return (
    <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-[12px] bg-ink text-[18px] font-semibold tracking-[-0.03em] text-paper">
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
      className={cx("aui082 w-full max-w-[440px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_24px_48px_-28px_rgb(0_0_0/0.35)] sm:p-6", className)}
    >
      <style href="asta-integrations-aui-082" precedence="asta">{CSS}</style>
      <div className="flex items-center justify-center gap-3" aria-hidden>
        <IntegrationGlyph name={app.name} mark={app.mark} shape={app.shape} filled={app.filled} className="h-12 w-12 rounded-[12px]" />
        <span className="relative h-px w-14 overflow-hidden bg-line">
          {(pending || phase === "done") && (
            <span className={cx("absolute inset-0 bg-ink", pending && "[animation:aui082-flow_1s_cubic-bezier(.16,1,.3,1)_infinite]")} />
          )}
        </span>
        <ProductMark name={product} />
      </div>

      {phase === "done" ? (
        <div className="mt-5 text-center" style={{ animation: "aui082-in .4s cubic-bezier(.16,1,.3,1) both" }}>
          <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-paper-2 text-ink">
            <Icon d={CHECK} className="h-4 w-4" />
          </span>
          <h3 ref={doneRef} tabIndex={-1} id={`${id}-t`} className="mt-3 text-[17px] font-medium tracking-[-0.015em] text-ink outline-none">
            {app.name} is connected
          </h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-mute">
            It can now use {granted.length} {granted.length === 1 ? "permission" : "permissions"} in {workspace}. Change them any time in Settings, Integrations.
          </p>
          <button type="button" className={cx(SOLID, "mt-5 w-full")} onClick={onDone}>
            Open integration settings
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 text-center">
            <h3 id={`${id}-t`} className="text-[17px] font-medium tracking-[-0.015em] text-ink">
              Connect {app.name} to {product}
            </h3>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[12.5px] text-mute">
              by {app.publisher}
              {app.reviewed && (
                <span className="inline-flex items-center gap-1 font-medium text-ink-2">
                  <Icon d={CHECK} className="h-3 w-3" /> Reviewed
                </span>
              )}
            </p>
          </div>

          <label htmlFor={`${id}-ws`} className="mt-5 block text-[12.5px] font-medium text-ink">
            Install into
          </label>
          <div className="relative mt-1.5">
            <select
              id={`${id}-ws`}
              name="workspace"
              value={workspace}
              disabled={pending}
              onChange={(e) => setWorkspace(e.target.value)}
              className="h-10 w-full appearance-none rounded-lg bg-paper pl-3 pr-9 text-[16px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-60 sm:text-[14px]"
            >
              {workspaces.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
            <Icon d={CHEV} className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
          </div>

          <fieldset className="mt-5" disabled={pending}>
            <legend className="text-[12.5px] font-medium text-ink">
              {app.name} will be able to
            </legend>
            <ul className="mt-2 divide-y divide-line rounded-[10px] shadow-[inset_0_0_0_1px_var(--color-line)]">
              {scopes.map((s) => (
                <li key={s.id}>
                  <label className={cx("flex gap-3 px-3 py-2.5", s.required ? "cursor-default" : "cursor-pointer hover:bg-paper-2/60")}>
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
                        on.has(s.id) ? "bg-ink text-paper" : "bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]",
                        s.required && "opacity-55",
                      )}
                    >
                      {on.has(s.id) && <Icon d={CHECK} className="h-3 w-3" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 text-[13.5px] text-ink">
                        {s.label}
                        {s.required && (
                          <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-mute">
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
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-[10px] bg-paper-2 px-3 py-2.5 text-[12.5px] text-ink">
              <Icon d={WARN} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </p>
          )}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className={GHOST} onClick={onCancel} disabled={pending}>
              Cancel
            </button>
            <button type="button" className={SOLID} onClick={authorize} disabled={pending || !workspace} aria-busy={pending}>
              {pending && (
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden style={{ animation: "aui082-spin .8s linear infinite" }}>
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" />
                  <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              )}
              {pending ? "Authorizing" : phase === "error" ? `Try again` : `Authorize ${app.name}`}
            </button>
          </div>
          <p className="mt-4 text-center text-[12px] leading-relaxed text-mute">You can revoke access any time. {app.name} never sees your password.</p>
        </>
      )}
    </section>
  );
}

export default IntegrationConsent;
