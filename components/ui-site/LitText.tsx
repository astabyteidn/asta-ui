"use client";

import { useEffect, useRef } from "react";

/**
 * A paragraph that lights up word by word (grey to black) as it scrolls through the viewport.
 * `**bold**` segments stay heavier. Plain text for screen readers and without JS.
 */
export default function LitText({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  const words: { w: string; b: boolean }[] = [];
  text.split(/(\*\*[^*]+\*\*)/).forEach((part) => {
    const b = part.startsWith("**");
    part
      .replace(/\*\*/g, "")
      .split(/\s+/)
      .filter(Boolean)
      .forEach((w) => words.push({ w, b }));
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = [...el.querySelectorAll<HTMLSpanElement>("span[data-w]")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      spans.forEach((s) => (s.style.color = "var(--color-ink)"));
      return;
    }
    // The paragraph's page position is measured when it comes near and when it resizes. A scroll frame then
    // costs a subtraction and only recolours the words whose state changed.
    let raf = 0;
    let top = 0;
    let height = 0;
    let lit = 0;
    let listening = false;
    const measure = () => {
      const r = el.getBoundingClientRect();
      top = r.top + window.scrollY;
      height = r.height;
    };
    const paint = () => {
      raf = 0;
      const vh = window.innerHeight;
      // 0 when the top reaches 85% of the viewport, 1 when the bottom reaches 45%.
      const k = Math.min(1, Math.max(0, (vh * 0.85 - (top - window.scrollY)) / (height + vh * 0.4)));
      const next = Math.round(k * spans.length);
      for (let n = Math.min(lit, next); n < Math.max(lit, next); n++) spans[n].style.color = n < next ? "var(--color-ink)" : "";
      lit = next;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onResize = () => {
      measure();
      on();
    };
    const listen = (yes: boolean) => {
      if (yes === listening) return;
      listening = yes;
      if (yes) {
        window.addEventListener("scroll", on, { passive: true });
        window.addEventListener("resize", onResize);
      } else {
        window.removeEventListener("scroll", on);
        window.removeEventListener("resize", onResize);
      }
    };
    // Listen to scroll only while the paragraph is near the viewport.
    const io = new IntersectionObserver(
      ([e]) => {
        // Paint on the way out too, so a fast scroll past still leaves it fully lit (or unlit).
        measure();
        paint();
        listen(e.isIntersecting);
      },
      { rootMargin: "200px 0px" },
    );
    const ro = new ResizeObserver(() => {
      if (!listening) return;
      measure();
      on();
    });
    io.observe(el);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      listen(false);
    };
  }, []);

  return (
    <p ref={ref} className={`ui-lit text-mute ${className}`}>
      {words.map(({ w, b }, n) => (
        <span key={n} data-w className={b ? "font-semibold" : undefined}>
          {w}
          {n < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}
