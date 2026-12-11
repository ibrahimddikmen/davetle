import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni | davetle.tr",
  description: "Kişisel verilerin korunması hakkında bilgilendirme metni.",
};

export default function KvkkPage() {
  return (
    <div className="min-h-screen bg-[#FCFBF7] text-[#231F1A]">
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
        <article className="rounded-2xl border border-[#E6DAC2] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="font-serif text-2xl font-semibold text-[#2A1F0D] sm:text-3xl">
            KVKK Aydınlatma Metni
          </h1>
          <p className="mt-2 text-xs font-medium text-[#8C6D23]">
            Yer Tutucu Metin — Hukuki inceleme sonrası güncellenecektir.
          </p>

          <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#4D3D23]">
            <p>
              Bu metin, davetle.tr üzerinden davetiye oluştururken ve yönetim
              paneline giriş yaparken paylaştığınız e-posta adresinizin ve
              etkinlik bilgilerinizin hangi amaçlarla işlendiğini açıklamak
              amacıyla hazırlanmış yer tutucu metindir.
            </p>
            <p>
              Paylaştığınız e-posta adresi yalnızca davetiyenizin yönetim
              paneli bağlantısını size iletmek, giriş bağlantısı taleplerinizi
              karşılamak ve davetiyelerinizi yönetebilmenizi sağlamak amacıyla
              kullanılır. Üçüncü taraflarla reklam veya pazarlama amacıyla
              paylaşılmaz.
            </p>
            <p>
              Kişisel verilerinize ilişkin talepleriniz için iletişim
              kanallarımız üzerinden bize ulaşabilirsiniz.
            </p>
          </div>
        </article>
      </main>
    </div>
  );
}
