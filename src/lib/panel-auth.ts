import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/**
 * En az 32 karakterlik kriptografik olarak rastgele, URL güvenli anahtar/token üretir.
 * 32 byte -> base64url ile 43 karakter.
 */
export function generateAdminKey(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Yönetim anahtarı veya giriş token'ının SHA-256 özetini (hex) döndürür.
 * Veritabanında yalnızca bu hash saklanır.
 */
export function hashAdminKey(rawKey: string): string {
  return createHash("sha256").update(rawKey.trim()).digest("hex");
}

/**
 * Anahtar/token formatını doğrular (en az 32 karakter, URL güvenli karakterler).
 */
export function isValidAdminKeyFormat(rawKey: string): boolean {
  const trimmed = rawKey.trim();
  return /^[A-Za-z0-9_-]{32,128}$/.test(trimmed);
}

export function normalizeEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export function isValidEmail(rawEmail: string): boolean {
  const email = normalizeEmail(rawEmail);
  if (email.length < 5 || email.length > 180) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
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
const loginIpMinuteStore = new Map<string, RateLimitEntry>();
const loginIpHourStore = new Map<string, RateLimitEntry>();
const loginEmailMinuteStore = new Map<string, RateLimitEntry>();
const loginEmailHourStore = new Map<string, RateLimitEntry>();

function checkSlidingWindow(
  store: Map<string, RateLimitEntry>,
  identifier: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (store.size > 500) {
    for (const [key, entry] of store.entries()) {
      const fresh = entry.timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        store.delete(key);
      } else {
        entry.timestamps = fresh;
      }
    }
  }

  const existing = store.get(identifier);
  const recent = existing
    ? existing.timestamps.filter((ts) => ts > windowStart)
    : [];

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    store.set(identifier, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  store.set(identifier, { timestamps: recent });
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * RSVP gönderimi için basit bellek içi hız sınırı.
 */
export function checkRsvpRateLimit(
  identifier: string,
  maxRequests = 5,
  windowMs = 60_000
): { allowed: boolean; retryAfterSeconds: number } {
  return checkSlidingWindow(
    rsvpRateLimitStore,
    identifier,
    maxRequests,
    windowMs
  );
}

/**
 * /panel-giris için IP ve e-posta bazlı dakika/saat hız sınırı.
 */
export function checkPanelLoginRateLimit(
  ip: string,
  email: string
): { allowed: boolean; reason: "ip" | "email" | null } {
  const ipMin = checkSlidingWindow(loginIpMinuteStore, ip, 3, 60_000);
  if (!ipMin.allowed) return { allowed: false, reason: "ip" };

  const ipHour = checkSlidingWindow(loginIpHourStore, ip, 15, 3_600_000);
  if (!ipHour.allowed) return { allowed: false, reason: "ip" };

  const emailHash = hashAdminKey(normalizeEmail(email));
  const emailMin = checkSlidingWindow(
    loginEmailMinuteStore,
    emailHash,
    2,
    60_000
  );
  if (!emailMin.allowed) return { allowed: false, reason: "email" };

  const emailHour = checkSlidingWindow(
    loginEmailHourStore,
    emailHash,
    5,
    3_600_000
  );
  if (!emailHour.allowed) return { allowed: false, reason: "email" };

  return { allowed: true, reason: null };
}

function getSelectionSigningSecret(): string | null {
  const secret =
    process.env.PANEL_TOKEN_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "";
  return secret.length >= 16 ? secret : null;
}

/**
 * Birden fazla davetiyesi olan kullanıcının seçim adımında kullanılacak
 * kısa ömürlü (15 dk) HMAC imzalı sunucu bileti üretir.
 */
export function createPanelSelectionToken(email: string): string | null {
  const secret = getSelectionSigningSecret();
  if (!secret) return null;

  const payload = JSON.stringify({
    e: normalizeEmail(email),
    exp: Date.now() + 15 * 60_000,
  });
  const encodedPayload = Buffer.from(payload, "utf8").toString("base64url");
  const sig = createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${sig}`;
}

export function verifyPanelSelectionToken(token: string): string | null {
  const secret = getSelectionSigningSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as { e?: string; exp?: number };
    if (
      typeof parsed.e !== "string" ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return normalizeEmail(parsed.e);
  } catch {
    return null;
  }
}
