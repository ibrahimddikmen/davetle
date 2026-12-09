import Link from "next/link";
import RsvpForm from "@/components/RsvpForm";
import { getTemplateDisplayInfo } from "./helpers";
import AmbientEffects, { InteractiveEmblem } from "./motion/AmbientEffects";
import ScrollReveal from "./motion/ScrollReveal";
import ScrollStage from "./motion/ScrollStage";
import type { InvitationTemplateProps } from "./types";

function ShimmerCrest() {
  return (
    <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-[#D7BD8A] bg-gradient-to-br from-[#FFFDF7] via-[#F7EDD7] to-[#EAD7AF] shadow-sm">
      <div className="animate-shimmer-sweep pointer-events-none absolute inset-y-0 w-8 bg-white/70 blur-[2px]" />
      <svg
        className="relative h-6 w-6 text-[#9C7B41]"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 2l2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1L12 2z" />
      </svg>
    </div>
  );
}

export default function ChampagneShimmerTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);

  return (
    <ScrollStage
      progressBarColor="#C39F59"
      className="min-h-screen bg-gradient-to-b from-[#FCF9F2] via-[#F6EFE0] to-[#EFE4CE] px-3 py-6 text-[#3B3022] sm:px-6 sm:py-10"
    >
      <AmbientEffects type="shimmer" color="#C59F52" />

      <main className="relative z-20 mx-auto w-full max-w-md overflow-hidden rounded-[30px] border border-[#DFCEAE] bg-white/85 px-5 py-8 shadow-[0_24px_60px_-20px_rgba(128,99,45,0.22)] backdrop-blur sm:px-7 sm:py-10">
        {/* Kart üstü zarif simli ışık geçişi */}
        <div
          aria-hidden="true"
          className="animate-shimmer-sweep pointer-events-none absolute inset-y-0 -left-16 w-24 bg-gradient-to-r from-transparent via-white/55 to-transparent"
        />

        <ScrollReveal variant="soft">
          <div className="text-center">
            <span className="inline-block rounded-full border border-[#E4D5B7] bg-[#FBF7EE] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9C7B41]">
              {eventLabel} Davetiyesi
            </span>
          </div>

          <div
            style={{
              transform: "scale(calc(1 + var(--scroll-p, 0) * 0.08))",
            }}
            className="mt-4 transition-transform duration-100"
          >
            <InteractiveEmblem
              sparkleColor="#C39F59"
              hintText="Işıltıya dokunabilirsiniz"
            >
              <ShimmerCrest />
            </InteractiveEmblem>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <header className="mt-3 text-center">
            <h1 className="font-serif text-4xl font-semibold leading-tight text-[#2E2417] sm:text-[42px]">
              {invitation.names}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#6D5B42] sm:text-[15px]">
              {invitation.message}
            </p>
            <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[#9C7B41] opacity-75">
              Aşağı Kaydırın ↓
            </p>
          </header>
        </ScrollReveal>

        <ScrollReveal delayMs={140} variant="scale">
          <section
            aria-label="Etkinlik Detayları"
            className="relative mt-7 overflow-hidden rounded-2xl border border-[#E5D7BC] bg-[#FCFBF7] p-5 text-center shadow-sm"
          >
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9C7B41]">
                  Tarih & Saat
                </p>
                <p className="mt-1.5 font-serif text-xl font-semibold text-[#2E2417]">
                  {formattedDate}
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#6D5B42]">
                  Saat {invitation.time}
                </p>
              </div>

              <div className="mx-auto h-px w-20 bg-[#E7DBC4]" />

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9C7B41]">
                  Mekan
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#2E2417]">
                  {invitation.venueName}
                </p>
              </div>
            </div>

            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center rounded-xl border border-[#C7A668] bg-[#F8F1E1] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#7C5F29] transition hover:bg-[#EFE2C6]"
            >
              Google Haritalar&apos;da Yol Tarifi Al
            </a>
          </section>
        </ScrollReveal>

        <ScrollReveal delayMs={180} className="mt-8">
          <section aria-label="Katılım Bildirimi">
            {rsvpSection ?? (
              <RsvpForm invitationSlug={invitation.slug} theme="shimmer" />
            )}
          </section>
        </ScrollReveal>

        <footer className="mt-8 text-center">
          <p className="text-xs text-[#8E7C60]">
            <Link href="/" className="font-medium text-[#9C7B41] hover:underline">
              davetle.tr
            </Link>{" "}
            ile hazırlandı
          </p>
        </footer>
      </main>
    </ScrollStage>
  );
}
