import { createHash, randomBytes } from "node:crypto";

/**
 * En az 32 karakterlik kriptografik olarak rastgele, URL güvenli yönetim anahtarı üretir.
 * 32 byte -> base64url ile 43 karakter.
 */
export function generateAdminKey(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Yönetim anahtarının SHA-256 özetini (hex) döndürür.
 * Veritabanında yalnızca bu hash saklanır.
 */
export function hashAdminKey(rawKey: string): string {
  return createHash("sha256").update(rawKey.trim()).digest("hex");
}

/**
 * Anahtar formatını doğrular (en az 32 karakter, URL güvenli karakterler).
 */
export function isValidAdminKeyFormat(rawKey: string): boolean {
  const trimmed = rawKey.trim();
  return /^[A-Za-z0-9_-]{32,128}$/.test(trimmed);
}

/**
 * Metin alanlarından kontrol karakterlerini ve HTML etiket karakterlerini temizler,
 * uzunluğu sınırlar.
 */
export function sanitizeTextInput(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

interface RateLimitEntry {
  timestamps: number[];
}

const rsvpRateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Basit bellek içi hız sınırı (sliding window).
 * Aynı IP'den belirli pencerede aşırı istek gelmesini engeller.
 */
export function checkRsvpRateLimit(
  identifier: string,
  maxRequests = 5,
  windowMs = 60_000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - windowMs;

  // Bellek büyümesini sınırlamak için eski kayıtları arada temizle
  if (rsvpRateLimitStore.size > 500) {
    for (const [key, entry] of rsvpRateLimitStore.entries()) {
      const fresh = entry.timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        rsvpRateLimitStore.delete(key);
      } else {
        entry.timestamps = fresh;
      }
    }
  }

  const existing = rsvpRateLimitStore.get(identifier);
  const recent = existing
    ? existing.timestamps.filter((ts) => ts > windowStart)
    : [];

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    rsvpRateLimitStore.set(identifier, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  rsvpRateLimitStore.set(identifier, { timestamps: recent });
  return { allowed: true, retryAfterSeconds: 0 };
}
