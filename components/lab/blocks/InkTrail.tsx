"use client";

import { useEffect, useRef } from "react";
import { useInView } from "../lab-hooks";

type P = { x: number; y: number; t: number };

/** Pointer leaves a ribbon that thins and fades out. */
export default function InkTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  const visible = useInView(ref);

  useEffect(() => {
    // Off screen or in a hidden tab: no listeners, no frames.
    if (!visible) return;
    const canvas = ref.current!;
    const css = getComputedStyle(canvas);
    const SIG = css.getPropertyValue("--color-signal").trim() || "#c5f82a";
    const ctx = canvas.getContext("2d")!;
    const pts: P[] = [];
    let head = 0; // index of the oldest live point, so expiring is O(1) instead of shift()
    let raf = 0;
    let dpr = 1;
    const LIFE = 700;

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
    };
    const loop = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      while (head < pts.length && now - pts[head].t > LIFE) head++;
      // Compact now and then, so a long scribble doesn't keep every dead point (amortised O(1)).
      if (head > 256) {
        pts.splice(0, head);
        head = 0;
      }
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = head + 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const life = 1 - (now - b.t) / LIFE;
        ctx.strokeStyle = SIG;
        ctx.globalAlpha = Math.max(0, life);
        ctx.lineWidth = 2 + life * 14;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // Every point has faded: drop them and stop until the pointer moves again.
      if (head >= pts.length) {
        pts.length = 0;
        head = 0;
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      // offsetX/Y are relative to the canvas itself, so there is no layout read per event.
      pts.push({ x: e.offsetX, y: e.offsetY, t: performance.now() });
      if (!raf) raf = requestAnimationFrame(loop);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    canvas.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", move);
    };
  }, [visible]);

  return (
    <div className="relative h-full w-full">
      <canvas ref={ref} className="absolute inset-0 h-full w-full [touch-action:none]" />
      <span className="font-medium leading-[0.92] tracking-[-0.05em] pointer-events-none absolute inset-0 flex items-center justify-center text-3xl text-ink/15">draw here</span>
    </div>
  );
}
