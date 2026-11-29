"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInView } from "../lab-hooks";

const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-";
const WORDS = ["ASTABYTE", "LAB-2026", "SHIPPING", "JAKARTA ", "ON TIME "];
const EASE = "cubic-bezier(.16,1,.3,1)";

let motionQuery: MediaQueryList | null = null;
const reducedMotion = () => {
  if (typeof matchMedia === "undefined") return false;
  motionQuery ??= matchMedia("(prefers-reduced-motion: reduce)");
  return motionQuery.matches;
};

/** One flap. It flips only when its own character changes, not on every board render. */
function Flap({ c }: { c: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (reducedMotion()) return;
    ref.current?.animate([{ transform: "rotateX(-80deg)", opacity: 0.4 }, { transform: "rotateX(0)", opacity: 1 }], { duration: 120, easing: EASE });
  }, [c]);
  return (
    <span className="relative grid h-12 w-8 place-items-center overflow-hidden bg-paper-2 font-mono text-[22px] font-medium text-ink sm:h-14 sm:w-9">
      <span ref={ref} className="block">
        {c === " " ? " " : c}
      </span>
      <span className="absolute inset-x-0 top-1/2 h-px bg-paper" />
    </span>
  );
}

/** A departure board: each flap steps through the alphabet until it lands. */
export default function SplitFlap() {
  const [cells, setCells] = useState(WORDS[0].split(""));
  const root = useRef<HTMLDivElement>(null);
  const visible = useInView(root);
  const word = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  const go = () => {
    word.current = (word.current + 1) % WORDS.length;
    const target = WORDS[word.current].split("");
    clearInterval(timer.current);
    // Reduced motion: land on the word at once.
    if (reducedMotion()) {
      setCells(target);
      return;
    }
    timer.current = setInterval(() => {
      setCells((cur) => {
        let moving = false;
        const next = cur.map((c, i) => {
          if (c === target[i]) return c;
          moving = true;
          return CHARS[(CHARS.indexOf(c) + 1) % CHARS.length];
        });
        if (!moving) {
          clearInterval(timer.current);
          return cur;
        }
        return next;
      });
    }, 45);
  };

  // Rest while off screen or in a hidden tab.
  useEffect(() => {
    if (!visible) return;
    const auto = setInterval(go, 4200);
    return () => {
      clearInterval(auto);
      clearInterval(timer.current);
    };
  }, [visible]);

  return (
    <div ref={root} className="flex h-full w-full flex-col items-center justify-center gap-5 p-4">
      <button type="button" onClick={go} aria-label="Next word" className="flex gap-[3px] [perspective:400px]">
        {cells.map((c, i) => (
          <Flap key={i} c={c} />
        ))}
      </button>
      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-mute">Click to flip</span>
    </div>
  );
}
