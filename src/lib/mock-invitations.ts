import { InvitationData } from "@/types/invitation";

export const MOCK_INVITATIONS: InvitationData[] = [
  {
    slug: "defne-ve-mert",
    eventType: "dugun",
    templateId: "sabah-cigi",
    names: "Defne & Mert",
    date: "2027-05-22",
    time: "14:00",
    venueName: "Khedive's Palace (Hidiv Kasrı) Bahçesi, Beykoz / İstanbul",
    mapsUrl: "https://maps.google.com/?q=Hidiv+Kasri+Beykoz+Istanbul",
    message:
      "Baharın en duru sabahında, gün ışığı ve zeytin dalları eşliğinde yeni hayatımıza adım atarken siz değerli sevdiklerimizi aramızda görmekten mutluluk duyarız.",
    createdAt: "2026-12-11T11:00:00Z",
  },
  {
    slug: "ipek-ve-kaan",
    eventType: "dugun",
    templateId: "kelebek-bahcesi",
    names: "İpek & Kaan",
    date: "2027-06-19",
    time: "19:30",
    venueName: "Sait Halim Paşa Yalısı Bahçesi, Sarıyer / İstanbul",
    mapsUrl: "https://maps.google.com/?q=Sait+Halim+Pasa+Yalisi+Sariyer+Istanbul",
    message:
      "Gece bahçesinin büyüsünde, kelebeklerin kanat çırpışları eşliğinde bir ömre evet derken siz değerli sevdiklerimizi aramızda görmekten büyük mutluluk duyarız.",
    createdAt: "2026-12-11T10:00:00Z",
  },
  {
    slug: "hakan-ve-leyla",
    eventType: "dugun",
    templateId: "envelope-opening",
    names: "Hakan & Leyla",
    date: "2027-07-24",
    time: "19:30",
    venueName: "Çırağan Sarayı Bahçesi, Beşiktaş / İstanbul",
    mapsUrl: "https://maps.google.com/?q=Ciragan+Palace+Besiktas+Istanbul",
    message:
      "Bir ömür boyu sürecek ortak yolculuğumuzun başlangıcında, siz değerli sevdiklerimizi aramızda görmekten büyük onur duyarız.",
    createdAt: "2026-12-09T10:00:00Z",
  },
  {
    slug: "ayla-ve-deniz",
    eventType: "dugun",
    templateId: "butterfly-garden",
    names: "Ayla & Deniz",
    date: "2026-06-20",
    time: "19:30",
    venueName: "Fenerbahçe Körfez Bahçesi, Kadıköy / İstanbul",
    mapsUrl: "https://maps.google.com/?q=Fenerbahce+Kadikoy+Istanbul",
    message:
      "Bahar rüzgarıyla başlayan hikayemizi ömür boyu sürecek bir mutluluğa dönüştürürken sizleri de aramızda görmekten mutluluk duyarız.",
    createdAt: "2026-12-05T10:00:00Z",
  },
  {
    slug: "melis-ve-burak",
    eventType: "dugun",
    templateId: "champagne-shimmer",
    names: "Melis & Burak",
    date: "2026-07-18",
    time: "20:00",
    venueName: "Bosphorus Terrace Salon, Beşiktaş / İstanbul",
    mapsUrl: "https://maps.google.com/?q=Besiktas+Istanbul",
    message:
      "Işıltılı bir yaz akşamında, en güzel anımızı siz sevgili ailemiz ve dostlarımızla paylaşmak için sabırsızlanıyoruz.",
    createdAt: "2026-12-05T11:00:00Z",
  },
  {
    slug: "naz-ve-kaan",
    eventType: "nisan",
    templateId: "starry-night",
    names: "Naz & Kaan",
    date: "2026-08-14",
    time: "20:30",
    venueName: "Gökyüzü Teras, Urla / İzmir",
    mapsUrl: "https://maps.google.com/?q=Urla+Izmir",
    message:
      "Yıldızların altında bir ömre ilk sözümüzü verirken bu büyülü akşamı bizimle paylaşır mısınız?",
    createdAt: "2026-12-05T12:00:00Z",
  },
  {
    slug: "elif-ve-kerem",
    eventType: "dugun",
    templateId: "classic-gold-wedding",
    names: "Elif & Kerem",
    date: "2026-08-22",
    time: "19:30",
    venueName: "Boğaz Bahçe Davet Evi, Sarıyer / İstanbul",
    mapsUrl: "https://maps.google.com/?q=Sariyer+Istanbul",
    message:
      "Hayatımızın en özel akşamında, mutluluğumuzu siz değerli sevdiklerimizle paylaşmaktan büyük onur duyarız.",
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    slug: "zeynep-ve-emre",
    eventType: "nisan",
    templateId: "botanical-engagement",
    names: "Zeynep & Emre",
    date: "2026-09-12",
    time: "18:00",
    venueName: "Tarihi Köşk Bahçesi, Çankaya / Ankara",
    mapsUrl: "https://maps.google.com/?q=Cankaya+Ankara",
    message:
      "Birlikteliğimizin bu güzel başlangıcında yanımızda olmanız bize güç ve mutluluk verecektir.",
    createdAt: "2026-12-02T14:30:00Z",
  },
  {
    slug: "selin-ve-can",
    eventType: "dugun",
    templateId: "modern-minimal",
    names: "Selin & Can",
    date: "2026-10-03",
    time: "19:00",
    venueName: "Alaçatı Taş Avlu, Çeşme / İzmir",
    mapsUrl: "https://maps.google.com/?q=Alacati+Izmir",
    message:
      "Sade ama unutulmaz bu akşamda sevincimizi paylaşmak için sizleri de aramızda görmeyi dileriz.",
    createdAt: "2026-12-03T11:00:00Z",
  },
  {
    slug: "merve-kinasi",
    eventType: "kina",
    templateId: "henna-royal-bordo",
    names: "Merve'nin Kına Gecesi",
    date: "2026-08-20",
    time: "20:00",
    venueName: "Altın Konak Davet Salonu, Osmangazi / Bursa",
    mapsUrl: "https://maps.google.com/?q=Osmangazi+Bursa",
    message:
      "Geleneklerle dolu, neşeli ve unutulmaz kına gecemizde tüm sevdiklerimizi yanımızda görmek isteriz.",
    createdAt: "2026-12-04T15:00:00Z",
  },
];

export const DEFAULT_DEMO_SLUG = "ayla-ve-deniz";

export function getMockInvitationBySlug(
  slug: string
): InvitationData | undefined {
  return MOCK_INVITATIONS.find(
    (item) => item.slug.toLowerCase() === slug.toLowerCase()
  );
}

/**
 * Türkçe karakterleri URL dostu kısa ada (slug) dönüştürür.
 * Örn: "Ayşe & Mehmet" -> "ayse-ve-mehmet"
 */
export function createTurkishSlug(input: string): string {
  const charMap: Record<string, string> = {
    ç: "c",
    Ç: "c",
    ğ: "g",
    Ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    Ö: "o",
    ş: "s",
    Ş: "s",
    ü: "u",
    Ü: "u",
    "&": "ve",
  };

  const replaced = input
    .split("")
    .map((ch) => charMap[ch] ?? ch)
    .join("");

  return replaced
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * YYYY-MM-DD tarihini Türkçe okunur biçime çevirir.
 * Örn: "2026-08-22" -> "22 Ağustos 2026 Cumartesi"
 */
export function formatTurkishDate(dateString: string): string {
  if (!dateString) return "";
  const parsed = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return dateString;
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  }).format(parsed);
}
