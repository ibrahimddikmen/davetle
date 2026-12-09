import Link from "next/link";
import RsvpForm from "@/components/RsvpForm";
import { getTemplateDisplayInfo } from "./helpers";
import AmbientEffects, { InteractiveEmblem } from "./motion/AmbientEffects";
import ScrollReveal from "./motion/ScrollReveal";
import ScrollStage from "./motion/ScrollStage";
import type { InvitationTemplateProps } from "./types";

function RoyalDivider() {
  return (
    <div className="flex items-center justify-center gap-3 py-2">
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#D4AF37]" />
      <span className="h-2.5 w-2.5 rotate-45 border border-[#D4AF37] bg-[#D4AF37]/30" />
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#D4AF37]" />
    </div>
  );
}

export default function HennaRoyalBordoTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);

  return (
    <ScrollStage
      progressBarColor="#D4AF37"
      className="min-h-screen bg-[#26070F] px-3 py-6 text-[#FBF4E9] sm:px-6 sm:py-10"
    >
      <AmbientEffects type="shimmer" color="#D4AF37" />

      <main className="relative z-20 mx-auto w-full max-w-md overflow-hidden rounded-[28px] border border-[#D4AF37]/45 bg-[#3B0D18] p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]">
        <div className="rounded-[22px] border border-[#D4AF37]/40 bg-gradient-to-b from-[#49111F] via-[#3B0D18] to-[#2F0912] px-5 py-8 sm:px-7 sm:py-10">
          <ScrollReveal variant="soft">
            <div className="text-center">
              <span className="inline-block rounded-full border border-[#D4AF37]/60 bg-[#2F0912]/70 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6C56E]">
                {eventLabel} Davetiyesi
              </span>
            </div>

            <div className="mt-4">
              <InteractiveEmblem sparkleColor="#E6C56E">
                <RoyalDivider />
              </InteractiveEmblem>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={90}>
            <header className="mt-3 text-center">
              <h1 className="font-serif text-4xl font-semibold leading-tight text-[#FFF7E8] sm:text-[42px]">
                {invitation.names}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#E9D5BA] sm:text-[15px]">
                {invitation.message}
              </p>
            </header>
          </ScrollReveal>

          <ScrollReveal delayMs={140} variant="scale">
            <section
              aria-label="Etkinlik Detayları"
              className="mt-7 rounded-2xl border border-[#D4AF37]/35 bg-[#2F0912]/80 p-5 text-center"
            >
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E6C56E]">
                    Tarih & Saat
                  </p>
                  <p className="mt-1.5 font-serif text-xl font-semibold text-[#FFF7E8]">
                    {formattedDate}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#E9D5BA]">
                    Saat {invitation.time}
                  </p>
                </div>

                <div className="mx-auto h-px w-20 bg-[#D4AF37]/30" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E6C56E]">
                    Mekan
                  </p>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#FFF7E8]">
                    {invitation.venueName}
                  </p>
                </div>
              </div>

              <a
                href={safeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center rounded-xl border border-[#D4AF37]/65 bg-[#D4AF37]/15 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F2D58A] transition hover:bg-[#D4AF37]/25"
              >
                Google Haritalar&apos;da Yol Tarifi Al
              </a>
            </section>
          </ScrollReveal>

          <div className="my-6">
            <RoyalDivider />
          </div>

          <ScrollReveal delayMs={180}>
            <section aria-label="Katılım Bildirimi">
              {rsvpSection ?? (
                <RsvpForm invitationSlug={invitation.slug} theme="bordo" />
              )}
            </section>
          </ScrollReveal>

          <footer className="mt-8 text-center">
            <p className="text-xs text-[#C6A789]">
              <Link
                href="/"
                className="font-medium text-[#E6C56E] hover:underline"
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
