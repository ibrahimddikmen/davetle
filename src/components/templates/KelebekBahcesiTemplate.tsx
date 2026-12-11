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
import NightGardenBackground from "./kelebek-bahcesi/NightGardenBackground";
import {
  ClosingGoldBranch,
  CornerFloralFrame,
  FloralDivider,
  WaxSealEmblem,
} from "./kelebek-bahcesi/Ornaments";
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
  variable: "--font-kb-display",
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
  variable: "--font-kb-body",
  fallback: ["ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
});

interface BurstParticle {
  id: number;
  tx: string;
  ty: string;
  size: number;
  color: string;
  delayMs: number;
}

const BURST_PARTICLES: BurstParticle[] = [
  { id: 1, tx: "0px", ty: "-86px", size: 7, color: "#F6DF9A", delayMs: 0 },
  { id: 2, tx: "52px", ty: "-72px", size: 6, color: "#F2B8C6", delayMs: 30 },
  { id: 3, tx: "84px", ty: "-28px", size: 8, color: "#E8C670", delayMs: 20 },
  { id: 4, tx: "88px", ty: "24px", size: 6, color: "#FFF3CC", delayMs: 50 },
  { id: 5, tx: "56px", ty: "68px", size: 7, color: "#F2B8C6", delayMs: 40 },
  { id: 6, tx: "12px", ty: "84px", size: 5, color: "#7AD7CF", delayMs: 60 },
  { id: 7, tx: "-44px", ty: "72px", size: 7, color: "#E8C670", delayMs: 35 },
  { id: 8, tx: "-82px", ty: "32px", size: 6, color: "#F2B8C6", delayMs: 15 },
  { id: 9, tx: "-86px", ty: "-22px", size: 8, color: "#F6DF9A", delayMs: 45 },
  { id: 10, tx: "-54px", ty: "-68px", size: 6, color: "#CBB2F0", delayMs: 25 },
  { id: 11, tx: "28px", ty: "-44px", size: 4, color: "#FFF8E1", delayMs: 70 },
  { id: 12, tx: "-32px", ty: "-42px", size: 5, color: "#F2B8C6", delayMs: 65 },
  { id: 13, tx: "40px", ty: "36px", size: 4, color: "#E8C670", delayMs: 80 },
  { id: 14, tx: "-38px", ty: "40px", size: 5, color: "#7AD7CF", delayMs: 55 },
];

function SparkleBurstOverlay({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
    >
      {BURST_PARTICLES.map((p) => (
        <span
          key={p.id}
          style={
            {
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              "--kb-tx": p.tx,
              "--kb-ty": p.ty,
              animationDelay: `${p.delayMs}ms`,
            } as CSSProperties
          }
          className="kb-sparkle-burst absolute rounded-full"
        />
      ))}
    </div>
  );
}

/**
 * IntersectionObserver tabanlı hafif kaydırma belirme bileşeni.
 * Sadece transform ve opacity kullanır.
 */
function GardenReveal({
  children,
  delayMs = 0,
  className = "",
  reducedMotion,
}: {
  children: ReactNode;
  delayMs?: number;
  className?: string;
  reducedMotion: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;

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
      { threshold: 0.14, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const isVisible = reducedMotion || visible;

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: reducedMotion ? "0ms" : `${delayMs}ms`,
        transitionDuration: reducedMotion ? "0ms" : "760ms",
      }}
      className={`transform-gpu transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Çift isimlerini harf harf yumuşakça (opacity + translateY) gösteren başlık.
 */
function AnimatedCoupleNames({
  names,
  active,
  reducedMotion,
}: {
  names: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const words = useMemo(() => names.split(" "), [names]);
  let charCounter = 0;

  return (
    <h1
      aria-label={names}
      className="kb-display text-4xl font-semibold leading-[1.14] tracking-[0.02em] text-[#FFF8EB] sm:text-[46px]"
    >
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
          {Array.from(word).map((ch, cIdx) => {
            const index = charCounter++;
            const delayMs = reducedMotion ? 0 : Math.min(index * 48, 950);
            const isAmpersand = ch === "&";

            return (
              <span
                key={`${wIdx}-${cIdx}`}
                aria-hidden="true"
                style={{
                  transitionDelay: `${delayMs}ms`,
                  transitionDuration: reducedMotion ? "0ms" : "640ms",
                }}
                className={`inline-block transform-gpu transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isAmpersand ? "px-1 font-normal italic text-[#EED082]" : ""
                } ${
                  active
                    ? "translate-y-0 opacity-100"
                    : "translate-y-3 opacity-0"
                }`}
              >
                {ch}
              </span>
            );
          })}
          {wIdx < words.length - 1 && (
            <span aria-hidden="true" className="inline-block w-2.5" />
          )}
        </span>
      ))}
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
  const safeTime = /^\d{2}:\d{2}/.test(timeStr) ? timeStr.slice(0, 5) : "19:00";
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

function CountdownSection({
  date,
  time,
}: {
  date: string;
  time: string;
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
      className="relative overflow-hidden rounded-3xl border border-[#E5C26F]/25 bg-[#061822]/85 px-5 py-7 text-center shadow-[0_20px_50px_-24px_rgba(0,0,0,0.65)] backdrop-blur-md"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#F2B8C6]">
        Büyük Güne Kalan
      </p>
      <h2 className="kb-display mt-1.5 text-2xl font-semibold text-[#FFF8EB]">
        Geri Sayım
      </h2>

      {countdown?.isPast ? (
        <p className="mt-4 text-sm leading-relaxed text-[#E4E9EC]">
          Bu özel gün geldi çattı. Mutluluğumuzu paylaştığınız için teşekkür
          ederiz.
        </p>
      ) : (
        <div
          role="timer"
          aria-live="off"
          className="mt-5 grid grid-cols-4 gap-2.5"
        >
          {items.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E5C26F]/25 bg-[#041118]/90 px-2 py-3.5"
            >
              <p className="kb-display text-2xl font-semibold tabular-nums text-[#F4D688] sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C8D5DB]">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function MusicToggleButton({ musicUrl }: { musicUrl?: string }) {
  const cleanUrl = musicUrl?.trim() ?? "";
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number>(0);
  const wasPlayingBeforeHideRef = useRef(false);
  const isPlayingRef = useRef(false);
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
            fadeVolume(current, 0, 0.6, 550);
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
          fadeVolume(audio, 0, 0.6, 650);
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
      className="fixed right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#E5C26F]/50 bg-[#061822]/85 text-[#F4D688] shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition hover:border-[#F4D688] hover:bg-[#0B2736] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D688] focus-visible:ring-offset-2 focus-visible:ring-offset-[#041315]"
    >
      {isPlaying ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
          className="h-4 w-4"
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
          strokeWidth="1.8"
          aria-hidden="true"
          className="h-4 w-4"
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

export default function KelebekBahcesiTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);

  const [isOpened, setIsOpened] = useState(false);
  const [isOpeningBurst, setIsOpeningBurst] = useState(false);
  const [showMobileOpenGlow, setShowMobileOpenGlow] = useState(false);
  const [celebratingRsvp, setCelebratingRsvp] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const contentTopRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  function handleOpenCard() {
    if (isOpened) return;

    if (reducedMotion) {
      setIsOpened(true);
      return;
    }

    setIsOpeningBurst(true);
    window.setTimeout(() => {
      setIsOpened(true);
      setShowMobileOpenGlow(true);
    }, 340);
    window.setTimeout(() => {
      setIsOpeningBurst(false);
      setShowMobileOpenGlow(false);
    }, 1050);
  }

  function handleRsvpSubmitted() {
    if (reducedMotion) return;
    setCelebratingRsvp(true);
    window.setTimeout(() => {
      setCelebratingRsvp(false);
    }, 1400);
  }

  return (
    <div
      className={`${cormorantGaramond.variable} ${lato.variable} kb-body relative min-h-screen overflow-x-clip bg-gradient-to-b from-[#041315] via-[#071D26] to-[#0B1A30] text-[#F7F2E8]`}
    >
      {/* Sayfa boyunca sabit, sürekli hareketli büyülü gece bahçesi katmanı */}
      <NightGardenBackground />

      {/* Sağ üstte opsiyonel müzik aç/kapat düğmesi (yalnızca musicUrl varsa görünür) */}
      <MusicToggleButton musicUrl={invitation.musicUrl} />

      {/* 1. Açılış Ekranı: Tam ekran mühürlü kapalı kart */}
      {!isOpened && (
        <section
          aria-label="Davetiye Açılış Kartı"
          className="relative z-20 flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-10"
        >
          <div className="relative mx-auto w-full max-w-[390px]">
            <SparkleBurstOverlay active={isOpeningBurst} />

            <button
              type="button"
              onClick={handleOpenCard}
              aria-label={`${invitation.names} davetiyesini açmak için dokunun`}
              className={`group relative block w-full touch-manipulation cursor-pointer overflow-hidden rounded-[28px] border border-[#E5C26F]/45 bg-gradient-to-b from-[#082229]/95 via-[#071B26]/95 to-[#0B1A30]/95 px-7 py-12 text-center shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)] backdrop-blur-md transition-[opacity,transform] duration-500 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D688] focus-visible:ring-offset-4 focus-visible:ring-offset-[#041315] ${
                isOpeningBurst ? "scale-[1.03] opacity-0" : "scale-100 opacity-100"
              }`}
            >
              {/* İç altın ince çerçeve */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#E5C26F]/25"
              />

              {/* Köşe çiçek ve dal süslemeleri */}
              <div className="pointer-events-none absolute left-2 top-2">
                <CornerFloralFrame position="top-left" />
              </div>
              <div className="pointer-events-none absolute right-2 top-2">
                <CornerFloralFrame position="top-right" />
              </div>
              <div className="pointer-events-none absolute bottom-2 left-2">
                <CornerFloralFrame position="bottom-left" />
              </div>
              <div className="pointer-events-none absolute bottom-2 right-2">
                <CornerFloralFrame position="bottom-right" />
              </div>

              <div className="relative z-10 flex flex-col items-center">
                <span className="inline-block rounded-full border border-[#E5C26F]/35 bg-[#041315]/75 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.26em] text-[#F2B8C6]">
                  {eventLabel} Davetiyesi
                </span>

                <p className="kb-display mt-6 text-3xl font-semibold tracking-wide text-[#FFF8EB] sm:text-[34px]">
                  {invitation.names}
                </p>

                <p className="mt-2 text-xs tracking-[0.18em] text-[#D8E2E6]">
                  {formattedDate}
                </p>

                {/* Ortada mühürlü kelebek amblemi */}
                <div className="my-8 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  <WaxSealEmblem className="h-24 w-24" />
                </div>

                {/* Altta "Açmak için dokunun" ve nabız gibi atan küçük simge */}
                <div className="flex flex-col items-center gap-2.5">
                  <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#F4D688]">
                    Açmak için dokunun
                  </span>
                  <span
                    aria-hidden="true"
                    className="kb-pulse-icon inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5C26F]/45 bg-[#E5C26F]/12 text-[#F4D688]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-4 w-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4v16m0 0l-5-5m5 5l5-5"
                      />
                    </svg>
                  </span>
                </div>
              </div>
            </button>
          </div>
        </section>
      )}

      {/* Açıldıktan sonra görünen mobil öncelikli dar sütun davetiye akışı */}
      {isOpened && showMobileOpenGlow && !reducedMotion && (
        <div
          aria-hidden="true"
          className="kb-mobile-open-glow pointer-events-none fixed inset-0 z-30 bg-[radial-gradient(circle_at_center,rgba(244,214,136,0.22)_0%,rgba(6,24,34,0.45)_45%,transparent_75%)] md:hidden"
        />
      )}

      {isOpened && (
        <main
          ref={contentTopRef}
          className={`relative z-10 mx-auto w-full max-w-[430px] px-4 pb-16 pt-8 sm:px-5 sm:pt-12 ${
            reducedMotion ? "" : "kb-mobile-open-enter"
          }`}
        >
          {/* 2. İsimler Bölümü */}
          <section
            aria-label="Çift İsimleri ve Davet Mesajı"
            className="relative overflow-hidden rounded-[30px] border border-[#E5C26F]/30 bg-[#061822]/85 px-6 py-10 text-center shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] backdrop-blur-md"
          >
            <div className="pointer-events-none absolute left-1.5 top-1.5">
              <CornerFloralFrame position="top-left" />
            </div>
            <div className="pointer-events-none absolute right-1.5 top-1.5">
              <CornerFloralFrame position="top-right" />
            </div>
            <div className="pointer-events-none absolute bottom-1.5 left-1.5">
              <CornerFloralFrame position="bottom-left" />
            </div>
            <div className="pointer-events-none absolute bottom-1.5 right-1.5">
              <CornerFloralFrame position="bottom-right" />
            </div>

            <div className="relative z-10">
              <span className="inline-block rounded-full border border-[#E5C26F]/35 bg-[#041315]/80 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.26em] text-[#F2B8C6]">
                {eventLabel} Davetiyesi
              </span>

              <div className="mt-6">
                <AnimatedCoupleNames
                  names={invitation.names}
                  active={isOpened}
                  reducedMotion={reducedMotion}
                />
              </div>

              <div className="my-5">
                <FloralDivider />
              </div>

              <GardenReveal delayMs={180} reducedMotion={reducedMotion}>
                <p className="mx-auto max-w-[310px] text-sm leading-relaxed text-[#E2ECEF] sm:text-[15px]">
                  {invitation.message}
                </p>
              </GardenReveal>

              <p
                aria-hidden="true"
                className="mt-7 text-[11px] font-bold uppercase tracking-[0.24em] text-[#EED082]/80"
              >
                Detaylar için kaydırın ↓
              </p>
            </div>
          </section>

          {/* 3. Tarih, Saat ve Mekan Bölümü */}
          <section
            aria-label="Tarih, Saat ve Mekan Bilgileri"
            className="mt-7 space-y-4 rounded-[28px] border border-[#E5C26F]/25 bg-[#061822]/85 px-6 py-8 text-center shadow-[0_20px_50px_-24px_rgba(0,0,0,0.7)] backdrop-blur-md"
          >
            <GardenReveal delayMs={0} reducedMotion={reducedMotion}>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2B8C6]">
                  Tarih
                </p>
                <p className="kb-display mt-1.5 text-2xl font-semibold text-[#FFF8EB]">
                  {formattedDate}
                </p>
              </div>
            </GardenReveal>

            <GardenReveal delayMs={110} reducedMotion={reducedMotion}>
              <div className="mx-auto my-1 h-px w-16 bg-gradient-to-r from-transparent via-[#E5C26F]/55 to-transparent" />
              <div className="pt-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2B8C6]">
                  Saat
                </p>
                <p className="kb-display mt-1 text-2xl font-semibold text-[#F4D688]">
                  {invitation.time}
                </p>
              </div>
            </GardenReveal>

            <GardenReveal delayMs={220} reducedMotion={reducedMotion}>
              <div className="mx-auto my-1 h-px w-16 bg-gradient-to-r from-transparent via-[#E5C26F]/55 to-transparent" />
              <div className="pt-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2B8C6]">
                  Mekan
                </p>
                <p className="mt-1.5 text-sm font-normal leading-relaxed text-[#EDF3F5] sm:text-[15px]">
                  {invitation.venueName}
                </p>
              </div>
            </GardenReveal>

            <GardenReveal delayMs={320} reducedMotion={reducedMotion}>
              <div className="pt-3">
                <a
                  href={safeMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${invitation.venueName} için Google Haritalar'da yol tarifi al`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5C26F]/55 bg-gradient-to-r from-[#C99F45]/20 via-[#E5C26F]/25 to-[#C99F45]/20 px-4 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#FFF6DC] transition hover:border-[#F4D688] hover:bg-[#E5C26F]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D688] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061822]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                    className="h-4 w-4 text-[#F4D688]"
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
            </GardenReveal>
          </section>

          {/* 4. Canlı Geri Sayım Bölümü */}
          <GardenReveal delayMs={80} reducedMotion={reducedMotion} className="mt-7">
            <CountdownSection date={invitation.date} time={invitation.time} />
          </GardenReveal>

          {/* 5. Katılım Durumu (RSVP) + Kısa Kutlama Animasyonu */}
          <GardenReveal
            delayMs={100}
            reducedMotion={reducedMotion}
            className="relative mt-7"
          >
            <section aria-label="Katılım Durumu" className="relative">
              <SparkleBurstOverlay active={celebratingRsvp} />
              {rsvpSection ?? (
                <RsvpForm
                  invitationSlug={invitation.slug}
                  theme="kelebek-bahcesi"
                  onSubmitted={handleRsvpSubmitted}
                />
              )}
            </section>
          </GardenReveal>

          {/* 6. Kapanış Bölümü */}
          <GardenReveal delayMs={100} reducedMotion={reducedMotion}>
            <footer className="mt-10 rounded-[26px] border border-[#E5C26F]/20 bg-[#05141D]/75 px-6 py-8 text-center backdrop-blur-sm">
              <ClosingGoldBranch className="mx-auto w-52" />
              <p className="kb-display mt-3 text-xl font-medium italic text-[#FFF6E5]">
                Bu büyülü akşamda yanımızda olacağınız için teşekkür ederiz.
              </p>
              <p className="mt-2 text-xs tracking-[0.16em] text-[#C8D5DB]">
                {invitation.names}
              </p>
              <p className="mt-6 text-[11px] text-[#9BB0BA]">
                <Link
                  href="/"
                  className="font-bold text-[#EED082] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D688]"
                >
                  davetle.tr
                </Link>{" "}
                ile hazırlandı
              </p>
            </footer>
          </GardenReveal>
        </main>
      )}
    </div>
  );
}
