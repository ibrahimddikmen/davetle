"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import type { PanelLoginInvitationSummary } from "@/lib/invitations-service";
import { EVENT_TYPE_LABELS } from "@/types/invitation";

interface PanelLoginClientProps {
  mode: "request" | "multiple";
  initialError?: string;
  invitations?: PanelLoginInvitationSummary[];
  selectionToken?: string;
}

function formatEventDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  );
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function PanelLoginClient({
  mode,
  initialError = "",
  invitations = [],
  selectionToken = "",
}: PanelLoginClientProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [error, setError] = useState(initialError);
  const [selectingSlug, setSelectingSlug] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmittedMessage("");

    const trimmed = email.trim();
    if (!trimmed) {
      setError("Lütfen e-posta adresinizi girin.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/panel-giris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, website }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Bir sorun oluştu, lütfen tekrar deneyin.");
        setSubmitting(false);
        return;
      }

      setSubmittedMessage(
        data.message ??
          "Bu adrese kayıtlı davetiyeniz varsa giriş bağlantısı e-postanıza gönderildi."
      );
      setSubmitting(false);
    } catch {
      setError("Bağlantı hatası oluştu. Lütfen tekrar deneyin.");
      setSubmitting(false);
    }
  }

  async function handleSelectInvitation(slug: string) {
    if (!selectionToken || selectingSlug) return;
    setError("");
    setSelectingSlug(slug);

    try {
      const response = await fetch("/api/panel-giris/sec", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectionToken, slug }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        redirectTo?: string;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.redirectTo) {
        setError(
          data.error ??
            "Giriş süreniz dolmuş görünüyor. Lütfen yeniden giriş bağlantısı isteyin."
        );
        setSelectingSlug(null);
        return;
      }

      router.push(data.redirectTo);
    } catch {
      setError("Bir sorun oluştu, lütfen tekrar deneyin.");
      setSelectingSlug(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#FCFBF7] text-[#231F1A]">
      <header className="border-b border-[#EDE4D3] bg-[#FCFBF7]/90">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-2.5 sm:px-6">
          <BrandLogo />
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#5C4B2E] transition hover:text-[#9A7422]"
          >
            Ana Sayfa
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-10 sm:py-16">
        {mode === "multiple" ? (
          <section className="rounded-2xl border border-[#E6DAC2] bg-white p-6 shadow-sm sm:p-7">
            <h1 className="font-serif text-2xl font-semibold text-[#2A1F0D]">
              Davetiyenizi Seçin
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5F5341]">
              E-posta adresinize kayıtlı birden fazla davetiye bulunuyor.
              Yönetmek istediğiniz davetiyeye dokunun.
            </p>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
              >
                {error}
              </p>
            )}

            <ul className="mt-5 space-y-3">
              {invitations.map((item) => {
                const isLoading = selectingSlug === item.slug;
                const label = EVENT_TYPE_LABELS[item.eventType] ?? "Davet";
                return (
                  <li key={item.slug}>
                    <button
                      type="button"
                      disabled={Boolean(selectingSlug)}
                      onClick={() => void handleSelectInvitation(item.slug)}
                      className="flex min-h-[64px] w-full items-center justify-between gap-3 rounded-xl border border-[#DFCFA9] bg-[#FCFBF7] p-4 text-left transition hover:border-[#9A7422] hover:bg-[#FAF4E6] disabled:opacity-60"
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D23]">
                          {label}
                        </p>
                        <p className="mt-0.5 font-serif text-lg font-semibold text-[#2A1F0D]">
                          {item.names}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6B5E4B]">
                          {formatEventDate(item.date)} • {item.venueName}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-[#9A7422]">
                        {isLoading ? "Açılıyor..." : "Aç →"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          <section className="rounded-2xl border border-[#E6DAC2] bg-white p-6 shadow-sm sm:p-7">
            <h1 className="font-serif text-2xl font-semibold text-[#2A1F0D]">
              Yönetim Paneline Giriş
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5F5341]">
              Davetiyenizi oluştururken kullandığınız e-posta adresini yazın.
              Size tek kullanımlık giriş bağlantısı gönderelim.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-[#3F3424]"
                >
                  E-posta adresiniz
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@eposta.com"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#DFD2BA] bg-[#FCFBF7] px-3.5 py-2.5 text-base text-[#231F1A] placeholder:text-[#A99A82] focus:border-[#9A7422] focus:outline-none focus:ring-2 focus:ring-[#9A7422]/20"
                />
              </div>

              {/* Gizli bot koruması (honeypot) alanı */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
              >
                <label htmlFor="login-website">Web sitesi</label>
                <input
                  id="login-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
                >
                  {error}
                </p>
              )}

              {submittedMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm leading-relaxed font-medium text-emerald-900"
                >
                  {submittedMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#9A7422] px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#826018] disabled:opacity-60"
              >
                {submitting ? "Gönderiliyor..." : "Giriş bağlantısı gönder"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
