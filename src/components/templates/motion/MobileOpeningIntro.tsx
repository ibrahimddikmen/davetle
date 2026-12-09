"use client";

import { useEffect, useState } from "react";

interface MobileOpeningIntroProps {
  theme: "gold" | "minimal";
  eventLabel: string;
  names: string;
}

/**
 * Basic (Giriş) şablonlar için yalnızca mobil görünümde (<768px) çalışan,
 * dokunmayı engellemeyen ve ~1.25s içinde otomatik kapanan çok sade açılış perdesi.
 */
export default function MobileOpeningIntro({
  theme,
  eventLabel,
  names,
}: MobileOpeningIntroProps) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDone(true);
    }, 1350);

    return () => window.clearTimeout(timer);
  }, []);

  if (done) {
    return null;
  }

  const isGold = theme === "gold";

  return (
    <div
      aria-hidden="true"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) {
          setDone(true);
        }
      }}
      className={`animate-mobile-intro-veil reduced-motion-hidden pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-6 md:hidden ${
        isGold ? "bg-[#FAF6EE]" : "bg-zinc-50"
      }`}
    >
      <div className="animate-mobile-intro-content flex max-w-xs flex-col items-center text-center">
        {isGold ? (
          <svg
            className="mb-3 h-5 w-5 text-[#C9A24D]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"
            />
          </svg>
        ) : null}

        <p
          className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${
            isGold ? "text-[#9A7422]" : "text-zinc-500"
          }`}
        >
          {eventLabel}
        </p>

        <div
          className={`animate-mobile-intro-line my-3 h-px w-16 origin-center ${
            isGold ? "bg-[#C9A24D]" : "bg-zinc-900"
          }`}
        />

        <p
          className={`font-serif text-3xl font-semibold leading-tight ${
            isGold ? "text-[#3A2A10]" : "text-zinc-950"
          }`}
        >
          {names}
        </p>
      </div>
    </div>
  );
}
