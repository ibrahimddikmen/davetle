import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";
import InvitationPageClient from "@/components/InvitationPageClient";
import { getInvitationBySlug } from "@/lib/invitations-service";
import { MOCK_INVITATIONS } from "@/lib/mock-invitations";
import { EVENT_TYPE_LABELS } from "@/types/invitation";

export function generateStaticParams() {
  return MOCK_INVITATIONS.map((item) => ({ slug: item.slug }));
}

async function getCachedInvitationBySlug(slug: string) {
  "use cache";
  const normalizedSlug = slug.trim().toLowerCase();
  cacheLife("hours");
  cacheTag(`invitation-${normalizedSlug}`);
  return getInvitationBySlug(normalizedSlug);
}

export async function generateMetadata({
  params,
}: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await getCachedInvitationBySlug(slug);

  if (!invitation) {
    return {
      title: "Davetiye | davetle.tr",
      description: "Davetle dijital davetiye sayfası.",
    };
  }

  const eventLabel = EVENT_TYPE_LABELS[invitation.eventType] ?? "Davetiye";
  return {
    title: `${invitation.names} — ${eventLabel} Davetiyesi | davetle.tr`,
    description: invitation.message,
  };
}

async function CachedInvitation({ slug }: { slug: string }) {
  "use cache";
  const normalizedSlug = slug.trim().toLowerCase();
  cacheLife("hours");
  cacheTag(`invitation-${normalizedSlug}`);
  const invitation = await getCachedInvitationBySlug(normalizedSlug);

  return <InvitationPageClient slug={slug} initialInvitation={invitation} />;
}

async function InvitationContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CachedInvitation slug={slug} />;
}

export default function InvitationPage({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5EFE2] px-4">
          <p className="text-sm text-[#6B5A3E]">Davetiye yükleniyor...</p>
        </div>
      }
    >
      <InvitationContent params={params} />
    </Suspense>
  );
}
