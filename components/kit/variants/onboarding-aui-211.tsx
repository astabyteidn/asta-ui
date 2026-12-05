"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui211-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
.aui211-in { animation: aui211-in .35s ${EASE} both }
.aui211-move { transition: transform .45s ${EASE}, opacity .25s ${EASE} }
@media (prefers-reduced-motion: reduce) { .aui211-in { animation: none } .aui211-move { transition: opacity .2s linear } }
`;

export interface TourStep {
  id: string;
  title: string;
  body: string;
  /** CSS selector for the element to point at, looked up inside the tour's container, e.g. `[data-tour="search"]`. */
  target?: string;
}

export interface ProductTourProps {
  steps: TourStep[];
  /** Step index. Controlled when set. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (index: number) => void;
  /** Called by the last step's button. */
  onFinish?: () => void;
  /** Called by "Skip tour" and Escape. */
  onSkip?: () => void;
  /** Dims everything but the target. */
  spotlight?: boolean;
  /** Label of the last button. */
  finishLabel?: string;
  className?: string;
}

const GAP = 12;
const PAD = 4;

/**
 * A guided tour that points at real parts of your app. Place it inside a `relative` container that holds the
 * targets: each step finds its element, rings it, and the card glides next to it (below when there's room,
 * above when not). A target hidden at this width falls back to a centred card. Back, Next, Skip, arrow keys and Escape. Positions are measured once per step and on resize.
 */
export function ProductTour({
  steps,
  step,
  defaultStep = 0,
  onStepChange,
  onFinish,
  onSkip,
  spotlight = true,
  finishLabel = "Finish tour",
  className,
}: ProductTourProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultStep);
  const current = Math.min(steps.length - 1, Math.max(0, step ?? inner));
  const s = steps[current];
  const last = current === steps.length - 1;
  const card = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const nub = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  const go = (i: number) => {
    const n = Math.min(steps.length - 1, Math.max(0, i));
    if (step === undefined) setInner(n);
    onStepChange?.(n);
  };

  // Measure the target and place the ring and the card. Runs on step change and when the container resizes.
  const place = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    place.current = () => {
      const c = card.current;
      const r = ring.current;
      const box = c?.offsetParent as HTMLElement | null;
      if (!c || !r || !box) return;
      const found = s.target ? box.querySelector<HTMLElement>(s.target) : null;
      // A hidden target (display: none on this screen size) has no box. Centre the card instead.
      const t = found && (found.offsetWidth || found.offsetHeight) ? found : null;
      const br = box.getBoundingClientRect();
      const cw = br.width;
      const ch = br.height;
      const w = Math.min(300, cw - 16);
      c.style.width = `${w}px`;
      const h = c.offsetHeight;
      const animate = placed.current ? "" : "none";
      c.style.transition = animate;
      r.style.transition = animate;
      let x: number;
      let y: number;
      let below = true;
      if (t) {
        const tr = t.getBoundingClientRect();
        const tx = tr.left - br.left;
        const ty = tr.top - br.top;
        r.style.width = `${tr.width + PAD * 2}px`;
        r.style.height = `${tr.height + PAD * 2}px`;
        r.style.transform = `translate(${tx - PAD}px, ${ty - PAD}px)`;
        r.style.opacity = "1";
        below = ty + tr.height + GAP + h <= ch - 8 || ty - GAP - h < 8;
        y = below ? ty + tr.height + PAD + GAP : ty - PAD - GAP - h;
        x = Math.min(cw - w - 8, Math.max(8, tx + tr.width / 2 - w / 2));
        if (nub.current) {
          nub.current.style.left = `${Math.min(w - 18, Math.max(10, tx + tr.width / 2 - x - 6))}px`;
          nub.current.style.top = below ? "-6px" : `${h - 6}px`;
          nub.current.style.opacity = "1";
        }
      } else {
        r.style.opacity = "0";
        if (nub.current) nub.current.style.opacity = "0";
        x = (cw - w) / 2;
        y = (ch - h) / 2;
      }
      c.style.transform = `translate(${Math.round(x)}px, ${Math.round(Math.max(8, y))}px)`;
      c.style.opacity = "1";
      placed.current = true;
      if (animate === "none") {
        // Let the snap apply before turning transitions back on.
        void c.offsetWidth;
        c.style.transition = "";
        r.style.transition = "";
      }
    };
    place.current();
  }, [s]);

  useEffect(() => {
    const box = card.current?.offsetParent;
    if (!box) return;
    const ro = new ResizeObserver(() => place.current());
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // Move focus into the card when the step changes, so keys and screen readers follow. Not on mount: a tour
  // that opens with the page shouldn't steal focus.
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    card.current?.focus({ preventScroll: true });
  }, [current]);

  return (
    <>
      <style href="asta-aui211" precedence="asta">
        {CSS}
      </style>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]">
        <div
          ref={ring}
          className={cx(
            "aui211-move absolute left-0 top-0 rounded-[10px] opacity-0 shadow-[0_0_0_2px_var(--color-brand)]",
            spotlight && "shadow-[0_0_0_2px_var(--color-brand),0_0_0_9999px_rgb(0_0_0/0.32)]",
          )}
        />
      </div>
      <div
        ref={card}
        role="dialog"
        aria-modal="false"
        aria-labelledby={`${uid}-t`}
        aria-describedby={`${uid}-b`}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "Escape") onSkip?.();
          else if (e.key === "ArrowRight" && !last) go(current + 1);
          else if (e.key === "ArrowLeft" && current > 0) go(current - 1);
          else return;
          e.preventDefault();
        }}
        className={cx(
          "aui211-move absolute left-0 top-0 z-30 rounded-[12px] bg-ink p-4 text-paper opacity-0 outline-none shadow-[0_18px_40px_-12px_rgb(0_0_0/0.45)] focus-visible:ring-2 focus-visible:ring-brand/60",
          className,
        )}
      >
        <span ref={nub} aria-hidden className="absolute h-3 w-3 rotate-45 rounded-[2px] bg-ink opacity-0" />
        <div key={s.id} className="aui211-in relative">
          <p className="text-[11.5px] tabular-nums text-paper/70">
            Step {current + 1} of {steps.length}
          </p>
          <h3 id={`${uid}-t`} className="mt-1 text-[15px] font-medium tracking-[-0.01em]">
            {s.title}
          </h3>
          <p id={`${uid}-b`} className="mt-1 text-[13px] leading-relaxed text-paper/80">
            {s.body}
          </p>
        </div>
        <div className="relative mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1" aria-hidden>
            {steps.map((x, i) => (
              <span
                key={x.id}
                className={cx("h-1.5 w-1.5 rounded-full transition-[opacity,transform] duration-300", i === current ? "scale-125 bg-paper" : "bg-paper/35")}
                style={{ transitionTimingFunction: EASE }}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            {current === 0 ? (
              <button type="button" onClick={onSkip} className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-paper/80 outline-none transition-[background-color,color] hover:bg-paper/10 hover:text-paper focus-visible:ring-2 focus-visible:ring-brand/60">
                Skip tour
              </button>
            ) : (
              <button type="button" onClick={() => go(current - 1)} className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-paper/80 outline-none transition-[background-color,color] hover:bg-paper/10 hover:text-paper focus-visible:ring-2 focus-visible:ring-brand/60">
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => (last ? onFinish?.() : go(current + 1))}
              className="h-8 rounded-[7px] bg-paper px-3 text-[12.5px] font-medium text-ink outline-none transition-transform duration-150 active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              {last ? finishLabel : "Next"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProductTour;
