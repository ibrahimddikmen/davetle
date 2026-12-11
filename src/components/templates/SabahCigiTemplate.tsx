"use client";

import localFont from "next/font/local";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import RsvpForm from "@/components/RsvpForm";
import { getTemplateDisplayInfo } from "./helpers";
import MorningDewBackground from "./sabah-cigi/MorningDewBackground";
import {
  ClosingBotanicalSeal,
  extractCoupleInitials,
  GeometricCornerOrnament,
  OliveBranchAnimatedDivider,
  WaxSealEmblem,
  WhitePetalSvg,
} from "./sabah-cigi/Ornaments";
import type { InvitationTemplateProps } from "./types";

const cormorantGaramond = localFont({
  src: [
    {
      path: "../../fonts/cormorant-garamond-500-normal-latin-ext.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../../fonts/cormorant-garamond-500-normal-latin.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../../fonts/cormorant-garamond-500-italic-latin-ext.woff2",
      weight: "400 700",
      style: "italic",
    },
    {
      path: "../../fonts/cormorant-garamond-500-italic-latin.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-sc-display",
  fallback: ["Georgia", "Cambria", "Times New Roman", "serif"],
});

const lato = localFont({
  src: [
    {
      path: "../../fonts/lato-300-normal-latin-ext.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../fonts/lato-300-normal-latin.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../fonts/lato-400-normal-latin-ext.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/lato-400-normal-latin.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/lato-700-normal-latin-ext.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../fonts/lato-700-normal-latin.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-sc-body",
  fallback: ["ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
});

/**
 * IntersectionObserver tabanlı hafif kaydırma belirme bileşeni.
 * Yalnızca transform ve opacity kullanır.
 */
function DewReveal({
  children,
  delayMs = 0,
  className = "",
  reducedMotion,
  enabled = true,
}: {
  children: ReactNode;
  delayMs?: number;
  className?: string;
  reducedMotion: boolean;
  enabled?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion || !enabled) return;

    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -12px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion, enabled]);

  const isVisible = reducedMotion || (enabled && visible);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: reducedMotion ? "0ms" : `${delayMs}ms`,
        transitionDuration: reducedMotion ? "0ms" : "850ms",
      }}
      className={`transform-gpu transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Çift isimlerini zarif tipografi ve italik "&" vurgusuyla gösteren başlık.
 */
function CoupleNamesDisplay({
  names,
  active,
  reducedMotion,
}: {
  names: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const tokens = useMemo(() => names.trim().split(/(\s+&\s+|\s+ve\s+)/i), [names]);
  const show = reducedMotion || active;

  return (
    <h1
      style={{
        transitionDuration: reducedMotion ? "0ms" : "850ms",
      }}
      className={`sc-display transform-gpu text-[38px] font-medium leading-[1.16] tracking-[0.02em] text-[#2C2C2C] transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-[42px] ${
        show ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
      {tokens.map((token, idx) => {
        const isConnector = /^\s*(?:&|ve)\s*$/i.test(token);
        if (isConnector) {
          return (
            <span
              key={idx}
              className="mx-1.5 font-normal italic text-[#7A8B76]"
            >
              {token.trim()}
            </span>
          );
        }
        return <span key={idx}>{token}</span>;
      })}
    </h1>
  );
}

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeCountdown(dateStr: string, timeStr: string): CountdownState {
  const safeTime = /^\d{2}:\d{2}/.test(timeStr) ? timeStr.slice(0, 5) : "14:00";
  const target = new Date(`${dateStr}T${safeTime}:00`);
  if (Number.isNaN(target.getTime())) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }

  const diffMs = target.getTime() - Date.now();
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return { days, hours, minutes, seconds, isPast: false };
}

function CountdownDigit({
  value,
  reducedMotion,
}: {
  value: string;
  reducedMotion: boolean;
}) {
  return (
    <span
      key={reducedMotion ? "static" : value}
      className={`sc-display block text-[26px] font-medium leading-none text-[#2C2C2C] ${
        reducedMotion ? "" : "sc-digit-fade"
      }`}
    >
      {value}
    </span>
  );
}

function CountdownSection({
  date,
  time,
  reducedMotion,
}: {
  date: string;
  time: string;
  reducedMotion: boolean;
}) {
  const [countdown, setCountdown] = useState<CountdownState | null>(null);

  useEffect(() => {
    let timerId: number | null = null;

    const update = () => {
      setCountdown(computeCountdown(date, time));
    };

    const start = () => {
      update();
      if (timerId !== null) window.clearInterval(timerId);
      timerId = window.setInterval(update, 1000);
    };

    const stop = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    if (!document.hidden) {
      start();
    } else {
      update();
    }

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [date, time]);

  const items = [
    { label: "Gün", value: countdown ? String(countdown.days) : "--" },
    {
      label: "Saat",
      value: countdown ? String(countdown.hours).padStart(2, "0") : "--",
    },
    {
      label: "Dakika",
      value: countdown ? String(countdown.minutes).padStart(2, "0") : "--",
    },
    {
      label: "Saniye",
      value: countdown ? String(countdown.seconds).padStart(2, "0") : "--",
    },
  ];

  return (
    <section
      aria-label="Etkinliğe Geri Sayım"
      className="relative rounded-3xl border border-[#C5A880]/40 bg-white/80 px-5 py-7 text-center shadow-[0_14px_40px_-26px_rgba(44,44,44,0.16)] backdrop-blur-sm"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#7A8B76]">
        {countdown?.isPast ? "Mutlu Günümüz Geldi" : "Buluşmaya Kalan Zaman"}
      </p>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#C5A880]/30 bg-[#FAF9F6]/90 px-2 py-3"
          >
            <CountdownDigit value={item.value} reducedMotion={reducedMotion} />
            <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A8B76]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * "Katılıyorum" yanıtı sonrası ekranın üstünden süzülen bir tutam beyaz çiçek yaprağı.
 */
const CELEBRATION_PETALS = [
  { id: 1, left: "12%", delay: "0ms", duration: "2200ms", size: 22, drift: "24px", variant: 0 as const },
  { id: 2, left: "24%", delay: "140ms", duration: "2450ms", size: 18, drift: "-18px", variant: 1 as const },
  { id: 3, left: "36%", delay: "80ms", duration: "2150ms", size: 24, drift: "20px", variant: 0 as const },
  { id: 4, left: "48%", delay: "220ms", duration: "2500ms", size: 20, drift: "-26px", variant: 1 as const },
  { id: 5, left: "60%", delay: "40ms", duration: "2300ms", size: 22, drift: "16px", variant: 0 as const },
  { id: 6, left: "72%", delay: "180ms", duration: "2400ms", size: 19, drift: "-22px", variant: 1 as const },
  { id: 7, left: "84%", delay: "100ms", duration: "2250ms", size: 23, drift: "18px", variant: 0 as const },
  { id: 8, left: "28%", delay: "320ms", duration: "2350ms", size: 17, drift: "14px", variant: 1 as const },
  { id: 9, left: "54%", delay: "290ms", duration: "2280ms", size: 21, drift: "-15px", variant: 0 as const },
  { id: 10, left: "78%", delay: "360ms", duration: "2420ms", size: 18, drift: "-20px", variant: 1 as const },
];

function RsvpPetalShower({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {CELEBRATION_PETALS.map((p) => (
        <div
          key={p.id}
          style={
            {
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              animationDuration: p.duration,
              "--sc-drift": p.drift,
            } as CSSProperties
          }
          className="sc-petal-fall absolute -top-8"
        >
          <WhitePetalSvg variant={p.variant} className="h-full w-full" />
        </div>
      ))}
    </div>
  );
}

/**
 * Sağ üstte açık temaya uyumlu müzik aç/kapat butonu.
 * Otomatik çalma yoktur; kullanıcı dokununca fade-in/fade-out ile çalar.
 * document.hidden olduğunda durur, dönünce devam eder.
 */
function MusicToggleButton({ musicUrl }: { musicUrl?: string }) {
  const cleanUrl = musicUrl?.trim() ?? "";
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number>(0);
  const isPlayingRef = useRef(false);
  const wasPlayingBeforeHideRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = 0;
    }
  }, []);

  const fadeVolume = useCallback(
    (
      audio: HTMLAudioElement,
      from: number,
      to: number,
      durationMs: number,
      onDone?: () => void
    ) => {
      cancelFade();
      const start = performance.now();
      audio.volume = from;

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        audio.volume = from + (to - from) * progress;
        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = 0;
          onDone?.();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade]
  );

  useEffect(() => {
    if (!cleanUrl) return;

    const audio = new Audio(cleanUrl);
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0;
    audioRef.current = audio;

    const handleVisibility = () => {
      const current = audioRef.current;
      if (!current) return;

      if (document.hidden) {
        if (isPlayingRef.current) {
          wasPlayingBeforeHideRef.current = true;
          cancelFade();
          current.pause();
          current.volume = 0;
          isPlayingRef.current = false;
          setIsPlaying(false);
        }
      } else if (wasPlayingBeforeHideRef.current) {
        wasPlayingBeforeHideRef.current = false;
        current
          .play()
          .then(() => {
            isPlayingRef.current = true;
            setIsPlaying(true);
            fadeVolume(current, 0, 0.55, 600);
          })
          .catch(() => {
            isPlayingRef.current = false;
            setIsPlaying(false);
          });
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelFade();
      document.removeEventListener("visibilitychange", handleVisibility);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [cleanUrl, cancelFade, fadeVolume]);

  if (!cleanUrl) return null;

  const handleToggle = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlayingRef.current) {
      wasPlayingBeforeHideRef.current = false;
      isPlayingRef.current = false;
      setIsPlaying(false);
      fadeVolume(audio, audio.volume, 0, 450, () => {
        audio.pause();
      });
    } else {
      audio
        .play()
        .then(() => {
          isPlayingRef.current = true;
          setIsPlaying(true);
          fadeVolume(audio, 0, 0.55, 650);
        })
        .catch(() => {
          isPlayingRef.current = false;
          setIsPlaying(false);
        });
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? "Müziği kapat" : "Müziği aç"}
      title={isPlaying ? "Müziği kapat" : "Müziği aç"}
      className="fixed right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A880]/60 bg-white/75 text-[#2C2C2C] shadow-[0_8px_22px_-6px_rgba(44,44,44,0.16)] backdrop-blur-md transition hover:border-[#7A8B76] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A8B76] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6]"
    >
      {isPlaying ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
          className="h-4 w-4 text-[#7A8B76]"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11 5L6 9H2v6h4l5 4V5z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.5 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
          className="h-4 w-4 text-[#2C2C2C]"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11 5L6 9H2v6h4l5 4V5z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M22 9l-6 6M16 9l6 6"
          />
        </svg>
      )}
    </button>
  );
}

export default function SabahCigiTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);
  const initials = useMemo(
    () => extractCoupleInitials(invitation.names),
    [invitation.names]
  );

  const [isOpened, setIsOpened] = useState(false);
  const [isOpeningAnim, setIsOpeningAnim] = useState(false);
  const [showPetalShower, setShowPetalShower] = useState(false);
  const [rsvpThankYouMessage, setRsvpThankYouMessage] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  function handleOpenSeal() {
    if (isOpened || isOpeningAnim) return;

    if (reducedMotion) {
      setIsOpened(true);
      return;
    }

    setIsOpeningAnim(true);
    openTimerRef.current = window.setTimeout(() => {
      setIsOpened(true);
    }, 1080);
  }

  function handleRsvpSubmitted(attending: boolean) {
    if (!attending) return;
    setRsvpThankYouMessage(true);
    if (!reducedMotion) {
      setShowPetalShower(true);
      window.setTimeout(() => {
        setShowPetalShower(false);
      }, 2800);
    }
  }

  return (
    <div
      className={`${cormorantGaramond.variable} ${lato.variable} sc-body relative overflow-x-clip bg-gradient-to-b from-[#FAF9F6] via-[#F7F4EF] to-[#F3EFEA] text-[#2C2C2C] ${
        !isOpened ? "h-[100dvh] overflow-y-hidden" : "min-h-screen"
      }`}
    >
      <style jsx global>{`
        .sc-display {
          font-family: var(--font-sc-display), Georgia, Cambria, "Times New Roman", serif;
        }
        .sc-body {
          font-family: var(--font-sc-body), ui-sans-serif, system-ui, -apple-system, sans-serif;
        }
        @keyframes sc-beam-breathe {
          0%, 100% {
            opacity: 0.42;
          }
          50% {
            opacity: 0.78;
          }
        }
        .sc-beam-breathe-1 {
          animation: sc-beam-breathe 10s ease-in-out infinite;
        }
        .sc-beam-breathe-2 {
          animation: sc-beam-breathe 13s ease-in-out 2s infinite;
        }
        .sc-beam-breathe-3 {
          animation: sc-beam-breathe 15s ease-in-out 4s infinite;
        }
        @keyframes sc-digit-fade {
          0% {
            opacity: 0.35;
          }
          100% {
            opacity: 1;
          }
        }
        .sc-digit-fade {
          animation: sc-digit-fade 360ms ease-out;
        }
        @keyframes sc-petal-fall {
          0% {
            opacity: 0;
            transform: translate3d(0, -10px, 0) rotate(0deg);
          }
          15% {
            opacity: 0.95;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--sc-drift, 20px), 105vh, 0) rotate(220deg);
          }
        }
        .sc-petal-fall {
          animation-name: sc-petal-fall;
          animation-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94);
          animation-fill-mode: forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .sc-beam-breathe-1,
          .sc-beam-breathe-2,
          .sc-beam-breathe-3,
          .sc-digit-fade,
          .sc-petal-fall {
            animation: none !important;
          }
        }
      `}</style>

      {/* Sabit, sürekli hareketli sabah bahçesi arka planı */}
      <MorningDewBackground reducedMotion={reducedMotion} />

      {/* Sağ üstte opsiyonel müzik butonu (yalnızca musicUrl varsa görünür) */}
      <MusicToggleButton musicUrl={invitation.musicUrl} />

      {/* Katılıyorum sonrası çiçek yaprağı yağmuru */}
      <RsvpPetalShower active={showPetalShower} />

      {/* 1. Açılış Ekranı (Ortadan iki yana açılan zarf kanatları + balmumu mühür) */}
      {!isOpened && (
        <section
          aria-label="Davetiye Açılış Ekranı"
          className={`fixed inset-0 z-20 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 py-10 ${
            isOpeningAnim ? "pointer-events-none" : ""
          }`}
        >
          {/* Sol zarf kanadı (mühre basılınca ekranın soluna kayar) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 transform-gpu bg-gradient-to-br from-[#FAF9F6] via-[#F7F4EF] to-[#EFE8DC] shadow-[10px_0_30px_-10px_rgba(143,115,75,0.22)] transition-transform duration-[950ms] delay-100 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpeningAnim ? "-translate-x-full" : "translate-x-0"
            }`}
          >
            <span className="absolute inset-y-0 right-0 block w-px bg-gradient-to-b from-transparent via-[#C5A880]/75 to-transparent" />
          </div>

          {/* Sağ zarf kanadı (mühre basılınca ekranın sağına kayar) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 transform-gpu bg-gradient-to-bl from-[#FAF9F6] via-[#F7F4EF] to-[#EFE8DC] shadow-[-10px_0_30px_-10px_rgba(143,115,75,0.22)] transition-transform duration-[950ms] delay-100 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpeningAnim ? "translate-x-full" : "translate-x-0"
            }`}
          >
            <span className="absolute inset-y-0 left-0 block w-px bg-gradient-to-b from-transparent via-[#E5D3B3]/85 to-transparent" />
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[390px] flex-col items-center text-center">
            <p
              className={`mb-8 text-[11px] font-bold uppercase tracking-[0.26em] text-[#7A8B76] transition-opacity duration-300 ${
                isOpeningAnim ? "opacity-0" : "opacity-100"
              }`}
            >
              {eventLabel} Davetiyesi
            </p>

            <button
              type="button"
              onClick={handleOpenSeal}
              aria-label={`${invitation.names} davetiyesini açmak için balmumu mühre dokunun`}
              className={`group relative flex flex-col items-center rounded-full p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A8B76] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FAF9F6] transition-[transform,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isOpeningAnim
                  ? "scale-110 opacity-0"
                  : "scale-100 opacity-100 hover:scale-[1.03] active:scale-[0.97]"
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-3 rounded-full bg-[#C5A880]/15 transition-transform duration-500 group-hover:scale-110"
              />
              <WaxSealEmblem
                initials={initials}
                className="relative h-32 w-32 drop-shadow-[0_14px_24px_rgba(143,115,75,0.28)]"
              />
            </button>

            <p
              className={`mt-7 text-xs tracking-[0.14em] text-[#57544F] transition-opacity duration-300 ${
                isOpeningAnim ? "opacity-0" : "opacity-100"
              }`}
            >
              Davetiyeyi açmak için mühre dokun
            </p>
          </div>
        </section>
      )}

      {/* Davetiye İçeriği (390px mobil öncelikli dar sütun) */}
      <main
        aria-hidden={!isOpened}
        className={`relative z-10 mx-auto w-full max-w-[390px] px-4 pb-16 pt-12 ${
          !isOpened ? "pointer-events-none select-none" : ""
        }`}
      >
          {/* 2. İsimler Bölümü */}
          <DewReveal delayMs={0} enabled={isOpened} reducedMotion={reducedMotion}>
            <section
              aria-label="Çift İsimleri ve Davet Mesajı"
              className="relative overflow-hidden rounded-[28px] border border-[#C5A880]/40 bg-white/82 px-6 py-10 text-center shadow-[0_18px_48px_-28px_rgba(44,44,44,0.18)] backdrop-blur-sm"
            >
              <GeometricCornerOrnament className="pointer-events-none absolute left-3 top-3 h-10 w-10" />
              <GeometricCornerOrnament className="pointer-events-none absolute right-3 top-3 h-10 w-10 rotate-90" />

              <span className="inline-block rounded-full border border-[#7A8B76]/30 bg-[#FAF9F6] px-4 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#7A8B76]">
                {eventLabel} Davetiyesi
              </span>

              <div className="mt-6">
                <CoupleNamesDisplay
                  names={invitation.names}
                  active={isOpened}
                  reducedMotion={reducedMotion}
                />
              </div>

              <div className="my-5 flex justify-center">
                <OliveBranchAnimatedDivider
                  active={isOpened}
                  reducedMotion={reducedMotion}
                  className="h-9 w-60"
                />
              </div>

              <DewReveal delayMs={180} enabled={isOpened} reducedMotion={reducedMotion}>
                <p className="mx-auto max-w-[300px] text-[14px] leading-relaxed text-[#46443F]">
                  {invitation.message}
                </p>
              </DewReveal>
            </section>
          </DewReveal>

          {/* 3. Tarih, Saat ve Mekan Bölümü */}
          <DewReveal delayMs={180} enabled={isOpened} reducedMotion={reducedMotion} className="mt-7">
            <section
              aria-label="Tarih, Saat ve Mekan Bilgileri"
              className="space-y-5 rounded-[28px] border border-[#C5A880]/40 bg-white/82 px-6 py-8 text-center shadow-[0_16px_44px_-26px_rgba(44,44,44,0.16)] backdrop-blur-sm"
            >
              <DewReveal delayMs={220} enabled={isOpened} reducedMotion={reducedMotion}>
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#7A8B76]">
                  Tarih
                </p>
                <p className="sc-display mt-1.5 text-[26px] font-medium text-[#2C2C2C]">
                  {formattedDate}
                </p>
              </DewReveal>

              <DewReveal delayMs={280} enabled={isOpened} reducedMotion={reducedMotion}>
                <div className="mx-auto h-px w-16 bg-gradient-to-r from-transparent via-[#C5A880]/70 to-transparent" />
                <div className="pt-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#7A8B76]">
                    Saat
                  </p>
                  <p className="sc-display mt-1 text-[26px] font-medium text-[#2C2C2C]">
                    {invitation.time}
                  </p>
                </div>
              </DewReveal>

              <DewReveal delayMs={340} enabled={isOpened} reducedMotion={reducedMotion}>
                <div className="mx-auto h-px w-16 bg-gradient-to-r from-transparent via-[#C5A880]/70 to-transparent" />
                <div className="pt-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#7A8B76]">
                    Mekan
                  </p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#46443F]">
                    {invitation.venueName}
                  </p>
                </div>
              </DewReveal>

              <DewReveal delayMs={400} enabled={isOpened} reducedMotion={reducedMotion}>
                <div className="pt-2">
                  <a
                    href={safeMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${invitation.venueName} için Google Haritalar'da yol tarifi al`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#C5A880] bg-[#FAF9F6] px-4 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#2C2C2C] transition hover:border-[#7A8B76] hover:bg-[#F3EFEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A8B76] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      aria-hidden="true"
                      className="h-4 w-4 text-[#7A8B76]"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z"
                      />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                    Yol tarifi al
                  </a>
                </div>
              </DewReveal>
            </section>
          </DewReveal>

          {/* 4. Canlı Geri Sayım */}
          <DewReveal delayMs={320} enabled={isOpened} reducedMotion={reducedMotion} className="mt-7">
            <CountdownSection
              date={invitation.date}
              time={invitation.time}
              reducedMotion={reducedMotion}
            />
          </DewReveal>

          {/* 5. Katılım Durumu (RSVP) + Zarif Teşekkür Mesajı */}
          <DewReveal delayMs={440} enabled={isOpened} reducedMotion={reducedMotion} className="mt-7">
            <section aria-label="Katılım Durumu">
              {rsvpSection ?? (
                <RsvpForm
                  invitationSlug={invitation.slug}
                  theme="sabah-cigi"
                  onSubmitted={handleRsvpSubmitted}
                />
              )}

              {rsvpThankYouMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 rounded-2xl border border-[#C5A880]/45 bg-white/90 px-5 py-4 text-center shadow-sm"
                >
                  <p className="sc-display text-lg font-medium italic text-[#2C2C2C]">
                    Katılımınız için yürekten teşekkür ederiz; bu güzel sabahı
                    sizinle paylaşmak için sabırsızlanıyoruz.
                  </p>
                </div>
              )}
            </section>
          </DewReveal>

          {/* 6. Kapanış */}
          <DewReveal delayMs={540} enabled={isOpened} reducedMotion={reducedMotion}>
            <footer className="mt-9 rounded-[26px] border border-[#C5A880]/35 bg-white/75 px-6 py-8 text-center backdrop-blur-sm">
              <ClosingBotanicalSeal className="mx-auto h-14 w-36" />
              <p className="sc-display mt-3 text-[20px] font-medium italic text-[#2C2C2C]">
                Bu özel günde yanımızda olacağınız için teşekkür ederiz.
              </p>
              <p className="mt-2 text-xs tracking-[0.16em] text-[#7A8B76]">
                {invitation.names}
              </p>
              <p className="mt-6 text-[11px] text-[#6E6A63]">
                <Link
                  href="/"
                  className="font-bold text-[#7A8B76] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A8B76]"
                >
                  davetle.tr
                </Link>{" "}
                ile hazırlandı
              </p>
            </footer>
          </DewReveal>
        </main>
    </div>
  );
}
