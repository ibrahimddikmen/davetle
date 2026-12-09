import Link from "next/link";
import RsvpForm from "@/components/RsvpForm";
import { getTemplateDisplayInfo } from "./helpers";
import MobileOpeningIntro from "./motion/MobileOpeningIntro";
import ScrollReveal from "./motion/ScrollReveal";
import ScrollStage from "./motion/ScrollStage";
import type { InvitationTemplateProps } from "./types";

export default function ModernMinimalTemplate({
  invitation,
  rsvpSection,
}: InvitationTemplateProps) {
  const { eventLabel, formattedDate, safeMapsUrl } =
    getTemplateDisplayInfo(invitation);

  return (
    <ScrollStage
      progressBarColor="#18181B"
      className="min-h-screen bg-zinc-100 px-3 py-6 text-zinc-900 sm:px-6 sm:py-10"
    >
      <MobileOpeningIntro
        theme="minimal"
        eventLabel={eventLabel}
        names={invitation.names}
      />

      <main className="animate-mobile-card-enter mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-zinc-200 bg-white px-6 py-9 shadow-sm sm:px-8 sm:py-11">
        <ScrollReveal variant="soft">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
              {eventLabel}
            </span>
            <span className="text-xs font-medium text-zinc-400">
              davetle.tr
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={90}>
          <header className="mt-8">
            <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-zinc-950 sm:text-[42px]">
              {invitation.names}
            </h1>
            <div
              style={{
                width: "calc(48px + var(--scroll-p, 0) * 90px)",
              }}
              className="mt-4 h-0.5 bg-zinc-900 transition-[width] duration-100"
            />
            <p className="mt-5 text-sm leading-relaxed text-zinc-600 sm:text-[15px]">
              {invitation.message}
            </p>
          </header>
        </ScrollReveal>

        <ScrollReveal delayMs={140} variant="scale">
          <section
            aria-label="Etkinlik Detayları"
            className="mt-8 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-zinc-50"
          >
            <div className="p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Tarih & Saat
              </p>
              <p className="mt-1 text-base font-semibold text-zinc-900">
                {formattedDate}
              </p>
              <p className="text-sm text-zinc-600">Saat {invitation.time}</p>
            </div>

            <div className="p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Mekan
              </p>
              <p className="mt-1 text-sm font-medium leading-relaxed text-zinc-800">
                {invitation.venueName}
              </p>
              <a
                href={safeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-100"
              >
                Haritada Konumu Gör
              </a>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delayMs={180} className="mt-8">
          <section aria-label="Katılım Bildirimi">
            {rsvpSection ?? (
              <RsvpForm invitationSlug={invitation.slug} theme="minimal" />
            )}
          </section>
        </ScrollReveal>

        <footer className="mt-8 text-center">
          <p className="text-xs text-zinc-400">
            <Link href="/" className="font-medium text-zinc-700 hover:underline">
              davetle.tr
            </Link>{" "}
            ile hazırlandı
          </p>
        </footer>
      </main>
    </ScrollStage>
  );
}
