import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import PanelClient from "@/components/PanelClient";
import { getPanelDataByAdminKey } from "@/lib/invitations-service";

export const metadata: Metadata = {
  title: "Davetiye Yönetim Paneli | davetle.tr",
  description: "Davetiyenize gelen katılım yanıtlarını güvenle yönetin.",
  robots: {
    index: false,
    follow: false,
  },
};

async function PanelContent({
  params,
}: {
  params: Promise<{ anahtar: string }>;
}) {
  await connection();
  const { anahtar } = await params;
  const result = await getPanelDataByAdminKey(anahtar);

  return (
    <PanelClient
      adminKey={anahtar}
      initialStatus={result.status}
      initialData={result.status === "ok" ? result.data : undefined}
    />
  );
}

function PanelLoadingSkeleton() {
  return (
    <div
      className="min-h-screen bg-[#FCFBF7] px-4 py-6 sm:px-6 sm:py-10"
      role="status"
      aria-label="Davetiyeniz yükleniyor"
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-center gap-2.5 py-2 text-sm font-medium text-[#5C4B2E]">
          <span
            className="h-5 w-5 animate-spin rounded-full border-2 border-[#C9A24D] border-t-transparent"
            aria-hidden="true"
          />
          <span>Davetiye bilgileriniz yükleniyor...</span>
        </div>
        <div className="h-44 animate-pulse rounded-2xl border border-[#E6DAC2] bg-white p-6" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="h-24 animate-pulse rounded-2xl border border-[#E6DAC2] bg-white" />
          <div className="h-24 animate-pulse rounded-2xl border border-[#E6DAC2] bg-white" />
          <div className="h-24 animate-pulse rounded-2xl border border-[#E6DAC2] bg-white" />
        </div>
        <div className="h-64 animate-pulse rounded-2xl border border-[#E6DAC2] bg-white" />
      </div>
    </div>
  );
}

export default function PanelPage({
  params,
}: {
  params: Promise<{ anahtar: string }>;
}) {
  return (
    <Suspense fallback={<PanelLoadingSkeleton />}>
      <PanelContent params={params} />
    </Suspense>
  );
}
