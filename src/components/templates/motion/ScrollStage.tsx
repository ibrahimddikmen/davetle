"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ScrollStageProps {
  children: ReactNode;
  className?: string;
  progressBarColor?: string;
}

/**
 * Sayfa kaydırma ilerlemesini GPU dostu CSS değişkeni (--scroll-p) olarak
 * alt bileşenlere aktarır ve üstte ince bir kaydırma çizgisi gösterir.
 */
export default function ScrollStage({
  children,
  className = "",
  progressBarColor = "#C9A24D",
}: ScrollStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      el.style.setProperty("--scroll-p", progress.toFixed(4));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ ["--scroll-p" as string]: "0" }}
      className={`relative overflow-x-hidden ${className}`}
    >
      {/* Üst ince kaydırma ilerleme çizgisi */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[3px] bg-black/5">
        <div
          ref={barRef}
          style={{
            backgroundColor: progressBarColor,
            transform: "scaleX(0)",
          }}
          className="h-full w-full origin-left transition-transform duration-75"
        />
      </div>
      {children}
    </div>
  );
}
