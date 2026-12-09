"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import RsvpForm from "@/components/RsvpForm";
import { getTemplateDisplayInfo } from "./helpers";
import type { InvitationTemplateProps } from "./types";

interface GoldParticle {
  id: number;
  top: string;
  left: string;
  size: number;
  delay: string;
  dur: string;
  dx: string;
  dy: string;
}

// 36 adet hafif altın parçacık (sadece transform ve opacity kullanır)
const GOLD_PARTICLES: GoldParticle[] = Array.from({ length: 36 }, (_, i) => {
  const top = ((i * 29 + 7) % 94) + 2;
  const left = ((i * 43 + 11) % 94) + 3;
  const size = 2 + (i % 3);
  const dur = 5.5 + (i % 5) * 1.1;
  const delay = -((i * 0.7) % 6);
  const dx = ((i % 2 === 0 ? 1 : -1) * (6 + (i % 4) * 4)).toString() + "px";
  const dy = (-18 - (i % 5) * 6).toString() + "px";
  return {
    id: i,
    top: `${top}%`,
    left: `${left}%`,
    size,
    delay: `${delay.toFixed(1)}s`,
    dur: `${dur.toFixed(1)}s`,
    dx,
    dy,
  };
});

interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
}

function calculateRemaining(dateStr: string, timeStr: string): CountdownTime {
  const safeTime = timeStr && /^\d{2}:\d{2}/.test(timeStr) ? timeStr : "19:00";
  const target = new Date(`${dateStr}T${safeTime}:00`);
  if (Number.isNaN(target.getTime())) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: false };
  }

  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, passed: false };
}

function CountdownSection({
  date,
  time,
}: {
  date: string;
  time: string;
}) {
  const [remaining, setRemaining] = useState<CountdownTime | null>(null);

  useEffect(() => {
    const update = () => {
      setRemaining(calculateRemaining(date, time));
    };

    const initialTimer = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 1000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [date, time]);

  const units = [
    { label: "Gün", value: remaining ? String(remaining.days) : "--" },
    {
      label: "Saat",
      value: remaining ? String(remaining.hours).padStart(2, "0") : "--",
    },
    {
      label: "Dakika",
      value: remaining ? String(remaining.minutes).padStart(2, "0") : "--",
    },
    {
      label: "Saniye",
      value: remaining ? String(remaining.seconds).padStart(2, "0") : "--",
    },
  ];

  return (
    <section
      aria-label="Geri Sayım"
      className="rounded-2xl border border-[#D4AF37]/35 bg-[#0D1633] p-5 text-center"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E2C26D]">
        Büyük Güne Kalan Süre
      </p>

      {remaining?.passed ? (
        <p className="font-envelope-display mt-3 text-xl font-semibold text-[#FFF7E2]">
          Mutlu Günümüz Geldi!
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="rounded-xl border border-[#24325D] bg-[#080F24] px-2 py-3"
            >
              <p className="font-envelope-display text-2xl font-semibold text-[#E8CB78]">
                {unit.value}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-[#B8C1DF]">
                {unit.label}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function GoldFiligreeDivider() {
  return (
    <svg
      className="mx-auto h-6 w-40 text-[#D4AF37]"
      viewBox="0 0 160 24"
      fill="none"
    >
      <path
        d="M6 12H58M102 12H154"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <path
        d="M80 3L83.5 9.5L90 12L83.5 14.5L80 21L76.5 14.5L70 12L76.5 9.5L80 3Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.2"
      />
      <circle cx="62" cy="12" r="1.8" fill="currentColor" />
      <circle cx="98" cy="12" r="1.8" fill="currentColor" />
    </svg>
  );
}

/**
 * Mobil tarayıcılarda otomatik ses kısıtlamasına uymak için yalnızca
 * kullanıcı "Müziği Aç" butonuna bastığında Web Audio API ile yumuşak piyano/arp akorları çalar.
 */
function MusicButton() {
  const [playing, setPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  function playGentleNote(ctx: AudioContext, freq: number, delay: number) {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.035, start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.9);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 2.0);
  }

  function startMusic() {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = audioCtxRef.current ?? new AudioCtx();
    audioCtxRef.current = ctx;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const chords = [
      [261.63, 329.63, 392.0, 523.25], // Cmaj
      [196.0, 293.66, 392.0, 493.88], // G
      [220.0, 261.63, 329.63, 440.0], // Am
      [174.61, 261.63, 349.23, 440.0], // F
    ];
    let step = 0;

    const playBar = () => {
      const chord = chords[step % chords.length];
      chord.forEach((freq, idx) => playGentleNote(ctx, freq, idx * 0.28));
      step += 1;
    };

    playBar();
    timerRef.current = window.setInterval(playBar, 2600);
    setPlaying(true);
  }

  function stopMusic() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "running") {
      audioCtxRef.current.suspend().catch(() => {});
    }
    setPlaying(false);
  }

  return (
    <button
      type="button"
      onClick={playing ? stopMusic : startMusic}
      className="fixed right-3 top-3 z-50 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-[#0B1430] px-3.5 py-2 text-xs font-medium text-[#EBD082] shadow-md transition hover:bg-[#13204A] active:scale-95"
      aria-pressed={playing}
    >
      <svg
        className="h-3.5 w-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 19V6l12-2v13M9 19a2 2 0 11-4 0 2 2 0 014 0zm12-2a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
      <span>{playing ? "Müziği Durdur" : "Müziği Aç"}</span>
    </button>
  );
}

export default function EnvelopeOpeningTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);

  const stageRef = useRef<HTMLDivElement>(null);
  const envelopeBoxRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const leftHalfRef = useRef<HTMLDivElement>(null);
  const rightHalfRef = useRef<HTMLDivElement>(null);
  const backPocketRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    // Normal hareket: kaydırmaya bağlı, geri sarılabilen GSAP ScrollTrigger zarf açılışı
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (
        !stageRef.current ||
        !flapRef.current ||
        !sealRef.current ||
        !leftHalfRef.current ||
        !rightHalfRef.current ||
        !backPocketRef.current ||
        !cardRef.current ||
        !scrollHintRef.current
      ) {
        return;
      }

      gsap.set(cardRef.current, { y: 76, scale: 0.88, opacity: 0 });
      gsap.set(flapRef.current, {
        rotateX: 0,
        transformOrigin: "50% 0%",
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: "top top",
          end: "+=1350",
          scrub: 0.55,
          pin: true,
          anticipatePin: 1,
        },
      });

      // 1. İpucu yazısı ve mühür kaybolur
      tl.to(
        scrollHintRef.current,
        { opacity: 0, y: 12, duration: 0.14, ease: "power1.out" },
        0
      )
        .to(
          sealRef.current,
          { scale: 0.6, opacity: 0, duration: 0.18, ease: "power2.in" },
          0.02
        )
        // 2. Zarfın kapağı yukarı doğru açılır
        .to(
          flapRef.current,
          { rotateX: -175, duration: 0.36, ease: "power2.inOut" },
          0.12
        )
        // 3. Zarf ortadan ikiye ayrılıp iki yana kayar
        .to(
          leftHalfRef.current,
          { xPercent: -72, opacity: 0, duration: 0.38, ease: "power2.inOut" },
          0.42
        )
        .to(
          rightHalfRef.current,
          { xPercent: 72, opacity: 0, duration: 0.38, ease: "power2.inOut" },
          0.42
        )
        .to(
          [flapRef.current, backPocketRef.current],
          { opacity: 0, y: -24, duration: 0.32, ease: "power1.out" },
          0.44
        )
        // 4. Davetiye kartı yukarı doğru çıkar
        .to(
          cardRef.current,
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.48,
            ease: "power2.out",
          },
          0.52
        );
    });

    // Hareket azaltma tercihi açıksa zarfı gizle, kartı doğrudan göster
    mm.add("(prefers-reduced-motion: reduce)", () => {
      if (envelopeBoxRef.current) {
        gsap.set(envelopeBoxRef.current, { display: "none" });
      }
      if (scrollHintRef.current) {
        gsap.set(scrollHintRef.current, { display: "none" });
      }
      if (cardRef.current) {
        gsap.set(cardRef.current, { y: 0, scale: 1, opacity: 1 });
      }
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#070E22] text-[#F7F1E3]">
      {/* Sabit altın sim parçacıkları (36 adet, yalnızca transform + opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        {GOLD_PARTICLES.map((p) => (
          <span
            key={p.id}
            style={
              {
                top: p.top,
                left: p.left,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
                "--dur": p.dur,
                "--dx": p.dx,
                "--dy": p.dy,
              } as CSSProperties
            }
            className="animate-gold-dust absolute rounded-full bg-[#E5C672]"
          />
        ))}
      </div>

      {/* Kullanıcı tıklamasıyla çalışan müzik butonu */}
      <MusicButton />

      {/* Bölüm 1: Kaydırmaya Bağlı Zarf Açılış Sahnesi */}
      <section
        ref={stageRef}
        aria-label="Davetiye Zarfı"
        className="relative z-20 mx-auto flex min-h-[100svh] w-full max-w-[390px] flex-col items-center justify-center px-4 py-8"
      >
        {/* Açılan Davetiye Kartı (Başlangıçta zarfın içinde gizli) */}
        <div
          ref={cardRef}
          className="relative z-20 w-full rounded-[24px] border border-[#D4AF37]/60 bg-[#0D1633] p-2.5 will-change-transform"
        >
          <div className="rounded-[18px] border border-[#D4AF37]/35 bg-gradient-to-b from-[#111D42] to-[#0A1229] px-5 py-8 text-center">
            {/* Köşe SVG Süslemeleri */}
            <div className="mb-3 flex justify-center">
              <span className="inline-block rounded-full border border-[#D4AF37]/50 bg-[#080F24] px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E2C26D]">
                {eventLabel} Davetiyesi
              </span>
            </div>

            <GoldFiligreeDivider />

            <h1 className="font-envelope-display mt-4 text-[34px] font-semibold leading-tight text-[#FFF8E7]">
              {invitation.names}
            </h1>

            <p className="font-envelope-cormorant mt-4 text-lg leading-relaxed text-[#E3DAC6]">
              {invitation.message}
            </p>

            <div className="mt-5">
              <GoldFiligreeDivider />
            </div>
          </div>
        </div>

        {/* SVG Zarf Katmanı */}
        <div
          ref={envelopeBoxRef}
          className="reduced-motion-hidden pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-4"
        >
          <div className="relative h-[220px] w-[320px] [perspective:900px]">
            {/* Zarf İç Arka Cep */}
            <div
              ref={backPocketRef}
              className="absolute inset-0 overflow-hidden rounded-xl border border-[#D4AF37]/55 bg-[#0C1532] will-change-transform"
            >
              <svg
                viewBox="0 0 320 220"
                className="h-full w-full"
                fill="none"
              >
                <rect
                  x="8"
                  y="8"
                  width="304"
                  height="204"
                  rx="8"
                  stroke="#D4AF37"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Zarf Sol Yarısı */}
            <div
              ref={leftHalfRef}
              className="absolute inset-y-0 left-0 w-1/2 overflow-hidden will-change-transform"
            >
              <svg
                viewBox="0 0 160 220"
                className="h-full w-full"
                fill="none"
              >
                <path
                  d="M0 10C0 4.477 4.477 0 10 0H160V220H10C4.477 220 0 215.523 0 210V10Z"
                  fill="#0F1C3F"
                />
                <path
                  d="M0 0L160 112V220H0V0Z"
                  fill="#13224B"
                />
                <path
                  d="M0 220L160 110"
                  stroke="#D4AF37"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                />
                <path
                  d="M0 0L160 112"
                  stroke="#D4AF37"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />
                <path
                  d="M8 10V210H160"
                  stroke="#D4AF37"
                  strokeOpacity="0.3"
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Zarf Sağ Yarısı */}
            <div
              ref={rightHalfRef}
              className="absolute inset-y-0 right-0 w-1/2 overflow-hidden will-change-transform"
            >
              <svg
                viewBox="0 0 160 220"
                className="h-full w-full"
                fill="none"
              >
                <path
                  d="M0 0H150C155.523 0 160 4.477 160 10V210C160 215.523 155.523 220 150 220H0V0Z"
                  fill="#0F1C3F"
                />
                <path
                  d="M160 0L0 112V220H160V0Z"
                  fill="#13224B"
                />
                <path
                  d="M160 220L0 110"
                  stroke="#D4AF37"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                />
                <path
                  d="M160 0L0 112"
                  stroke="#D4AF37"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />
                <path
                  d="M152 10V210H0"
                  stroke="#D4AF37"
                  strokeOpacity="0.3"
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Yukarı Doğru Açılan Üst Kapak */}
            <div
              ref={flapRef}
              className="absolute inset-x-0 top-0 z-10 h-[126px] origin-top will-change-transform"
            >
              <svg
                viewBox="0 0 320 126"
                className="h-full w-full"
                fill="none"
              >
                <path
                  d="M2 2L160 120L318 2H2Z"
                  fill="#162654"
                  stroke="#D4AF37"
                  strokeWidth="1.5"
                />
                <path
                  d="M22 10L160 108L298 10"
                  stroke="#D4AF37"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Ortadaki Altın Mühür */}
            <div
              ref={sealRef}
              className="absolute left-1/2 top-[84px] z-20 -translate-x-1/2 will-change-transform"
            >
              <svg
                viewBox="0 0 76 76"
                className="h-[72px] w-[72px]"
                fill="none"
              >
                <circle
                  cx="38"
                  cy="38"
                  r="33"
                  fill="#B98E2E"
                  stroke="#F1D584"
                  strokeWidth="1.8"
                />
                <circle
                  cx="38"
                  cy="38"
                  r="25"
                  fill="#9E7621"
                  stroke="#F1D584"
                  strokeOpacity="0.7"
                  strokeWidth="1.2"
                />
                {/* Zarif Kalp / Yaprak Amblemi */}
                <path
                  d="M38 49C38 49 26 41.5 26 33.5C26 29.8 28.9 27 32.3 27C34.8 27 36.8 28.4 38 30.3C39.2 28.4 41.2 27 43.7 27C47.1 27 50 29.8 50 33.5C50 41.5 38 49 38 49Z"
                  fill="#FFF5D6"
                />
              </svg>
            </div>
          </div>

          {/* Alt Kısımda "Açmak için kaydır" */}
          <div
            ref={scrollHintRef}
            className="mt-8 flex flex-col items-center gap-2 text-center will-change-transform"
          >
            <p className="font-envelope-cormorant text-base tracking-[0.16em] text-[#E8CB78]">
              Açmak için kaydır
            </p>
            <svg
              className="animate-scroll-arrow h-5 w-5 text-[#E8CB78]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 5v14m0 0l-5-5m5 5l5-5"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* Bölüm 2: Normal Akış — Detaylar, Harita, Geri Sayım ve LCV Formu */}
      <main className="relative z-20 mx-auto w-full max-w-[390px] space-y-6 px-4 pb-12">
        {/* Tarih, Saat ve Mekan Kartı */}
        <section
          aria-label="Etkinlik Detayları"
          className="rounded-2xl border border-[#D4AF37]/35 bg-[#0D1633] p-5 text-center"
        >
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E2C26D]">
                Tarih & Saat
              </p>
              <p className="font-envelope-display mt-1.5 text-xl font-semibold text-[#FFF8E7]">
                {formattedDate}
              </p>
              <p className="font-envelope-cormorant mt-0.5 text-lg text-[#D7DDF0]">
                Saat {invitation.time}
              </p>
            </div>

            <div className="mx-auto h-px w-20 bg-[#D4AF37]/30" />

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E2C26D]">
                Mekan
              </p>
              <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#FFF8E7]">
                {invitation.venueName}
              </p>
            </div>
          </div>

          <a
            href={safeMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/65 bg-[#D4AF37]/15 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F2D58A] transition hover:bg-[#D4AF37]/25"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            Google Haritalar&apos;da Yol Tarifi Al
          </a>
        </section>

        {/* Canlı Geri Sayım */}
        <CountdownSection date={invitation.date} time={invitation.time} />

        {/* Katılıyorum / Katılmıyorum Formu */}
        <section aria-label="Katılım Bildirimi">
          {rsvpSection ?? (
            <RsvpForm invitationSlug={invitation.slug} theme="envelope" />
          )}
        </section>

        {/* Alt Bilgi */}
        <footer className="pt-2 text-center">
          <p className="text-xs text-[#9AA4CA]">
            <Link
              href="/"
              className="font-medium text-[#E2C26D] hover:underline"
            >
              davetle.tr
            </Link>{" "}
            ile hazırlandı
          </p>
        </footer>
      </main>
    </div>
  );
}
