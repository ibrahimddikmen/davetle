import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import PanelLoginClient from "@/components/PanelLoginClient";
import { consumePanelLoginToken } from "@/lib/invitations-service";

export const metadata: Metadata = {
  title: "Yönetim Paneli Girişi | davetle.tr",
  description: "E-posta adresinizle davetiye yönetim panelinize güvenle giriş yapın.",
  robots: {
    index: false,
    follow: false,
  },
};

async function PanelLoginContent({
  searchParams,
}: {
  searchParams: Promise<{ giris?: string }>;
}) {
  await connection();
  const { giris } = await searchParams;

  if (!giris) {
    return <PanelLoginClient mode="request" />;
  }

  const result = await consumePanelLoginToken(giris);

  if (result.status === "single") {
    redirect(`/panel/${result.adminKey}`);
  }

  if (result.status === "multiple") {
    return (
      <PanelLoginClient
        mode="multiple"
        invitations={result.invitations}
        selectionToken={result.selectionToken}
      />
    );
  }

  if (result.status === "empty") {
    return (
      <PanelLoginClient
        mode="request"
        initialError="Bu e-posta adresine kayıtlı bir davetiye bulunamadı."
      />
    );
  }

  return (
    <PanelLoginClient
      mode="request"
      initialError="Bu giriş bağlantısının süresi dolmuş veya daha önce kullanılmış. Aşağıdan yeni bir bağlantı isteyebilirsiniz."
    />
  );
}

export default function PanelLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ giris?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FCFBF7] px-4">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#5C4B2E]">
            <span
              className="h-5 w-5 animate-spin rounded-full border-2 border-[#C9A24D] border-t-transparent"
              aria-hidden="true"
            />
            <span>Giriş sayfası hazırlanıyor...</span>
          </div>
        </div>
      }
    >
      <PanelLoginContent searchParams={searchParams} />
    </Suspense>
  );
}
