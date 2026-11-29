"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

/**
 * True while `ref` is on screen and the tab is visible. Loops and timers stop when it turns false, so a block that
 * is scrolled away or sits in a background tab does no work.
 */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = true;
    const sync = () => setVisible(seen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ref]);
  return visible;
}

/**
 * Pause a demo while someone is using it. `takeOver()` pauses it and restarts the countdown; after `ms` without
 * another call the demo plays again. The countdown lives in an effect keyed on the pause, so when the block is
 * hidden and shown again (the site's motion switch) it starts over instead of leaving the demo paused for good.
 */
export function useTakeOver(ms: number): [paused: boolean, takeOver: () => void] {
  const [paused, setPaused] = useState(false);
  const [touch, setTouch] = useState(0);
  useEffect(() => {
    if (!paused) return;
    const id = setTimeout(() => setPaused(false), ms);
    return () => clearTimeout(id);
  }, [paused, touch, ms]);
  const takeOver = useCallback(() => {
    setPaused(true);
    setTouch((n) => n + 1);
  }, []);
  return [paused, takeOver];
}
