import Link from "next/link";
import RsvpForm from "@/components/RsvpForm";
import { getTemplateDisplayInfo } from "./helpers";
import AmbientEffects, { InteractiveEmblem } from "./motion/AmbientEffects";
import ScrollReveal from "./motion/ScrollReveal";
import ScrollStage from "./motion/ScrollStage";
import type { InvitationTemplateProps } from "./types";

function LeafDivider() {
  return (
    <div className="flex items-center justify-center gap-3 py-2 text-[#5A7D5E]">
      <span className="h-px w-10 bg-[#B9CBB6]" />
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21c0-6.5 4-11 9-13-1 6-4.5 10-9 13zm0 0c0-5-3.5-8.5-8-10 1 5 4 8.5 8 10z"
        />
      </svg>
      <span className="h-px w-10 bg-[#B9CBB6]" />
    </div>
  );
}

export default function BotanicalEngagementTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);

  return (
    <ScrollStage
      progressBarColor="#4D6E52"
      className="min-h-screen bg-[#E8EFE6] px-3 py-6 text-[#263829] sm:px-6 sm:py-10"
    >
      <AmbientEffects type="petals" color="#5A7D5E" />

      <main className="relative z-20 mx-auto w-full max-w-md overflow-hidden rounded-[28px] border border-[#B9CBB6] bg-[#FAFDF9] px-5 py-8 shadow-[0_20px_50px_-20px_rgba(45,75,49,0.22)] sm:px-7 sm:py-10">
        <ScrollReveal variant="soft">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#EAF2E8] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#456649]">
              {eventLabel} Davetiyesi
            </span>
          </div>

          <div className="mt-4">
            <InteractiveEmblem sparkleColor="#5A7D5E">
              <LeafDivider />
            </InteractiveEmblem>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={90}>
          <header className="mt-3 text-center">
            <h1 className="font-serif text-4xl font-semibold leading-tight text-[#1E3021] sm:text-[42px]">
              {invitation.names}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#4C624F] sm:text-[15px]">
              {invitation.message}
            </p>
          </header>
        </ScrollReveal>

        <ScrollReveal delayMs={140} variant="scale">
          <section
            aria-label="Etkinlik Detayları"
            className="mt-7 rounded-2xl border border-[#C8DAC5] bg-white p-5 text-center shadow-sm"
          >
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#527357]">
                  Tarih & Saat
                </p>
                <p className="mt-1.5 font-serif text-xl font-semibold text-[#1E3021]">
                  {formattedDate}
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#4C624F]">
                  Saat {invitation.time}
                </p>
              </div>

              <div className="mx-auto h-px w-16 bg-[#D5E3D2]" />

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#527357]">
                  Mekan
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#263829]">
                  {invitation.venueName}
                </p>
              </div>
            </div>

            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center rounded-xl border border-[#9AB797] bg-[#EFF5EE] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#355239] transition hover:bg-[#E1ECE0]"
            >
              Google Haritalar&apos;da Yol Tarifi Al
            </a>
          </section>
        </ScrollReveal>

        <div className="my-6">
          <LeafDivider />
        </div>

        <ScrollReveal delayMs={180}>
          <section aria-label="Katılım Bildirimi">
            {rsvpSection ?? (
              <RsvpForm invitationSlug={invitation.slug} theme="botanical" />
            )}
          </section>
        </ScrollReveal>

        <footer className="mt-8 text-center">
          <p className="text-xs text-[#6B826E]">
            <Link href="/" className="font-medium text-[#456649] hover:underline">
              davetle.tr
            </Link>{" "}
            ile hazırlandı
          </p>
        </footer>
      </main>
    </ScrollStage>
  );
}
