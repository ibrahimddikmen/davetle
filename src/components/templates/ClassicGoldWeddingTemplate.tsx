import Link from "next/link";
import RsvpForm from "@/components/RsvpForm";
import { getTemplateDisplayInfo } from "./helpers";
import AmbientEffects, { InteractiveEmblem } from "./motion/AmbientEffects";
import MobileOpeningIntro from "./motion/MobileOpeningIntro";
import ScrollReveal from "./motion/ScrollReveal";
import ScrollStage from "./motion/ScrollStage";
import type { InvitationTemplateProps } from "./types";

function GoldOrnament() {
  return (
    <div className="flex items-center justify-center gap-3 py-2">
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#C9A24D]" />
      <svg
        className="h-5 w-5 text-[#B48A2C]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"
        />
      </svg>
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#C9A24D]" />
    </div>
  );
}

export default function ClassicGoldWeddingTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);

  return (
    <ScrollStage
      progressBarColor="#C9A24D"
      className="min-h-screen bg-[#F5EFE2] px-3 py-6 text-[#3D2E14] sm:px-6 sm:py-10"
    >
      <AmbientEffects type="shimmer" color="#C9A24D" />
      <MobileOpeningIntro
        theme="gold"
        eventLabel={`${eventLabel} Davetiyesi`}
        names={invitation.names}
      />

      <main className="animate-mobile-card-enter relative z-20 mx-auto w-full max-w-md overflow-hidden rounded-[28px] border border-[#D8BE82]/70 bg-[#FAF6EE] p-3 shadow-[0_20px_60px_-20px_rgba(110,82,25,0.28)]">
        <div className="rounded-[22px] border border-[#D8BE82]/55 bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#F7EFE0] px-5 py-8 sm:px-7 sm:py-10">
          <ScrollReveal variant="soft">
            <div className="text-center">
              <span className="inline-block rounded-full border border-[#D8BE82]/70 bg-[#FFFDF8] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7422]">
                {eventLabel} Davetiyesi
              </span>
            </div>

            <div className="mt-4">
              <InteractiveEmblem sparkleColor="#C9A24D">
                <GoldOrnament />
              </InteractiveEmblem>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={90}>
            <header className="mt-3 text-center">
              <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-[#3A2A10] sm:text-[42px]">
                {invitation.names}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#6B5A3E] sm:text-[15px]">
                {invitation.message}
              </p>
            </header>
          </ScrollReveal>

          <ScrollReveal delayMs={140} variant="scale">
            <section
              aria-label="Etkinlik Detayları"
              className="mt-7 rounded-2xl border border-[#DFCFA9] bg-[#FFFDF8] p-5 text-center shadow-sm"
            >
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7422]">
                    Tarih & Saat
                  </p>
                  <p className="mt-1.5 font-serif text-xl font-semibold text-[#3D2E14]">
                    {formattedDate}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#6B5A3E]">
                    Saat {invitation.time}
                  </p>
                </div>

                <div className="mx-auto h-px w-20 bg-[#E6D7B6]" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7422]">
                    Mekan
                  </p>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#3D2E14]">
                    {invitation.venueName}
                  </p>
                </div>
              </div>

              <a
                href={safeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#C9A24D] bg-[#FAF3E3] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#7C5A10] transition hover:bg-[#F2E5C6]"
              >
                Google Haritalar&apos;da Yol Tarifi Al
              </a>
            </section>
          </ScrollReveal>

          <div className="my-6">
            <GoldOrnament />
          </div>

          <ScrollReveal delayMs={180}>
            <section aria-label="Katılım Bildirimi">
              {rsvpSection ?? (
                <RsvpForm invitationSlug={invitation.slug} theme="gold" />
              )}
            </section>
          </ScrollReveal>

          <footer className="mt-8 text-center">
            <p className="text-xs text-[#8D7A58]">
              <Link
                href="/"
                className="font-medium text-[#9A7422] hover:underline"
              >
                davetle.tr
              </Link>{" "}
              ile hazırlandı
            </p>
          </footer>
        </div>
      </main>
    </ScrollStage>
  );
}
