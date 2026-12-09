"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/icons/Icon";
import { ISO_SCENES, type IsoScene } from "@/components/isometric/scenes";

// The tile sets the scene's ground, accent and face shades from the site tokens. A pasted copy falls back to white and blue.
const CSS = `
.iso-tile{content-visibility:auto;contain-intrinsic-size:auto 340px;color:var(--color-ink);--iso-paper:var(--color-paper-2);--iso-accent:var(--color-brand);--iso-t:20%;--iso-l:11%;--iso-r:5%}
.iso-art svg{position:absolute;inset:24px;width:calc(100% - 48px);height:calc(100% - 48px)}
html[data-motion="paused"] .iso-art *{animation:none}
html[data-motion="paused"] .iso-art .tr{opacity:0}
.iso-art{transition:transform .4s cubic-bezier(.16,1,.3,1)}
.iso-btn:active .iso-art{transform:scale(.98);transition-duration:.12s}
.iso-toast{transition:opacity .35s cubic-bezier(.16,1,.3,1),transform .5s cubic-bezier(.16,1,.3,1)}
@media (prefers-reduced-motion:reduce){.iso-art,.iso-toast{transition:none}}
`;

/** Animated isometric scenes. Click one to copy its SVG, animation included. */
export default function IsoGrid() {
  const [toast, setToast] = useState({ on: false, text: "" });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const onCopy = useCallback(async (s: IsoScene) => {
    try {
      await navigator.clipboard.writeText(s.svg);
      setToast({ on: true, text: `${s.title} copied as SVG` });
    } catch {
      setToast({ on: true, text: "Clipboard blocked. Try again." });
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast((p) => ({ ...p, on: false })), 1800);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="mt-10">
      <style href="asta-iso-grid" precedence="asta">
        {CSS}
      </style>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={`${ISO_SCENES.length} scenes`}>
        {ISO_SCENES.map((s) => (
          <li key={s.slug} id={s.slug} className="iso-tile">
            <button
              type="button"
              onClick={() => onCopy(s)}
              aria-label={`Copy ${s.title} SVG`}
              className="iso-btn flex h-full w-full flex-col rounded-xl bg-paper-2 text-left shadow-[inset_0_0_0_1px_transparent] hover:shadow-[inset_0_0_0_1px_var(--color-line)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <span aria-hidden className="iso-art relative block aspect-[4/3] w-full" dangerouslySetInnerHTML={{ __html: s.svg }} />
              <span className="flex w-full items-start justify-between gap-3 px-4 pb-4">
                <span className="min-w-0">
                  <span className="block text-[14.5px] font-medium text-ink">{s.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-mute">{s.description}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 rounded-[6px] bg-paper px-2 py-1 text-[12px] text-mute">
                  <Icon name="copy" className="h-3.5 w-3.5" />
                  SVG
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4" aria-live="polite">
        <div
          className="iso-toast flex items-center gap-2 rounded-[9px] bg-ink px-4 py-2.5 text-[14px] text-paper shadow-[0_8px_30px_-10px_rgb(0_0_0/0.4),inset_0_0_0_1px_rgb(255_255_255/0.12)]"
          style={{ opacity: toast.on ? 1 : 0, transform: toast.on ? "none" : "translateY(8px)" }}
        >
          <Icon name="check" className="h-4 w-4 text-[color-mix(in_srgb,var(--color-brand)_45%,var(--color-paper))]" />
          {toast.text}
        </div>
      </div>
    </div>
  );
}
