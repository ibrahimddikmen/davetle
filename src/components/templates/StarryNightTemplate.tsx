import Link from "next/link";
import RsvpForm from "@/components/RsvpForm";
import { getTemplateDisplayInfo } from "./helpers";
import AmbientEffects, { InteractiveEmblem } from "./motion/AmbientEffects";
import ScrollReveal from "./motion/ScrollReveal";
import ScrollStage from "./motion/ScrollStage";
import type { InvitationTemplateProps } from "./types";

function CelestialMoonAndStars() {
  return (
    <svg
      className="h-12 w-12 text-[#E7CB7F]"
      viewBox="0 0 48 48"
      fill="none"
    >
      <path
        d="M27 8a14 14 0 1013 19.3A11.5 11.5 0 0127 8z"
        fill="#E7CB7F"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M35 10l1.1 3.4L39.5 14.5 36.1 15.6 35 19l-1.1-3.4-3.4-1.1 3.4-1.1L35 10z"
        fill="currentColor"
        className="animate-twinkle"
      />
      <circle cx="15" cy="14" r="1.3" fill="currentColor" />
    </svg>
  );
}

export default function StarryNightTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);

  return (
    <ScrollStage
      progressBarColor="#E7CB7F"
      className="min-h-screen bg-gradient-to-b from-[#080D1D] via-[#0F1733] to-[#162146] px-3 py-6 text-[#F4EFE4] sm:px-6 sm:py-10"
    >
      <AmbientEffects type="stars" color="#E7CB7F" />

      <main className="relative z-20 mx-auto w-full max-w-md overflow-hidden rounded-[30px] border border-[#E7CB7F]/30 bg-[#0E152E]/85 px-5 py-8 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.7)] backdrop-blur sm:px-7 sm:py-10">
        <ScrollReveal variant="soft">
          <div className="text-center">
            <span className="inline-block rounded-full border border-[#E7CB7F]/45 bg-[#162044] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E7CB7F]">
              {eventLabel} Davetiyesi
            </span>
          </div>

          <div
            style={{
              transform: "rotate(calc(var(--scroll-p, 0) * 32deg))",
            }}
            className="mt-4 transition-transform duration-100"
          >
            <InteractiveEmblem
              sparkleColor="#E7CB7F"
              hintText="Yıldızlara dokunabilirsiniz"
            >
              <CelestialMoonAndStars />
            </InteractiveEmblem>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <header className="mt-3 text-center">
            <h1 className="font-serif text-4xl font-semibold leading-tight text-[#FFF9EC] sm:text-[42px]">
              {invitation.names}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#CED5EC] sm:text-[15px]">
              {invitation.message}
            </p>
            <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[#E7CB7F] opacity-75">
              Aşağı Kaydırın ↓
            </p>
          </header>
        </ScrollReveal>

        <ScrollReveal delayMs={140} variant="scale">
          <section
            aria-label="Etkinlik Detayları"
            className="mt-7 rounded-2xl border border-[#2A3764] bg-[#131C3A]/85 p-5 text-center shadow-sm"
          >
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7CB7F]">
                  Tarih & Saat
                </p>
                <p className="mt-1.5 font-serif text-xl font-semibold text-[#FFF9EC]">
                  {formattedDate}
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#CED5EC]">
                  Saat {invitation.time}
                </p>
              </div>

              <div className="mx-auto h-px w-20 bg-[#E7CB7F]/25" />

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7CB7F]">
                  Mekan
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#FFF9EC]">
                  {invitation.venueName}
                </p>
              </div>
            </div>

            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center rounded-xl border border-[#E7CB7F]/55 bg-[#E7CB7F]/12 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F2DC9B] transition hover:bg-[#E7CB7F]/22"
            >
              Google Haritalar&apos;da Yol Tarifi Al
            </a>
          </section>
        </ScrollReveal>

        <ScrollReveal delayMs={180} className="mt-8">
          <section aria-label="Katılım Bildirimi">
            {rsvpSection ?? (
              <RsvpForm invitationSlug={invitation.slug} theme="starry" />
            )}
          </section>
        </ScrollReveal>

        <footer className="mt-8 text-center">
          <p className="text-xs text-[#9AA4CA]">
            <Link href="/" className="font-medium text-[#E7CB7F] hover:underline">
              davetle.tr
            </Link>{" "}
            ile hazırlandı
          </p>
        </footer>
      </main>
    </ScrollStage>
  );
}
