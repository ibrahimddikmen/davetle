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

export default function PanelPage({
  params,
}: {
  params: Promise<{ anahtar: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FCFBF7] px-4">
          <p className="text-sm text-[#6B5E4B]">Yönetim paneli yükleniyor...</p>
        </div>
      }
    >
      <PanelContent params={params} />
    </Suspense>
  );
}
