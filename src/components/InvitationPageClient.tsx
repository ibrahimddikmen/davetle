"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { InvitationRenderer } from "@/components/templates";
import { getDemoInvitationBySlug } from "@/lib/demo-storage";
import { DEFAULT_DEMO_SLUG } from "@/lib/mock-invitations";
import type { InvitationData } from "@/types/invitation";

interface InvitationPageClientProps {
  slug: string;
  initialInvitation?: InvitationData;
}

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

const cachedSnapshots = new Map<string, string | null>();

function getSerializedClientInvitation(
  slug: string,
  initialInvitation?: InvitationData
): string | null {
  if (initialInvitation) {
    return JSON.stringify(initialInvitation);
  }
  const found = getDemoInvitationBySlug(slug);
  const serialized = found ? JSON.stringify(found) : null;
  const previous = cachedSnapshots.get(slug);
  if (previous === serialized) {
    return previous ?? null;
  }
  cachedSnapshots.set(slug, serialized);
  return serialized;
}

export default function InvitationPageClient({
  slug,
  initialInvitation,
}: InvitationPageClientProps) {
  const serializedServer = initialInvitation
    ? JSON.stringify(initialInvitation)
    : null;

  const serializedInvitation = useSyncExternalStore(
    subscribeToStorage,
    () => getSerializedClientInvitation(slug, initialInvitation),
    () => serializedServer
  );

  const invitation: InvitationData | null = serializedInvitation
    ? (JSON.parse(serializedInvitation) as InvitationData)
    : null;

  if (!invitation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCFBF7] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E6DAC2] bg-white p-8 text-center shadow-sm">
          <h1 className="font-serif text-3xl font-semibold text-[#2A1F0D]">
            Davetiye Bulunamadı
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5F5341]">
            <span className="font-semibold">davetle.tr/{slug}</span> adresine
            ait bir davetiye bulunamadı. İsterseniz örnek davetiyeyi
            inceleyebilir veya yeni bir davetiye oluşturabilirsiniz.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href={`/${DEFAULT_DEMO_SLUG}`}
              className="rounded-xl bg-[#9A7422] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#826018]"
            >
              Örnek Davetiyeyi Gör
            </Link>
            <Link
              href="/olustur"
              className="rounded-xl border border-[#D8C7A4] bg-white px-4 py-3 text-sm font-medium text-[#4D3D23] transition hover:bg-[#FAF4E6]"
            >
              Yeni Davetiye Oluştur
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <InvitationRenderer invitation={invitation} />;
}
