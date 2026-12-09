import Link from "next/link";
import { TEMPLATE_OPTIONS } from "@/components/templates";
import { DEFAULT_DEMO_SLUG } from "@/lib/mock-invitations";

const PACKAGES = [
  {
    name: "Giriş",
    badge: "Başlangıç",
    price: "Ücretsiz Deneme",
    description:
      "Sade ve şık bir dijital davetiye ile özel gününüzü hızlıca paylaşmak isteyenler için.",
    features: [
      "Size özel davetle.tr/[kısa-ad] bağlantısı",
      "Klasik Altın Düğün ve Modern Sade şablonları",
      "Katılıyorum / Katılmıyorum yanıt formu",
      "Google Haritalar konum yönlendirmesi",
    ],
    ctaLabel: "Giriş Paketiyle Başla",
    highlighted: false,
  },
  {
    name: "Premium",
    badge: "En Popüler",
    price: "Çok Yakında",
    description:
      "Kelebekli, simli, yıldızlı ve kaydırma etkileşimli tüm özel şablonlara erişim için.",
    features: [
      "Kelebekli, Simli, Yıldızlı ve tüm animasyonlu şablonlar",
      "Detaylı katılımcı ve kişi sayısı listesi",
      "Özel kapak fotoğrafı ve müzik desteği",
      "Sınırsız güncelleme ve öncelikli destek",
    ],
    ctaLabel: "Premium ile Oluştur",
    highlighted: true,
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCFBF7] text-[#231F1A]">
      {/* Üst Menü */}
      <header className="border-b border-[#EDE4D3] bg-[#FCFBF7]/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#9A7422] font-serif text-lg font-bold text-white">
              D
            </span>
            <span className="font-serif text-2xl font-semibold tracking-tight text-[#2D2212]">
              davetle<span className="text-[#9A7422]">.tr</span>
            </span>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-5">
            <Link
              href={`/${DEFAULT_DEMO_SLUG}`}
              className="text-sm font-medium text-[#5C4B2E] transition hover:text-[#9A7422]"
            >
              Örnek Davetiye
            </Link>
            <Link
              href="/olustur"
              className="rounded-full bg-[#9A7422] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#826018]"
            >
              Davetiye Oluştur
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Tanıtım (Hero) */}
        <section className="mx-auto max-w-4xl px-4 pb-12 pt-14 text-center sm:px-6 sm:pt-20">
          <span className="inline-block rounded-full border border-[#DFCFA9] bg-[#FAF4E6] px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#8B6619]">
            Türkiye&apos;nin Dijital Davetiye Platformu
          </span>

          <h1 className="mt-5 font-serif text-4xl font-semibold leading-tight text-[#2A1F0D] sm:text-5xl">
            En Özel Anlarınızı Dakikalar İçinde Zarif Bir Davetiyeye Dönüştürün
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#5F5341] sm:text-lg">
            Telefonda sayfayı kaydırdıkça canlanan kelebekli, simli ve yıldızlı
            animasyonlu şablonlarla davetiyenizi hazırlayın. Tek bağlantıyla
            paylaşın, katılım yanıtlarını kolayca toplayın.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/olustur"
              className="inline-flex w-full items-center justify-center rounded-full bg-[#9A7422] px-7 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-[#826018] sm:w-auto"
            >
              Davetiye Oluştur
            </Link>
            <Link
              href={`/${DEFAULT_DEMO_SLUG}`}
              className="inline-flex w-full items-center justify-center rounded-full border border-[#D8C7A4] bg-white px-7 py-3.5 text-base font-medium text-[#4D3D23] transition hover:bg-[#FAF4E6] sm:w-auto"
            >
              Kelebekli Örneği İncele
            </Link>
          </div>
        </section>

        {/* Şablon Örnekleri */}
        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-semibold text-[#2A1F0D]">
              Animasyonlu Davetiye Şablonları
            </h2>
            <p className="mt-2 text-sm text-[#6B5E4B] sm:text-base">
              Telefonda kaydırdıkça etkileşimli hale gelen tasarımlardan birini
              seçip canlı deneyin.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATE_OPTIONS.map((tpl) => (
              <Link
                key={tpl.id}
                href={`/${tpl.demoSlug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#E6DAC2] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#B48A2C] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="h-6 w-6 rounded-full border border-black/10"
                      style={{ backgroundColor: tpl.swatchColor }}
                    />
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-[#FAF4E6] px-2.5 py-0.5 text-[11px] font-medium text-[#8B6619]">
                        {tpl.effectTag}
                      </span>
                      <span className="rounded-full bg-[#F4ECDC] px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5B1A]">
                        {tpl.tier}
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-[#2A1F0D] group-hover:text-[#8B6619]">
                    {tpl.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B5E4B]">
                    {tpl.description}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center text-xs font-semibold text-[#9A7422]">
                  Canlı Örneği Aç →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Paket Kartları */}
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-semibold text-[#2A1F0D]">
              Paketler
            </h2>
            <p className="mt-2 text-sm text-[#6B5E4B] sm:text-base">
              İhtiyacınıza uygun paketi seçerek davetiyenizi hemen hazırlamaya
              başlayın.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.name}
                className={`flex flex-col justify-between rounded-2xl border p-6 sm:p-8 ${
                  pkg.highlighted
                    ? "border-[#B48A2C] bg-gradient-to-b from-[#FFFDF7] to-[#FAF2DF] shadow-md"
                    : "border-[#E6DAC2] bg-white shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-2xl font-semibold text-[#2A1F0D]">
                      {pkg.name}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        pkg.highlighted
                          ? "bg-[#9A7422] text-white"
                          : "bg-[#F4ECDC] text-[#7A5B1A]"
                      }`}
                    >
                      {pkg.badge}
                    </span>
                  </div>

                  <p className="mt-4 text-lg font-semibold text-[#8B6619]">
                    {pkg.price}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#5F5341]">
                    {pkg.description}
                  </p>

                  <ul className="mt-6 space-y-3 text-sm text-[#3F3424]">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <svg
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7422]"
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
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/olustur"
                  className={`mt-8 inline-flex w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition ${
                    pkg.highlighted
                      ? "bg-[#9A7422] text-white hover:bg-[#826018]"
                      : "border border-[#D5C39C] bg-[#FAF4E6] text-[#5C4312] hover:bg-[#F2E5C7]"
                  }`}
                >
                  {pkg.ctaLabel}
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Alt Bilgi */}
      <footer className="border-t border-[#EDE4D3] py-6 text-center text-xs text-[#7D705D]">
        <p>© 2026 Davetle (davetle.tr) — Tüm hakları saklıdır.</p>
      </footer>
    </div>
  );
}
