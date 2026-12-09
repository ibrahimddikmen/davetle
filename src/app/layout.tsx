import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Davetle — Dijital Davetiye Platformu | davetle.tr",
  description:
    "Özel günleriniz için dakikalar içinde şık, mobil uyumlu dijital davetiyeler hazırlayın ve katılım yanıtlarını kolayca toplayın.",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="min-h-full bg-[#FCFBF7] font-sans text-[#231F1A]">
        {children}
      </body>
    </html>
  );
}
