import dynamic from "next/dynamic";
import type { InvitationData, TemplateId } from "@/types/invitation";

const BotanicalEngagementTemplate = dynamic(
  () => import("./BotanicalEngagementTemplate")
);
const ButterflyGardenTemplate = dynamic(
  () => import("./ButterflyGardenTemplate")
);
const ChampagneShimmerTemplate = dynamic(
  () => import("./ChampagneShimmerTemplate")
);
const ClassicGoldWeddingTemplate = dynamic(
  () => import("./ClassicGoldWeddingTemplate")
);
const EnvelopeOpeningTemplate = dynamic(
  () => import("./EnvelopeOpeningTemplate")
);
const HennaRoyalBordoTemplate = dynamic(
  () => import("./HennaRoyalBordoTemplate")
);
const KelebekBahcesiTemplate = dynamic(
  () => import("./KelebekBahcesiTemplate")
);
const ModernMinimalTemplate = dynamic(
  () => import("./ModernMinimalTemplate")
);
const SabahCigiTemplate = dynamic(() => import("./SabahCigiTemplate"));
const StarryNightTemplate = dynamic(() => import("./StarryNightTemplate"));

export interface TemplateMetadata {
  id: TemplateId;
  name: string;
  description: string;
  tier: "Giriş" | "Premium";
  effectTag: string;
  swatchColor: string;
  demoSlug: string;
}

export const TEMPLATE_OPTIONS: TemplateMetadata[] = [
  {
    id: "sabah-cigi",
    name: "Sabah Çiği",
    description:
      "Porselen beyazı zemin, gün ışığı hüzmeleri, adaçayı dalları ve balmumu mühürlü bahar sabahı teması (düğün, nişan, söz ve yıl dönümü için).",
    tier: "Premium",
    effectTag: "Bahar Sabahı & Mühür",
    swatchColor: "#7A8B76",
    demoSlug: "defne-ve-mert",
  },
  {
    id: "kelebek-bahcesi",
    name: "Kelebek Bahçesi",
    description:
      "Büyülü gece bahçesinde süzülen kelebekler, altın parıltılar ve mühürlü açılış kartı (düğün, nişan ve kına için).",
    tier: "Premium",
    effectTag: "Gece Bahçesi & Kelebekler",
    swatchColor: "#0B2C32",
    demoSlug: "ipek-ve-kaan",
  },
  {
    id: "envelope-opening",
    name: "Zarf Açılışı",
    description:
      "Koyu lacivert ve altın mühürlü zarf kaydırdıkça açılır, içinden davetiye çıkar.",
    tier: "Premium",
    effectTag: "Zarf & Geri Sayım",
    swatchColor: "#0F1C3F",
    demoSlug: "hakan-ve-leyla",
  },
  {
    id: "butterfly-garden",
    name: "Zarif Kelebekli İnci",
    description:
      "Sayfayı kaydırdıkça süzülen zarif kelebekler ve inci pembesi tonlar.",
    tier: "Premium",
    effectTag: "Kelebekli",
    swatchColor: "#C58C7E",
    demoSlug: "ayla-ve-deniz",
  },
  {
    id: "champagne-shimmer",
    name: "Simli Şampanya Işıltısı",
    description:
      "Işık geçişli kart yüzeyi ve kaydırmaya duyarlı altın sim parıltıları.",
    tier: "Premium",
    effectTag: "Simli",
    swatchColor: "#C39F59",
    demoSlug: "melis-ve-burak",
  },
  {
    id: "starry-night",
    name: "Yıldızlı Gece",
    description:
      "Gece mavisi gökyüzünde parlayan yıldızlar ve kaydırmayla dönen hilal.",
    tier: "Premium",
    effectTag: "Yıldızlı",
    swatchColor: "#162146",
    demoSlug: "naz-ve-kaan",
  },
  {
    id: "classic-gold-wedding",
    name: "Klasik Altın Düğün",
    description:
      "Fildişi zemin üzerinde zarif altın detaylar ve hafif sim ışıltısı.",
    tier: "Giriş",
    effectTag: "Altın Işıltılı",
    swatchColor: "#C9A24D",
    demoSlug: "elif-ve-kerem",
  },
  {
    id: "botanical-engagement",
    name: "Botanik Nişan & Kır Düğünü",
    description:
      "Adaçayı yeşili tonlar ve kaydırmayla süzülen zarif yapraklar.",
    tier: "Premium",
    effectTag: "Yapraklı",
    swatchColor: "#4D6E52",
    demoSlug: "zeynep-ve-emre",
  },
  {
    id: "henna-royal-bordo",
    name: "Kına & Geleneksel Bordo",
    description:
      "Asil bordo ve altın uyumuyla ışıldayan geleneksel tasarım.",
    tier: "Premium",
    effectTag: "Altın Simli",
    swatchColor: "#5E1426",
    demoSlug: "merve-kinasi",
  },
  {
    id: "modern-minimal",
    name: "Modern Sade",
    description:
      "Net çizgiler, sade tipografi ve akıcı kaydırma geçişleri.",
    tier: "Giriş",
    effectTag: "Minimal",
    swatchColor: "#27272A",
    demoSlug: "selin-ve-can",
  },
];

/**
 * Yeni bir şablon bileşeni eklendiğinde yukarıdaki TEMPLATE_OPTIONS listesine
 * ve aşağıdaki switch bloğuna eklemeniz yeterlidir.
 */
export function InvitationRenderer({
  invitation,
}: {
  invitation: InvitationData;
}) {
  switch (invitation.templateId) {
    case "sabah-cigi":
      return <SabahCigiTemplate invitation={invitation} />;
    case "kelebek-bahcesi":
      return <KelebekBahcesiTemplate invitation={invitation} />;
    case "envelope-opening":
      return <EnvelopeOpeningTemplate invitation={invitation} />;
    case "butterfly-garden":
      return <ButterflyGardenTemplate invitation={invitation} />;
    case "champagne-shimmer":
      return <ChampagneShimmerTemplate invitation={invitation} />;
    case "starry-night":
      return <StarryNightTemplate invitation={invitation} />;
    case "modern-minimal":
      return <ModernMinimalTemplate invitation={invitation} />;
    case "botanical-engagement":
      return <BotanicalEngagementTemplate invitation={invitation} />;
    case "henna-royal-bordo":
      return <HennaRoyalBordoTemplate invitation={invitation} />;
    case "classic-gold-wedding":
    default:
      return <ClassicGoldWeddingTemplate invitation={invitation} />;
  }
}
