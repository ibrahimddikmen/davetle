"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  getDemoInvitationBySlug,
  getDemoRsvps,
  getDemoSlugByPanelKey,
} from "@/lib/demo-storage";
import { EVENT_TYPE_LABELS, type PanelData } from "@/types/invitation";

interface PanelClientProps {
  adminKey: string;
  initialStatus: "ok" | "not_found" | "demo" | "misconfigured";
  initialData?: PanelData;
}

function escapeCsvCell(raw: string): string {
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function emptySubscribe() {
  return () => {};
}

export default function PanelClient({
  adminKey,
  initialStatus,
  initialData,
}: PanelClientProps) {
  const [refreshedData, setRefreshedData] = useState<PanelData | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyAttending, setOnlyAttending] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const origin = isClient ? window.location.origin : "";

  const demoLookup = useMemo<{
    status: "ok" | "not_found" | "demo";
    data: PanelData | null;
  }>(() => {
    if (initialStatus !== "demo") {
      return { status: "ok", data: null };
    }
    if (!isClient) {
      return { status: "demo", data: null };
    }

    const slug = getDemoSlugByPanelKey(adminKey);
    if (!slug) {
      return { status: "not_found", data: null };
    }

    const invitation = getDemoInvitationBySlug(slug);
    if (!invitation) {
      return { status: "not_found", data: null };
    }

    const demoRsvps = getDemoRsvps(slug);
    let attendingCount = 0;
    let decliningCount = 0;
    let totalGuests = 0;

    const rsvps = demoRsvps.map((item, idx) => {
      if (item.attending) {
        attendingCount += 1;
        totalGuests += Math.max(1, item.guestCount);
      } else {
        decliningCount += 1;
      }
      return {
        id: `demo-${idx}-${item.submittedAt}`,
        guestName: item.guestName,
        attending: item.attending,
        guestCount: item.guestCount,
        note: item.note,
        submittedAt: item.submittedAt,
      };
    });

    return {
      status: "ok",
      data: {
        invitation,
        rsvps: rsvps.reverse(),
        summary: {
          attendingCount,
          decliningCount,
          totalGuests,
        },
      },
    };
  }, [adminKey, initialStatus, isClient]);

  const status =
    initialStatus === "demo" ? demoLookup.status : initialStatus;
  const panelData =
    initialStatus === "demo"
      ? demoLookup.data
      : (refreshedData ?? initialData ?? null);

  const filteredRsvps = useMemo(() => {
    if (!panelData) return [];
    const q = searchQuery.trim().toLocaleLowerCase("tr-TR");

    return panelData.rsvps.filter((item) => {
      if (onlyAttending && !item.attending) {
        return false;
      }
      if (!q) return true;
      const inName = item.guestName.toLocaleLowerCase("tr-TR").includes(q);
      const inNote = item.note.toLocaleLowerCase("tr-TR").includes(q);
      return inName || inNote;
    });
  }, [panelData, searchQuery, onlyAttending]);

  async function handleRefresh() {
    if (initialStatus === "demo") return;
    setRefreshing(true);
    try {
      const response = await fetch(
        `/api/panel/${encodeURIComponent(adminKey)}`,
        { cache: "no-store" }
      );
      if (!response.ok) return;
      const json = (await response.json()) as {
        ok?: boolean;
        data?: PanelData;
      };
      if (json.ok && json.data) {
        setRefreshedData(json.data);
      }
    } finally {
      setRefreshing(false);
    }
  }

  async function handleCopyInviteLink() {
    if (!panelData) return;
    const url = origin
      ? `${origin}/${panelData.invitation.slug}`
      : `/${panelData.invitation.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      // Pano erişimi engellenirse sessizce geç
    }
  }

  function handleDownloadCsv() {
    if (!panelData) return;

    const headers = ["Ad Soyad", "Cevap", "Kişi Sayısı", "Not", "Tarih"];
    const rows = filteredRsvps.map((item) => [
      escapeCsvCell(item.guestName),
      escapeCsvCell(item.attending ? "Katılıyor" : "Katılmıyor"),
      escapeCsvCell(String(item.attending ? item.guestCount : 0)),
      escapeCsvCell(item.note || "-"),
      escapeCsvCell(formatDateTime(item.submittedAt)),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCsvCell).join(","), ...rows.map((r) => r.join(","))].join(
        "\r\n"
      );

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${panelData.invitation.slug}-misafir-listesi.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  if (status === "demo") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCFBF7] px-4">
        <p className="text-sm text-[#6B5E4B]">Yönetim paneli yükleniyor...</p>
      </div>
    );
  }

  if (status === "misconfigured") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCFBF7] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E6DAC2] bg-white p-8 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#2A1F0D]">
            Sunucu Yapılandırması Eksik
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5F5341]">
            Yönetim panelinin verileri sunucu üzerinden güvenli okuyabilmesi için
            ortam değişkenlerinde <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
            tanımlanmalıdır.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-[#9A7422] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#826018]"
          >
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    );
  }

  if (status === "not_found" || !panelData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCFBF7] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E6DAC2] bg-white p-8 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#2A1F0D]">
            Panel Bulunamadı
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5F5341]">
            Bu yönetim anahtarına ait bir davetiye bulunamadı veya bağlantı
            hatalı. Lütfen davetiyeyi oluştururken kaydettiğiniz tam panel
            linkini kontrol edin.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/olustur"
              className="rounded-xl bg-[#9A7422] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#826018]"
            >
              Yeni Davetiye Oluştur
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-[#D8C7A4] bg-white px-4 py-3 text-sm font-medium text-[#4D3D23] transition hover:bg-[#FAF4E6]"
            >
              Ana Sayfaya Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { invitation, summary } = panelData;
  const eventLabel = EVENT_TYPE_LABELS[invitation.eventType] ?? "Davet";
  const inviteFullUrl = origin
    ? `${origin}/${invitation.slug}`
    : `https://davetle.tr/${invitation.slug}`;
  const whatsappText = `${invitation.names} ${eventLabel} davetiyemize davetlisiniz! Detaylar ve katılım bildirimi için: ${inviteFullUrl}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  const showPendingCard =
    typeof summary.pendingCount === "number" && summary.pendingCount > 0;

  return (
    <div className="min-h-screen bg-[#FCFBF7] text-[#231F1A]">
      <header className="border-b border-[#EDE4D3] bg-[#FCFBF7]/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="rounded-full border border-[#D8C7A4] bg-white px-3.5 py-1.5 text-xs font-medium text-[#5C4B2E] transition hover:bg-[#FAF4E6] disabled:opacity-60"
            >
              {refreshing ? "Yenileniyor..." : "Yenile"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        {/* Üst Bilgi & Paylaşım Kartı */}
        <section className="rounded-2xl border border-[#E6DAC2] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="inline-block rounded-full bg-[#FAF4E6] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#9A7422]">
                {eventLabel} Yönetim Paneli
              </span>
              <h1 className="mt-2 font-serif text-2xl font-semibold text-[#2A1F0D] sm:text-3xl">
                {invitation.names}
              </h1>
              <p className="mt-1 text-xs text-[#6B5E4B] sm:text-sm">
                {invitation.date} • Saat {invitation.time} •{" "}
                {invitation.venueName}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href={`/${invitation.slug}`}
                target="_blank"
                className="inline-flex items-center justify-center rounded-xl border border-[#D8C7A4] bg-[#FCFBF7] px-4 py-2.5 text-xs font-semibold text-[#5C4B2E] transition hover:bg-[#FAF4E6]"
              >
                Davetiyeyi Aç (/{invitation.slug})
              </Link>

              <button
                type="button"
                onClick={handleCopyInviteLink}
                className="inline-flex items-center justify-center rounded-xl border border-[#D8C7A4] bg-white px-4 py-2.5 text-xs font-semibold text-[#5C4B2E] transition hover:bg-[#FAF4E6]"
              >
                {copiedInvite ? "Link Kopyalandı!" : "Davetiye Linkini Kopyala"}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#20BD5A]"
              >
                WhatsApp&apos;ta Paylaş
              </a>
            </div>
          </div>
        </section>

        {/* Özet Kartları */}
        <section
          aria-label="Katılım Özeti"
          className={`mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 ${
            showPendingCard ? "lg:grid-cols-4" : ""
          }`}
        >
          <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Katılıyor
            </p>
            <p className="mt-1.5 font-serif text-3xl font-semibold text-emerald-900">
              {summary.attendingCount}
            </p>
            <p className="mt-0.5 text-xs text-emerald-700/80">
              Katılım onaylayan yanıt
            </p>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
              Katılmıyor
            </p>
            <p className="mt-1.5 font-serif text-3xl font-semibold text-rose-900">
              {summary.decliningCount}
            </p>
            <p className="mt-0.5 text-xs text-rose-700/80">
              Katılamayacak yanıt
            </p>
          </div>

          {showPendingCard && (
            <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                Cevap Bekleyen
              </p>
              <p className="mt-1.5 font-serif text-3xl font-semibold text-amber-900">
                {summary.pendingCount}
              </p>
              <p className="mt-0.5 text-xs text-amber-700/80">
                Henüz yanıtlanmadı
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-[#DFCFA9] bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7422]">
              Toplam Gelecek Kişi
            </p>
            <p className="mt-1.5 font-serif text-3xl font-semibold text-[#2A1F0D]">
              {summary.totalGuests}
            </p>
            <p className="mt-0.5 text-xs text-[#6B5E4B]">
              Refakatçiler dahil toplam
            </p>
          </div>
        </section>

        {/* Arama, Filtre ve CSV İndir */}
        <section className="mt-6 rounded-2xl border border-[#E6DAC2] bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ad veya not içinde ara..."
                aria-label="Misafir ara"
                className="w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2 text-sm text-[#231F1A] placeholder:text-[#9E8F77] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20 sm:max-w-xs"
              />

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2 text-xs font-medium text-[#4D3D23]">
                <input
                  type="checkbox"
                  checked={onlyAttending}
                  onChange={(e) => setOnlyAttending(e.target.checked)}
                  className="h-4 w-4 rounded border-[#C9A24D] accent-[#9A7422]"
                />
                Sadece katılanlar
              </label>
            </div>

            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filteredRsvps.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9A24D] bg-[#FAF3E3] px-4 py-2 text-xs font-semibold text-[#6B4F12] transition hover:bg-[#F2E5C6] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>CSV İndir</span>
              <span className="rounded-full bg-[#9A7422] px-2 py-0.5 text-[10px] font-semibold text-white">
                Premium
              </span>
            </button>
          </div>

          {/* Boş Durum */}
          {filteredRsvps.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[#DFD2BA] bg-[#FCFBF7] p-8 text-center">
              <p className="text-sm font-medium text-[#4D3D23]">
                {panelData.rsvps.length === 0
                  ? "Henüz misafir yanıtı gelmedi."
                  : "Arama veya filtreye uygun yanıt bulunamadı."}
              </p>
              <p className="mt-1 text-xs text-[#7D6E57]">
                Davetiye linkinizi misafirlerinizle paylaştıkça yanıtlar burada
                listelenecektir.
              </p>
            </div>
          ) : (
            <>
              {/* Mobil Kart Görünümü */}
              <div className="mt-4 space-y-3 md:hidden">
                {filteredRsvps.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[#EDE4D3] bg-[#FCFBF7] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-semibold text-[#2A1F0D]">
                        {item.guestName}
                      </h2>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.attending
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {item.attending ? "Katılıyor" : "Katılmıyor"}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs text-[#6B5E4B]">
                      <span>
                        Kişi Sayısı:{" "}
                        <strong className="text-[#2A1F0D]">
                          {item.attending ? item.guestCount : 0}
                        </strong>
                      </span>
                      <span>{formatDateTime(item.submittedAt)}</span>
                    </div>

                    {item.note && (
                      <p className="mt-2.5 rounded-lg border border-[#EDE4D3] bg-white px-3 py-2 text-xs leading-relaxed text-[#4D3D23]">
                        {item.note}
                      </p>
                    )}
                  </article>
                ))}
              </div>

              {/* Masaüstü Tablo Görünümü */}
              <div className="mt-4 hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EDE4D3] text-[11px] font-semibold uppercase tracking-wider text-[#7D6E57]">
                      <th className="py-3 pr-4">Ad</th>
                      <th className="py-3 pr-4">Cevap</th>
                      <th className="py-3 pr-4">Kişi Sayısı</th>
                      <th className="py-3 pr-4">Not</th>
                      <th className="py-3 text-right">Tarih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3ECE0]">
                    {filteredRsvps.map((item) => (
                      <tr key={item.id} className="hover:bg-[#FCFBF7]">
                        <td className="py-3.5 pr-4 font-medium text-[#2A1F0D]">
                          {item.guestName}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              item.attending
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {item.attending ? "Katılıyor" : "Katılmıyor"}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-[#4D3D23]">
                          {item.attending ? item.guestCount : 0}
                        </td>
                        <td className="max-w-xs py-3.5 pr-4 text-xs leading-relaxed text-[#5F5341]">
                          {item.note || "-"}
                        </td>
                        <td className="whitespace-nowrap py-3.5 text-right text-xs text-[#7D6E57]">
                          {formatDateTime(item.submittedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
