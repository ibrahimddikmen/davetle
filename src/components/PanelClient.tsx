"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  getDemoInvitationBySlug,
  getDemoRsvps,
  getDemoSlugByPanelKey,
} from "@/lib/demo-storage";
import type { EventType, PanelData } from "@/types/invitation";

interface PanelClientProps {
  adminKey: string;
  initialStatus: "ok" | "not_found" | "demo" | "misconfigured";
  initialData?: PanelData;
}

type FilterTab = "all" | "attending" | "declining";

const GUIDE_STORAGE_KEY = "davetle_panel_guide_dismissed";
const AUTO_REFRESH_INTERVAL_MS = 60_000;

const EVENT_TITLE_SUFFIX: Record<EventType, string> = {
  dugun: "Düğünü",
  nisan: "Nişanı",
  kina: "Kına Gecesi",
  sunnet: "Sünnet Töreni",
  "dogum-gunu": "Doğum Günü",
  diger: "Daveti",
};

function getEventDisplayTitle(names: string, eventType: EventType): string {
  const cleanNames = names.trim();
  const suffix = EVENT_TITLE_SUFFIX[eventType] ?? "Daveti";
  const lowerNames = cleanNames.toLocaleLowerCase("tr-TR");
  const lowerSuffix = suffix.toLocaleLowerCase("tr-TR");
  if (lowerNames.includes(lowerSuffix)) {
    return cleanNames;
  }
  return `${cleanNames} ${suffix}`;
}

function formatEventDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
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

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diffSeconds < 60) return "Az önce";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} dakika önce`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} saat önce`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Dün";
  if (diffDays < 30) return `${diffDays} gün önce`;

  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
  }).format(date);
}

function escapeCsvCell(raw: string): string {
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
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
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const [guideDismissedInSession, setGuideDismissedInSession] = useState(false);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const origin = isClient ? window.location.origin : "";

  const isGuideDismissedInStorage = useMemo(() => {
    if (!isClient) return true;
    try {
      return window.localStorage.getItem(GUIDE_STORAGE_KEY) === "1";
    } catch {
      return true;
    }
  }, [isClient]);

  const showGuide = !guideDismissedInSession && !isGuideDismissedInStorage;

  function handleDismissGuide() {
    setGuideDismissedInSession(true);
    try {
      window.localStorage.setItem(GUIDE_STORAGE_KEY, "1");
    } catch {
      // Tarayıcı depolama alanı erişilemezse sessizce geç
    }
  }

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

  const fetchLatestData = useCallback(
    async (silent: boolean) => {
      if (initialStatus === "demo" || initialStatus !== "ok") return;
      if (!silent) {
        setRefreshing(true);
        setRefreshError(false);
      }
      try {
        const response = await fetch(
          `/api/panel/${encodeURIComponent(adminKey)}`,
          { cache: "no-store" }
        );
        if (!response.ok) {
          if (!silent) setRefreshError(true);
          return;
        }
        const json = (await response.json()) as {
          ok?: boolean;
          data?: PanelData;
        };
        if (json.ok && json.data) {
          setRefreshedData(json.data);
          setRefreshError(false);
        } else if (!silent) {
          setRefreshError(true);
        }
      } catch {
        if (!silent) setRefreshError(true);
      } finally {
        if (!silent) setRefreshing(false);
      }
    },
    [adminKey, initialStatus]
  );

  // Sayfa açıkken her 60 saniyede bir sessizce yenile
  useEffect(() => {
    if (initialStatus !== "ok") return;
    const intervalId = window.setInterval(() => {
      void fetchLatestData(true);
    }, AUTO_REFRESH_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [fetchLatestData, initialStatus]);

  const totalResponsesCount = panelData ? panelData.rsvps.length : 0;
  const showSearchBox = totalResponsesCount > 15;

  const filteredRsvps = useMemo(() => {
    if (!panelData) return [];
    const q = showSearchBox ? searchQuery.trim().toLocaleLowerCase("tr-TR") : "";

    return panelData.rsvps.filter((item) => {
      if (filterTab === "attending" && !item.attending) return false;
      if (filterTab === "declining" && item.attending) return false;
      if (!q) return true;
      const inName = item.guestName.toLocaleLowerCase("tr-TR").includes(q);
      const inNote = item.note.toLocaleLowerCase("tr-TR").includes(q);
      return inName || inNote;
    });
  }, [panelData, filterTab, searchQuery, showSearchBox]);

  async function handleCopyInviteLink() {
    if (!panelData) return;
    const url = origin
      ? `${origin}/${panelData.invitation.slug}`
      : `/${panelData.invitation.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2500);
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

  // Yükleme durumu (iskelet + spinner)
  if (status === "demo") {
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

  // Hata durumu
  if (status === "misconfigured") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCFBF7] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E6DAC2] bg-white p-7 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#2A1F0D]">
            Bir Sorun Oluştu
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#5F5341]">
            Bir sorun oluştu, lütfen sayfayı yenileyin.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#9A7422] px-5 py-3 text-base font-semibold text-white transition hover:bg-[#826018]"
          >
            Sayfayı Yenile
          </button>
        </div>
      </div>
    );
  }

  // Geçersiz bağlantı durumu
  if (status === "not_found" || !panelData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCFBF7] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E6DAC2] bg-white p-7 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#2A1F0D]">
            Bağlantı Geçersiz
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#5F5341]">
            Bu bağlantı geçersiz görünüyor. Giriş bağlantınızı e-postanızdan
            tekrar isteyebilirsiniz.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/panel-giris"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#9A7422] px-5 py-3 text-base font-semibold text-white transition hover:bg-[#826018]"
            >
              Giriş Bağlantısı İste
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D8C7A4] bg-white px-5 py-2.5 text-sm font-medium text-[#4D3D23] transition hover:bg-[#FAF4E6]"
            >
              Ana Sayfaya Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { invitation, summary } = panelData;
  const eventTitle = getEventDisplayTitle(
    invitation.names,
    invitation.eventType
  );
  const formattedDate = formatEventDate(invitation.date);
  const inviteFullUrl = origin
    ? `${origin}/${invitation.slug}`
    : `https://davetle.tr/${invitation.slug}`;
  const whatsappMessage = `${eventTitle} davetiyemiz hazır 💌 Buradan açabilirsiniz: ${inviteFullUrl}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;

  const totalAnswers = summary.attendingCount + summary.decliningCount;

  return (
    <div className="min-h-screen bg-[#FCFBF7] text-[#231F1A]">
      <header className="border-b border-[#EDE4D3] bg-[#FCFBF7]/95">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-2.5 sm:px-6">
          <BrandLogo />
          <Link
            href={`/${invitation.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#D8C7A4] bg-white px-4 py-2 text-sm font-semibold text-[#4D3D23] transition hover:bg-[#FAF4E6]"
          >
            Davetiyemi aç
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-5 sm:px-6 sm:py-8">
        {/* İlk açılış kısa rehberi */}
        {showGuide && (
          <section
            aria-label="Hızlı başlangıç rehberi"
            className="rounded-2xl border border-[#DFCFA9] bg-[#FAF4E6] p-4 shadow-sm sm:p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#2A1F0D]">
                  Hoş geldiniz! Buradan davetiyenizi kolayca takip edebilirsiniz:
                </p>
                <ol className="flex flex-col gap-1 text-sm text-[#4D3D23] sm:flex-row sm:flex-wrap sm:gap-x-4">
                  <li>1. Davetiyeni paylaş</li>
                  <li>2. Cevaplar burada görünür</li>
                  <li>3. Gelecek kişi sayısını takip et</li>
                </ol>
              </div>
              <button
                type="button"
                onClick={handleDismissGuide}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[#9A7422] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#826018]"
              >
                Anladım
              </button>
            </div>
          </section>
        )}

        {/* Üst Bölüm: Etkinlik Bilgileri ve Paylaşım Butonları */}
        <section className="rounded-2xl border border-[#E6DAC2] bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h1 className="font-serif text-2xl font-semibold leading-tight text-[#2A1F0D] sm:text-3xl">
              {eventTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5F5341] sm:text-base">
              {formattedDate}
              {invitation.time ? ` • Saat ${invitation.time}` : ""}
            </p>
            <p className="mt-0.5 text-sm text-[#6B5E4B]">
              {invitation.venueName}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#166534]"
            >
              <span>Davetiyeyi WhatsApp&apos;ta paylaş</span>
            </a>

            <button
              type="button"
              onClick={handleCopyInviteLink}
              aria-live="polite"
              className={`inline-flex min-h-[50px] items-center justify-center rounded-xl border px-5 py-3 text-base font-semibold transition ${
                copiedInvite
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-[#C9A24D] bg-[#FAF4E6] text-[#4D3D23] hover:bg-[#F3E7CC]"
              }`}
            >
              {copiedInvite ? "Kopyalandı ✓" : "Linki kopyala"}
            </button>
          </div>

          <div className="mt-3">
            <Link
              href={`/${invitation.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#E6DAC2] bg-[#FCFBF7] px-4 py-2.5 text-sm font-medium text-[#5C4B2E] transition hover:bg-[#FAF4E6]"
            >
              Davetiyemi aç
            </Link>
          </div>
        </section>

        {/* Özet Kartları */}
        <section
          aria-label="Katılım özeti"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm sm:p-5">
            <p className="text-sm font-semibold text-emerald-900">
              Gelecek kişi
            </p>
            <p className="mt-1 font-serif text-4xl font-semibold text-emerald-950">
              {summary.totalGuests}
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              Katılıyorum diyenlerin toplamı
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:col-span-2">
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 shadow-sm sm:p-5">
              <p className="text-sm font-semibold text-stone-700">
                Katılamayacak
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-stone-900 sm:text-4xl">
                {summary.decliningCount}
              </p>
              <p className="mt-1 text-xs text-stone-600">
                Gelmeyecek cevap
              </p>
            </div>

            <div className="rounded-2xl border border-[#DFCFA9] bg-[#FAF4E6] p-4 shadow-sm sm:p-5">
              <p className="text-sm font-semibold text-[#6B4F12]">
                Toplam cevap
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-[#2A1F0D] sm:text-4xl">
                {totalAnswers}
              </p>
              <p className="mt-1 text-xs text-[#6B5E4B]">
                Gelen tüm yanıtlar
              </p>
            </div>
          </div>
        </section>

        {/* Cevap Listesi */}
        <section
          aria-label="Misafir cevapları"
          className="rounded-2xl border border-[#E6DAC2] bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-semibold text-[#2A1F0D]">
              Cevaplar
            </h2>

            <button
              type="button"
              onClick={() => void fetchLatestData(false)}
              disabled={refreshing}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D8C7A4] bg-[#FCFBF7] px-4 py-2 text-sm font-medium text-[#4D3D23] transition hover:bg-[#FAF4E6] disabled:opacity-60"
            >
              {refreshing && (
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-[#9A7422] border-t-transparent"
                  aria-hidden="true"
                />
              )}
              <span>{refreshing ? "Yenileniyor..." : "Yenile"}</span>
            </button>
          </div>

          {refreshError && (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            >
              Bir sorun oluştu, lütfen sayfayı yenileyin.
            </div>
          )}

          {/* Filtre Düğmeleri */}
          <div
            role="group"
            aria-label="Cevapları filtrele"
            className="mt-4 flex flex-wrap gap-2"
          >
            {(
              [
                { id: "all", label: "Hepsi" },
                { id: "attending", label: "Gelenler" },
                { id: "declining", label: "Gelmeyenler" },
              ] as const
            ).map((tab) => {
              const active = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilterTab(tab.id)}
                  className={`inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? "bg-[#9A7422] text-white shadow-sm"
                      : "border border-[#DFD2BA] bg-[#FCFBF7] text-[#4D3D23] hover:bg-[#FAF4E6]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 15'ten fazla cevap varsa küçük arama kutusu */}
          {showSearchBox && (
            <div className="mt-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="İsimle ara..."
                aria-label="Cevaplarda isim ara"
                className="min-h-[44px] w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2 text-sm text-[#231F1A] placeholder:text-[#8A7B64] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20 sm:max-w-xs"
              />
            </div>
          )}

          {/* Boş Durum veya Kart Listesi */}
          {panelData.rsvps.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#DFD2BA] bg-[#FCFBF7] p-6 text-center sm:p-8">
              <p className="text-base font-medium leading-relaxed text-[#4D3D23]">
                Henüz cevap gelmedi. Davetiyeni paylaşınca cevaplar burada
                görünecek.
              </p>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#15803D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166534]"
              >
                Davetiyeyi WhatsApp&apos;ta paylaş
              </a>
            </div>
          ) : filteredRsvps.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#DFD2BA] bg-[#FCFBF7] p-6 text-center">
              <p className="text-sm font-medium text-[#5F5341]">
                Bu seçime uygun cevap bulunamadı.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3" aria-label="Gelen cevaplar">
              {filteredRsvps.map((item) => {
                const relativeTime = formatRelativeTime(item.submittedAt);
                const exactTime = formatDateTime(item.submittedAt);
                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-[#EDE4D3] bg-[#FCFBF7] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#2A1F0D]">
                          {item.guestName}
                        </h3>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.attending
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {item.attending ? "Katılıyor" : "Katılamıyor"}
                        </span>
                      </div>

                      {item.attending && (
                        <span className="text-sm font-semibold text-[#2A1F0D]">
                          {Math.max(1, item.guestCount)} kişi
                        </span>
                      )}
                    </div>

                    {item.note.trim().length > 0 && (
                      <p className="mt-2.5 rounded-lg border border-[#EDE4D3] bg-white px-3 py-2 text-sm leading-relaxed text-[#4D3D23]">
                        {item.note}
                      </p>
                    )}

                    {relativeTime && (
                      <p
                        className="mt-2 text-xs text-[#6B5E4B]"
                        title={exactTime}
                      >
                        {relativeTime}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {/* Alt kısım: Excel'e aktar (CSV) */}
          <div className="mt-6 flex justify-end border-t border-[#F3ECE0] pt-4">
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filteredRsvps.length === 0}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D8C7A4] bg-[#FCFBF7] px-4 py-2 text-xs font-medium text-[#5C4B2E] transition hover:bg-[#FAF4E6] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Excel&apos;e aktar (CSV)
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
