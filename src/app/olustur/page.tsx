"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { TEMPLATE_OPTIONS } from "@/components/templates";
import { saveDemoInvitation, saveDemoPanelKey } from "@/lib/demo-storage";
import { createTurkishSlug } from "@/lib/mock-invitations";
import {
  EVENT_TYPE_LABELS,
  type EventType,
  type InvitationData,
  type TemplateId,
} from "@/types/invitation";

interface CreatedInvitationInfo {
  slug: string;
  adminKey: string;
  names: string;
  mode: "supabase" | "demo";
  emailSent: boolean;
}

export default function CreateInvitationPage() {
  const [eventType, setEventType] = useState<EventType>("dugun");
  const [templateId, setTemplateId] = useState<TemplateId>(
    "classic-gold-wedding"
  );
  const [names, setNames] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [date, setDate] = useState("2026-08-22");
  const [time, setTime] = useState("19:30");
  const [venueName, setVenueName] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [message, setMessage] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdInfo, setCreatedInfo] = useState<CreatedInvitationInfo | null>(
    null
  );
  const [copiedType, setCopiedType] = useState<"invite" | "panel" | null>(null);

  const generatedSlug = slugEdited
    ? createTurkishSlug(customSlug)
    : createTurkishSlug(names) || "ornek-davet";

  function handleNamesChange(value: string) {
    setNames(value);
    if (!slugEdited) {
      setCustomSlug(createTurkishSlug(value));
    }
  }

  function handleSlugChange(value: string) {
    setSlugEdited(true);
    setCustomSlug(createTurkishSlug(value));
  }

  function fillSampleData() {
    const sampleNames = "Defne & Arda";
    setEventType("dugun");
    setNames(sampleNames);
    setSlugEdited(false);
    setCustomSlug(createTurkishSlug(sampleNames));
    setDate("2026-09-19");
    setTime("19:00");
    setVenueName("Kuruçeşme Sahil Davet Alanı, Beşiktaş / İstanbul");
    setMapsUrl("https://maps.google.com/?q=Kurucesme+Istanbul");
    setMessage(
      "Bir ömür boyu sürecek mutluluğumuza ilk adımı atarken siz değerli dostlarımızı yanımızda görmekten büyük sevinç duyarız."
    );
    setOwnerEmail("ornek@davetle.tr");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!names.trim() || !date || !time || !venueName.trim() || !message.trim()) {
      setError(
        "Lütfen isimler, tarih, saat, mekan adı ve kısa metin alanlarını doldurun."
      );
      return;
    }

    const trimmedEmail = ownerEmail.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError("Lütfen geçerli bir e-posta adresi girin.");
      return;
    }

    if (!kvkkAccepted) {
      setError("Devam etmek için KVKK aydınlatma metnini onaylamanız gerekir.");
      return;
    }

    const finalSlug = generatedSlug || `davet-${Date.now()}`;
    const payload: InvitationData = {
      slug: finalSlug,
      eventType,
      templateId,
      names: names.trim(),
      date,
      time,
      venueName: venueName.trim(),
      mapsUrl: mapsUrl.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    setSubmitting(true);

    try {
      const response = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          ownerEmail: trimmedEmail,
          kvkkAccepted,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        mode?: "supabase" | "demo";
        invitation?: InvitationData;
        adminKey?: string;
        emailSent?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(
          data.error ?? "Davetiye oluşturulurken bir hata oluştu. Lütfen tekrar deneyin."
        );
        setSubmitting(false);
        return;
      }

      const finalCreatedSlug = data.invitation?.slug ?? finalSlug;
      const finalAdminKey = data.adminKey ?? "";

      if (data.mode === "demo") {
        saveDemoInvitation({ ...payload, slug: finalCreatedSlug });
        if (finalAdminKey) {
          saveDemoPanelKey(finalCreatedSlug, finalAdminKey);
        }
      }

      setCreatedInfo({
        slug: finalCreatedSlug,
        adminKey: finalAdminKey,
        names: payload.names,
        mode: data.mode ?? "supabase",
        emailSent: Boolean(data.emailSent),
      });
      setSubmitting(false);
    } catch {
      setError("Bağlantı hatası oluştu. Lütfen tekrar deneyin.");
      setSubmitting(false);
    }
  }

  async function copyLink(path: string, type: "invite" | "panel") {
    try {
      const fullUrl =
        typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Pano erişimi engellenirse sessizce geç
    }
  }

  return (
    <div className="min-h-screen bg-[#FCFBF7] text-[#231F1A]">
      {/* Üst Menü */}
      <header className="border-b border-[#EDE4D3] bg-[#FCFBF7]/90">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-2.5 sm:px-6">
          <BrandLogo />

          <Link
            href="/"
            className="text-sm font-medium text-[#5C4B2E] transition hover:text-[#9A7422]"
          >
            Ana Sayfaya Dön
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        {createdInfo ? (
          <section className="rounded-2xl border border-[#E6DAC2] bg-white p-6 shadow-sm sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#9A7422]/10 text-[#9A7422]">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <div className="mt-4 text-center">
              <h1 className="font-serif text-3xl font-semibold text-[#2A1F0D]">
                Davetiyeniz Hazır
              </h1>
              <p className="mt-2 text-sm text-[#6B5E4B]">
                <span className="font-medium text-[#2A1F0D]">
                  {createdInfo.names}
                </span>{" "}
                için davetiyeniz yayınlandı.
              </p>
            </div>

            {/* Davetiye Linki */}
            <div className="mt-6 rounded-xl border border-[#E6DAC2] bg-[#FCFBF7] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D23]">
                Misafir Davetiye Linki
              </p>
              <p className="mt-1.5 break-all font-mono text-sm text-[#2A1F0D]">
                /{createdInfo.slug}
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <Link
                  href={`/${createdInfo.slug}`}
                  className="inline-flex items-center justify-center rounded-xl bg-[#9A7422] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#826018]"
                >
                  Davetiyeyi Görüntüle
                </Link>
                <button
                  type="button"
                  onClick={() => copyLink(`/${createdInfo.slug}`, "invite")}
                  className="inline-flex items-center justify-center rounded-xl border border-[#D8C7A4] bg-white px-4 py-2.5 text-xs font-semibold text-[#5C4B2E] transition hover:bg-[#FAF4E6]"
                >
                  {copiedType === "invite" ? "Kopyalandı!" : "Davetiye Linkini Kopyala"}
                </button>
              </div>
            </div>

            {/* Yönetim Paneli Linki */}
            {createdInfo.adminKey && (
              <div className="mt-5 rounded-2xl border-2 border-[#C9A24D] bg-[#FAF4E6] p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <svg
                    className="mt-0.5 h-6 w-6 shrink-0 text-[#9A7422]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-base font-bold text-[#2A1F0D]">
                      Bu bağlantı yönetim panelinizdir, kaydedin
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#4D3D23]">
                      {createdInfo.emailSent
                        ? "Aynı bağlantıyı e-posta adresinize de gönderdik. Gelen cevapları buradan takip edebilirsiniz."
                        : "Gelen cevapları takip etmek için bu bağlantıyı mutlaka kaydedin."}
                    </p>
                  </div>
                </div>

                <p className="mt-3 break-all rounded-xl border border-[#DFCFA9] bg-white px-3.5 py-3 font-mono text-xs text-[#2A1F0D] sm:text-sm">
                  {typeof window !== "undefined"
                    ? `${window.location.origin}/panel/${createdInfo.adminKey}`
                    : `/panel/${createdInfo.adminKey}`}
                </p>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href={`/panel/${createdInfo.adminKey}`}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#2A1F0D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3F3017]"
                  >
                    Yönetim Paneline Git
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      copyLink(`/panel/${createdInfo.adminKey}`, "panel")
                    }
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-[#C9A24D] bg-white px-5 py-3 text-sm font-semibold text-[#4D3D23] transition hover:bg-[#FCFBF7]"
                  >
                    {copiedType === "panel"
                      ? "Panel Linki Kopyalandı ✓"
                      : "Panel Linkini Kopyala"}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setCreatedInfo(null)}
                className="text-xs font-medium text-[#6B5E4B] underline-offset-4 hover:underline"
              >
                Yeni bir davetiye daha oluştur
              </button>
            </div>
          </section>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#2A1F0D] sm:text-4xl">
              Davetiyenizi Oluşturun
            </h1>
            <p className="mt-2 text-sm text-[#6B5E4B]">
              Bilgilerinizi girin, şablonunuzu seçin ve davetiyenizi hemen
              yayınlayın.
            </p>
          </div>
          <button
            type="button"
            onClick={fillSampleData}
            className="self-start rounded-full border border-[#D8C7A4] bg-white px-4 py-2 text-xs font-medium text-[#6B511F] transition hover:bg-[#FAF4E6]"
          >
            Örnek Bilgilerle Doldur
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-2xl border border-[#E6DAC2] bg-white p-5 shadow-sm sm:p-8"
        >
          {/* Etkinlik Türü */}
          <div>
            <label
              htmlFor="event-type"
              className="block text-sm font-medium text-[#3F3424]"
            >
              Etkinlik Türü
            </label>
            <select
              id="event-type"
              value={eventType}
              onChange={(e) => setEventType(e.target.value as EventType)}
              className="mt-1.5 w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2.5 text-sm text-[#231F1A] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20"
            >
              {Object.entries(EVENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Şablon Seçimi */}
          <div>
            <span className="block text-sm font-medium text-[#3F3424]">
              Davetiye Şablonu
            </span>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {TEMPLATE_OPTIONS.map((tpl) => (
                <label
                  key={tpl.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    templateId === tpl.id
                      ? "border-[#9A7422] bg-[#FAF4E6]/60 ring-1 ring-[#9A7422]"
                      : "border-[#E6DAC2] bg-white hover:border-[#C9B387]"
                  }`}
                >
                  <input
                    type="radio"
                    name="template"
                    value={tpl.id}
                    checked={templateId === tpl.id}
                    onChange={() => setTemplateId(tpl.id)}
                    className="mt-1 accent-[#9A7422]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: tpl.swatchColor }}
                      />
                      <p className="text-sm font-semibold text-[#2A1F0D]">
                        {tpl.name}
                      </p>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="inline-block rounded-full bg-[#FAF4E6] px-2 py-0.5 text-[10px] font-medium text-[#8B6619]">
                        {tpl.effectTag}
                      </span>
                      <span className="inline-block rounded-full bg-[#F4ECDC] px-2 py-0.5 text-[10px] font-semibold text-[#7A5B1A]">
                        {tpl.tier}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B5E4B]">
                      {tpl.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* İsimler */}
          <div>
            <label
              htmlFor="names"
              className="block text-sm font-medium text-[#3F3424]"
            >
              İsimler
            </label>
            <input
              id="names"
              type="text"
              value={names}
              onChange={(e) => handleNamesChange(e.target.value)}
              placeholder="Örn: Ayşe & Mehmet"
              className="mt-1.5 w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2.5 text-sm text-[#231F1A] placeholder:text-[#A99A82] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20"
            />
          </div>

          {/* Kısa Ad (Slug) */}
          <div>
            <label
              htmlFor="slug"
              className="block text-sm font-medium text-[#3F3424]"
            >
              Davetiye Bağlantınız (Kısa Ad)
            </label>
            <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] focus-within:border-[#9A7422] focus-within:ring-2 focus-within:ring-[#9A7422]/20">
              <span className="border-r border-[#DFD2BA] bg-[#F5EFE2] px-3 py-2.5 text-xs font-medium text-[#7A5B1A] sm:text-sm">
                davetle.tr/
              </span>
              <input
                id="slug"
                type="text"
                value={customSlug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="ayse-ve-mehmet"
                className="w-full bg-transparent px-3 py-2.5 text-sm text-[#231F1A] placeholder:text-[#A99A82] focus:outline-none"
              />
            </div>
          </div>

          {/* Tarih ve Saat */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="date"
                className="block text-sm font-medium text-[#3F3424]"
              >
                Tarih
              </label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2.5 text-sm text-[#231F1A] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20"
              />
            </div>

            <div>
              <label
                htmlFor="time"
                className="block text-sm font-medium text-[#3F3424]"
              >
                Saat
              </label>
              <input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2.5 text-sm text-[#231F1A] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20"
              />
            </div>
          </div>

          {/* Mekan Adı */}
          <div>
            <label
              htmlFor="venue"
              className="block text-sm font-medium text-[#3F3424]"
            >
              Mekan Adı
            </label>
            <input
              id="venue"
              type="text"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              placeholder="Örn: Boğaz Bahçe Davet Evi, Sarıyer / İstanbul"
              className="mt-1.5 w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2.5 text-sm text-[#231F1A] placeholder:text-[#A99A82] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20"
            />
          </div>

          {/* Google Maps Linki */}
          <div>
            <label
              htmlFor="maps-url"
              className="block text-sm font-medium text-[#3F3424]"
            >
              Google Maps Linki
            </label>
            <input
              id="maps-url"
              type="url"
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              placeholder="https://maps.google.com/?q=..."
              className="mt-1.5 w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2.5 text-sm text-[#231F1A] placeholder:text-[#A99A82] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20"
            />
          </div>

          {/* Kısa Metin */}
          <div>
            <label
              htmlFor="message"
              className="block text-sm font-medium text-[#3F3424]"
            >
              Kısa Davet Metni
            </label>
            <textarea
              id="message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Örn: Bu mutlu günümüzde sizleri de aramızda görmekten mutluluk duyarız."
              className="mt-1.5 w-full resize-none rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2.5 text-sm text-[#231F1A] placeholder:text-[#A99A82] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20"
            />
          </div>

          {/* E-posta Adresi */}
          <div>
            <label
              htmlFor="owner-email"
              className="block text-sm font-medium text-[#3F3424]"
            >
              E-posta adresiniz <span className="text-rose-700">*</span>
            </label>
            <input
              id="owner-email"
              type="email"
              required
              autoComplete="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder="ornek@eposta.com"
              className="mt-1.5 w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2.5 text-sm text-[#231F1A] placeholder:text-[#A99A82] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20"
            />
            <p className="mt-1 text-xs text-[#6B5E4B]">
              Panel bağlantınızı bu adrese göndereceğiz.
            </p>
          </div>

          {/* KVKK Aydınlatma Metni Onayı */}
          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-left">
              <input
                type="checkbox"
                checked={kvkkAccepted}
                onChange={(e) => setKvkkAccepted(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C9A24D] accent-[#9A7422]"
              />
              <span className="text-xs leading-relaxed text-[#5F5341]">
                <Link
                  href="/kvkk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#9A7422] underline underline-offset-2 hover:text-[#7C5A10]"
                >
                  KVKK aydınlatma metnini
                </Link>{" "}
                okudum ve kişisel verilerimin yalnızca davetiye yönetimi
                amacıyla işlenmesini onaylıyorum.{" "}
                <span className="text-[#8A7B64]">(Yer tutucu metin)</span>
              </span>
            </label>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#9A7422] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#826018] disabled:opacity-60"
          >
            {submitting
              ? "Davetiye Oluşturuluyor..."
              : "Davetiyeyi Oluştur ve Linki Al"}
          </button>
        </form>
          </>
        )}
      </main>
    </div>
  );
}
