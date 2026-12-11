"use client";

import { useState } from "react";
import { saveDemoRsvp } from "@/lib/demo-storage";

export type RsvpTheme =
  | "gold"
  | "minimal"
  | "botanical"
  | "bordo"
  | "butterfly"
  | "shimmer"
  | "starry"
  | "envelope"
  | "kelebek-bahcesi"
  | "sabah-cigi";

interface RsvpThemeStyles {
  card: string;
  eyebrow: string;
  heading: string;
  label: string;
  input: string;
  attendingActive: string;
  decliningActive: string;
  inactiveButton: string;
  submitButton: string;
  resetButton: string;
  successIconBg: string;
  mutedText: string;
}

const THEME_STYLES: Record<RsvpTheme, RsvpThemeStyles> = {
  gold: {
    card: "border-[#D4AF37]/35 bg-[#FFFDF8]/90 text-[#3D2E14]",
    eyebrow: "text-[#9A7422]",
    heading: "text-[#3D2E14]",
    label: "text-[#5C4B2E]",
    input:
      "border-[#E5D7B8] bg-white text-[#3D2E14] placeholder:text-[#B3A182] focus:border-[#9A7422] focus:ring-[#9A7422]/20",
    attendingActive: "border-[#9A7422] bg-[#9A7422] text-white shadow-sm",
    decliningActive: "border-[#6B5A3E] bg-[#6B5A3E] text-white shadow-sm",
    inactiveButton:
      "border-[#DFCFA9] bg-white text-[#5C4B2E] hover:border-[#C29B40]",
    submitButton:
      "bg-gradient-to-r from-[#9A7422] via-[#B48A2C] to-[#9A7422] text-white",
    resetButton: "border-[#D4AF37]/50 text-[#7C5A10] hover:bg-[#B8860B]/10",
    successIconBg: "bg-[#B8860B]/10 text-[#9A6F06]",
    mutedText: "text-[#6B5A3E]",
  },
  minimal: {
    card: "border-zinc-200 bg-white text-zinc-900",
    eyebrow: "text-zinc-500",
    heading: "text-zinc-900",
    label: "text-zinc-700",
    input:
      "border-zinc-200 bg-zinc-50 text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-zinc-900/15",
    attendingActive: "border-zinc-900 bg-zinc-900 text-white shadow-sm",
    decliningActive: "border-zinc-600 bg-zinc-600 text-white shadow-sm",
    inactiveButton:
      "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400",
    submitButton: "bg-zinc-900 text-white hover:bg-zinc-800",
    resetButton: "border-zinc-300 text-zinc-700 hover:bg-zinc-100",
    successIconBg: "bg-zinc-100 text-zinc-900",
    mutedText: "text-zinc-600",
  },
  botanical: {
    card: "border-[#B9CBB6] bg-[#FAFDF9] text-[#263829]",
    eyebrow: "text-[#4D6E52]",
    heading: "text-[#263829]",
    label: "text-[#3D5741]",
    input:
      "border-[#CFE0CC] bg-white text-[#263829] placeholder:text-[#8BA38E] focus:border-[#4D6E52] focus:ring-[#4D6E52]/20",
    attendingActive: "border-[#4D6E52] bg-[#4D6E52] text-white shadow-sm",
    decliningActive: "border-[#6E786E] bg-[#6E786E] text-white shadow-sm",
    inactiveButton:
      "border-[#CFE0CC] bg-white text-[#3D5741] hover:border-[#7B9E80]",
    submitButton: "bg-[#4D6E52] text-white hover:bg-[#3F5C43]",
    resetButton: "border-[#A9C2A6] text-[#3D5741] hover:bg-[#EEF4ED]",
    successIconBg: "bg-[#4D6E52]/12 text-[#3F5C43]",
    mutedText: "text-[#4E6451]",
  },
  bordo: {
    card: "border-[#D4AF37]/40 bg-[#4A1220]/90 text-[#FBF4E9]",
    eyebrow: "text-[#E6C56E]",
    heading: "text-[#FFF8EC]",
    label: "text-[#F0DFC4]",
    input:
      "border-[#7A2A3D] bg-[#360B15] text-[#FFF8EC] placeholder:text-[#B98D95] focus:border-[#E6C56E] focus:ring-[#E6C56E]/20",
    attendingActive:
      "border-[#D4AF37] bg-[#D4AF37] text-[#2D0912] shadow-sm font-semibold",
    decliningActive: "border-[#9B5E6B] bg-[#7A2A3D] text-white shadow-sm",
    inactiveButton:
      "border-[#7A2A3D] bg-[#360B15] text-[#F0DFC4] hover:border-[#D4AF37]/60",
    submitButton:
      "bg-gradient-to-r from-[#C89B3C] via-[#E2BE68] to-[#C89B3C] text-[#2D0912]",
    resetButton:
      "border-[#D4AF37]/50 text-[#E6C56E] hover:bg-[#D4AF37]/15",
    successIconBg: "bg-[#D4AF37]/20 text-[#E6C56E]",
    mutedText: "text-[#E5D0B5]",
  },
  butterfly: {
    card: "border-[#E3C6BE] bg-[#FFFBF9]/95 text-[#462E2A]",
    eyebrow: "text-[#A86B5D]",
    heading: "text-[#3E2723]",
    label: "text-[#6D4C45]",
    input:
      "border-[#EAD5CE] bg-white text-[#3E2723] placeholder:text-[#BA9B94] focus:border-[#A86B5D] focus:ring-[#A86B5D]/20",
    attendingActive: "border-[#A86B5D] bg-[#A86B5D] text-white shadow-sm",
    decliningActive: "border-[#826964] bg-[#826964] text-white shadow-sm",
    inactiveButton:
      "border-[#EAD5CE] bg-white text-[#6D4C45] hover:border-[#C58C7E]",
    submitButton:
      "bg-gradient-to-r from-[#A86B5D] via-[#BC7F71] to-[#A86B5D] text-white",
    resetButton: "border-[#C58C7E]/60 text-[#8D5447] hover:bg-[#FAF0EC]",
    successIconBg: "bg-[#A86B5D]/12 text-[#A86B5D]",
    mutedText: "text-[#7A5B54]",
  },
  shimmer: {
    card: "border-[#DFCEAE] bg-white/90 text-[#3B3022] backdrop-blur",
    eyebrow: "text-[#9C7B41]",
    heading: "text-[#2E2417]",
    label: "text-[#5E4D36]",
    input:
      "border-[#E7DBC4] bg-[#FCFBF8] text-[#2E2417] placeholder:text-[#B09F83] focus:border-[#B5924E] focus:ring-[#B5924E]/20",
    attendingActive: "border-[#A68242] bg-[#A68242] text-white shadow-sm",
    decliningActive: "border-[#736552] bg-[#736552] text-white shadow-sm",
    inactiveButton:
      "border-[#E5D7BC] bg-white text-[#5E4D36] hover:border-[#C7A668]",
    submitButton:
      "bg-gradient-to-r from-[#9E7B3B] via-[#C39F59] to-[#9E7B3B] text-white",
    resetButton: "border-[#C39F59]/60 text-[#86662D] hover:bg-[#F9F3E6]",
    successIconBg: "bg-[#C39F59]/15 text-[#9C7B41]",
    mutedText: "text-[#6D5B42]",
  },
  starry: {
    card: "border-[#E3C97E]/30 bg-[#131C3A]/85 text-[#F4EFE4] backdrop-blur",
    eyebrow: "text-[#E7CB7F]",
    heading: "text-[#FFF9EC]",
    label: "text-[#D9DDF0]",
    input:
      "border-[#2B3763] bg-[#0C1228] text-[#FFF9EC] placeholder:text-[#7E89B0] focus:border-[#E7CB7F] focus:ring-[#E7CB7F]/20",
    attendingActive:
      "border-[#E7CB7F] bg-[#E7CB7F] text-[#0D132B] font-semibold shadow-sm",
    decliningActive: "border-[#4A588B] bg-[#2D3A68] text-white shadow-sm",
    inactiveButton:
      "border-[#2B3763] bg-[#0E152E] text-[#D9DDF0] hover:border-[#E7CB7F]/60",
    submitButton:
      "bg-gradient-to-r from-[#D5B25C] via-[#EED48B] to-[#D5B25C] text-[#0D132B]",
    resetButton:
      "border-[#E7CB7F]/50 text-[#E7CB7F] hover:bg-[#E7CB7F]/15",
    successIconBg: "bg-[#E7CB7F]/15 text-[#E7CB7F]",
    mutedText: "text-[#C5CBE3]",
  },
  envelope: {
    card: "border-[#D4AF37]/40 bg-[#0D1633] text-[#F7F1E3]",
    eyebrow: "text-[#E2C26D]",
    heading: "text-[#FFF9EC]",
    label: "text-[#D7DDF0]",
    input:
      "border-[#283663] bg-[#080F24] text-[#FFF9EC] placeholder:text-[#7B86AD] focus:border-[#D4AF37] focus:ring-[#D4AF37]/20",
    attendingActive:
      "border-[#D4AF37] bg-[#D4AF37] text-[#080F24] font-semibold shadow-sm",
    decliningActive: "border-[#4A588B] bg-[#24325D] text-white shadow-sm",
    inactiveButton:
      "border-[#283663] bg-[#0A1128] text-[#D7DDF0] hover:border-[#D4AF37]/60",
    submitButton:
      "bg-gradient-to-r from-[#C8A03F] via-[#E5C672] to-[#C8A03F] text-[#080F24]",
    resetButton:
      "border-[#D4AF37]/50 text-[#E2C26D] hover:bg-[#D4AF37]/15",
    successIconBg: "bg-[#D4AF37]/15 text-[#E2C26D]",
    mutedText: "text-[#C5CBE3]",
  },
  "kelebek-bahcesi": {
    card: "border-[#E5C26F]/30 bg-[#071923]/88 text-[#F7F2E8] backdrop-blur-md",
    eyebrow: "text-[#F2B8C6]",
    heading: "text-[#FFF8EB]",
    label: "text-[#E4E9EC]",
    input:
      "border-[#E5C26F]/25 bg-[#05121A]/90 text-[#FFF8EB] placeholder:text-[#8DA3AE] focus:border-[#E5C26F] focus:ring-[#E5C26F]/25",
    attendingActive:
      "border-[#E5C26F] bg-gradient-to-r from-[#D5AE56] to-[#EBD083] text-[#06151D] font-semibold shadow-sm",
    decliningActive:
      "border-[#F2B8C6]/70 bg-[#2C2032] text-[#FCEBF0] shadow-sm",
    inactiveButton:
      "border-[#E5C26F]/25 bg-[#061620]/85 text-[#E4E9EC] hover:border-[#F2B8C6]/60",
    submitButton:
      "bg-gradient-to-r from-[#C99F45] via-[#E7C675] to-[#C99F45] text-[#06151D] font-semibold",
    resetButton:
      "border-[#E5C26F]/45 text-[#EED082] hover:bg-[#E5C26F]/15",
    successIconBg: "bg-[#E5C26F]/18 text-[#F2D384]",
    mutedText: "text-[#CBD7DC]",
  },
  "sabah-cigi": {
    card: "border-[#C5A880]/45 bg-white/95 text-[#2C2C2C] shadow-[0_14px_40px_-24px_rgba(44,44,44,0.16)] backdrop-blur-sm",
    eyebrow: "text-[#7A8B76]",
    heading: "text-[#2C2C2C]",
    label: "text-[#4A4A4A]",
    input:
      "border-[#C5A880]/40 bg-[#FAF9F6] text-[#2C2C2C] placeholder:text-[#9A968E] focus:border-[#7A8B76] focus:ring-[#7A8B76]/20",
    attendingActive:
      "border-[#7A8B76] bg-[#7A8B76] text-white shadow-sm font-medium",
    decliningActive:
      "border-[#8F897F] bg-[#8F897F] text-white shadow-sm",
    inactiveButton:
      "border-[#C5A880]/40 bg-[#FAF9F6] text-[#2C2C2C] hover:border-[#C5A880]",
    submitButton:
      "bg-[#7A8B76] text-white hover:bg-[#687864] font-medium",
    resetButton:
      "border-[#C5A880]/60 text-[#7A6340] hover:bg-[#F3EFEA]",
    successIconBg: "bg-[#7A8B76]/12 text-[#7A8B76]",
    mutedText: "text-[#57544F]",
  },
};

interface RsvpFormProps {
  invitationSlug: string;
  theme?: RsvpTheme;
  onSubmitted?: (attending: boolean) => void;
}

export default function RsvpForm({
  invitationSlug,
  theme = "gold",
  onSubmitted,
}: RsvpFormProps) {
  const styles = THEME_STYLES[theme];

  const [attending, setAttending] = useState<boolean | null>(true);
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(1);
  const [note, setNote] = useState("");
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [website, setWebsite] = useState(""); // Gizli honeypot alanı
  const [submitting, setSubmitting] = useState(false);
  const [submittedMode, setSubmittedMode] = useState<"supabase" | "demo" | null>(
    null
  );
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (attending === null) {
      setError("Lütfen katılım durumunuzu seçin.");
      return;
    }

    if (guestName.trim().length < 2) {
      setError("Lütfen adınızı ve soyadınızı yazın.");
      return;
    }

    if (!kvkkAccepted) {
      setError("Devam etmek için KVKK aydınlatma onay kutusunu işaretleyin.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/rsvps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationSlug,
          guestName: guestName.trim(),
          attending,
          guestCount: attending ? guestCount : 0,
          note: note.trim(),
          kvkkAccepted,
          website,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        mode?: "supabase" | "demo";
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Yanıtınız gönderilemedi, lütfen tekrar deneyin.");
        setSubmitting(false);
        return;
      }

      saveDemoRsvp({
        invitationSlug,
        guestName: guestName.trim(),
        attending,
        guestCount: attending ? guestCount : 0,
        note: note.trim(),
        submittedAt: new Date().toISOString(),
      });

      setSubmittedMode(data.mode ?? "demo");
      onSubmitted?.(attending);
    } catch {
      setError("Bağlantı hatası oluştu. Lütfen tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSubmittedMode(null);
    setNote("");
    setError("");
  }

  if (submittedMode) {
    return (
      <div className={`rounded-2xl border p-6 text-center shadow-sm ${styles.card}`}>
        <div
          className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${styles.successIconBg}`}
        >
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
        <h3 className={`font-serif text-xl font-semibold ${styles.heading}`}>
          Yanıtınız Kaydedildi
        </h3>
        <p className={`mt-2 text-sm leading-relaxed ${styles.mutedText}`}>
          {attending
            ? `Teşekkürler ${guestName}. ${guestCount} kişi olarak katılımınızı bekliyoruz.`
            : `Bilgilendirmeniz için teşekkürler ${guestName}. Güzel dilekleriniz için sağ olun.`}
        </p>
        {submittedMode === "demo" && (
          <p className={`mt-2 text-xs opacity-80 ${styles.mutedText}`}>
            (Örnek mod: Yanıtınız bu tarayıcıya kaydedildi.)
          </p>
        )}
        <button
          type="button"
          onClick={handleReset}
          className={`mt-4 inline-flex items-center justify-center rounded-full border px-4 py-2 text-xs font-medium transition ${styles.resetButton}`}
        >
          Yanıtı Güncelle
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${styles.card}`}
    >
      <div className="text-center">
        <p
          className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${styles.eyebrow}`}
        >
          Katılım Bildirimi
        </p>
        <h3 className={`mt-1 font-serif text-2xl font-semibold ${styles.heading}`}>
          Lütfen Yanıtınızı İletin
        </h3>
      </div>

      {/* Katılıyorum / Katılmıyorum Butonları */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setAttending(true)}
          aria-pressed={attending === true}
          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition ${
            attending === true ? styles.attendingActive : styles.inactiveButton
          }`}
        >
          <svg
            className="h-4 w-4 shrink-0"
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
          Katılıyorum
        </button>

        <button
          type="button"
          onClick={() => setAttending(false)}
          aria-pressed={attending === false}
          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition ${
            attending === false ? styles.decliningActive : styles.inactiveButton
          }`}
        >
          <svg
            className="h-4 w-4 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
          Katılmıyorum
        </button>
      </div>

      {/* Ad Soyad */}
      <div className="mt-4">
        <label
          htmlFor="rsvp-guest-name"
          className={`block text-xs font-medium ${styles.label}`}
        >
          Adınız Soyadınız
        </label>
        <input
          id="rsvp-guest-name"
          type="text"
          maxLength={80}
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Örn: Ahmet Yılmaz"
          className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${styles.input}`}
        />
      </div>

      {/* Kişi Sayısı */}
      {attending !== false && (
        <div className="mt-4">
          <label
            htmlFor="rsvp-guest-count"
            className={`block text-xs font-medium ${styles.label}`}
          >
            Kişi Sayısı
          </label>
          <div
            className={`mt-1.5 flex items-center justify-between rounded-xl border px-3 py-2 ${styles.input}`}
          >
            <span className="text-sm">Toplam katılımcı</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGuestCount((prev) => Math.max(1, prev - 1))}
                aria-label="Kişi sayısını azalt"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-current/25 text-base font-medium transition hover:opacity-80"
              >
                -
              </button>
              <span
                id="rsvp-guest-count"
                className="min-w-[1.5rem] text-center text-sm font-semibold"
              >
                {guestCount}
              </span>
              <button
                type="button"
                onClick={() => setGuestCount((prev) => Math.min(10, prev + 1))}
                aria-label="Kişi sayısını artır"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-current/25 text-base font-medium transition hover:opacity-80"
              >
                +
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Not Alanı */}
      <div className="mt-4">
        <label
          htmlFor="rsvp-note"
          className={`block text-xs font-medium ${styles.label}`}
        >
          Notunuz (İsteğe bağlı)
        </label>
        <textarea
          id="rsvp-note"
          rows={3}
          maxLength={300}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Tebrik mesajınızı veya özel notunuzu yazabilirsiniz..."
          className={`mt-1.5 w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${styles.input}`}
        />
      </div>

      {/* Gizli bot koruması (honeypot) alanı */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
      >
        <label htmlFor="rsvp-website">Web sitesi</label>
        <input
          id="rsvp-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* KVKK Aydınlatma Metni ve Onay Kutusu */}
      <div className="mt-4">
        <label className="flex cursor-pointer items-start gap-2.5 text-left">
          <input
            type="checkbox"
            checked={kvkkAccepted}
            onChange={(e) => setKvkkAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-current/30 accent-current"
          />
          <span className={`text-[11px] leading-relaxed ${styles.mutedText}`}>
            Katılım bilgilerimin yalnızca bu davetin organizasyonu ve misafir
            takibi amacıyla işlenmesine onay veriyorum.{" "}
            <span className="opacity-75">
              (KVKK aydınlatma metni yer tutucusu — hukuki metin eklenecektir.)
            </span>
          </span>
        </label>
      </div>

      {error && (
        <p className="mt-3 text-center text-xs font-medium text-red-500">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className={`mt-5 w-full rounded-xl px-4 py-3 text-sm font-semibold shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60 ${styles.submitButton}`}
      >
        {submitting ? "Gönderiliyor..." : "Yanıtı Gönder"}
      </button>
    </form>
  );
}
