import Link from "next/link";
import RsvpForm from "@/components/RsvpForm";
import { getTemplateDisplayInfo } from "./helpers";
import AmbientEffects, { InteractiveEmblem } from "./motion/AmbientEffects";
import ScrollReveal from "./motion/ScrollReveal";
import ScrollStage from "./motion/ScrollStage";
import type { InvitationTemplateProps } from "./types";

function CenterButterfly() {
  return (
    <svg
      className="animate-butterfly-wing h-11 w-11 text-[#A86B5D]"
      viewBox="0 0 48 48"
      fill="none"
    >
      <path
        d="M24 23C19 13 6 7 4 17c-2 8 10 11 20 6z"
        fill="#E9B8AC"
        fillOpacity="0.45"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M24 23c5-10 18-16 20-6 2 8-10 11-20 6z"
        fill="#E9B8AC"
        fillOpacity="0.45"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M24 25c-5 3-14 8-11 16 3 4 9-1 11-16z"
        fill="#F2CEC5"
        fillOpacity="0.55"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M24 25c5 3 14 8 11 16-3 4-9-1-11-16z"
        fill="#F2CEC5"
        fillOpacity="0.55"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <line
        x1="24"
        y1="15"
        x2="24"
        y2="37"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ButterflyGardenTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);

  return (
    <ScrollStage
      progressBarColor="#B57A6B"
      className="min-h-screen bg-gradient-to-b from-[#FCF6F4] via-[#F8ECE8] to-[#F4E4DF] px-3 py-6 text-[#462E2A] sm:px-6 sm:py-10"
    >
      <AmbientEffects type="butterflies" color="#B57A6B" />

      <main className="relative z-20 mx-auto w-full max-w-md overflow-hidden rounded-[30px] border border-[#E5C9C1]/80 bg-[#FFFDFC]/90 px-5 py-8 shadow-[0_24px_60px_-20px_rgba(145,86,74,0.22)] backdrop-blur sm:px-7 sm:py-10">
        {/* Kaydırmaya tepki veren kelebek motifi */}
        <ScrollReveal variant="soft">
          <div className="text-center">
            <span className="inline-block rounded-full border border-[#E5C9C1] bg-[#FAF0EC] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A86B5D]">
              {eventLabel} Davetiyesi
            </span>
          </div>

          <div
            style={{
              transform:
                "translateY(calc(var(--scroll-p, 0) * 18px)) rotate(calc(var(--scroll-p, 0) * 10deg))",
            }}
            className="mt-4 transition-transform duration-100"
          >
            <InteractiveEmblem
              sparkleColor="#C78A7B"
              hintText="Kelebeğe dokunabilirsiniz"
            >
              <CenterButterfly />
            </InteractiveEmblem>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <header className="mt-3 text-center">
            <h1 className="font-serif text-4xl font-semibold leading-tight text-[#3E2723] sm:text-[42px]">
              {invitation.names}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#72534C] sm:text-[15px]">
              {invitation.message}
            </p>
            <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[#B57A6B] opacity-75">
              Aşağı Kaydırın ↓
            </p>
          </header>
        </ScrollReveal>

        <ScrollReveal delayMs={140} variant="scale">
          <section
            aria-label="Etkinlik Detayları"
            className="mt-7 rounded-2xl border border-[#EAD5CE] bg-white/95 p-5 text-center shadow-sm"
          >
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A86B5D]">
                  Tarih & Saat
                </p>
                <p className="mt-1.5 font-serif text-xl font-semibold text-[#3E2723]">
                  {formattedDate}
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#72534C]">
                  Saat {invitation.time}
                </p>
              </div>

              <div className="mx-auto h-px w-16 bg-[#EAD5CE]" />

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A86B5D]">
                  Mekan
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#3E2723]">
                  {invitation.venueName}
                </p>
              </div>
            </div>

            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center rounded-xl border border-[#D4A79B] bg-[#FAF0EC] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#8C5346] transition hover:bg-[#F3E1DA]"
            >
              Google Haritalar&apos;da Yol Tarifi Al
            </a>
          </section>
        </ScrollReveal>

        <ScrollReveal delayMs={180} className="mt-8">
          <section aria-label="Katılım Bildirimi">
            {rsvpSection ?? (
              <RsvpForm invitationSlug={invitation.slug} theme="butterfly" />
            )}
          </section>
        </ScrollReveal>

        <footer className="mt-8 text-center">
          <p className="text-xs text-[#9C7B74]">
            <Link href="/" className="font-medium text-[#A86B5D] hover:underline">
              davetle.tr
            </Link>{" "}
            ile hazırlandı
          </p>
        </footer>
      </main>
    </ScrollStage>
  );
}
