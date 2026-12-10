import { NextResponse } from "next/server";
import { createRsvpRecord } from "@/lib/invitations-service";
import { checkRsvpRateLimit, sanitizeTextInput } from "@/lib/panel-auth";

interface CreateRsvpBody {
  invitationSlug?: string;
  guestName?: string;
  attending?: boolean;
  guestCount?: number;
  note?: string;
  kvkkAccepted?: boolean;
  website?: string; // Honeypot alanı (bot koruması)
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRsvpRateLimit(`rsvp:${clientIp}`, 5, 60_000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Çok fazla deneme yaptınız. Lütfen ${rateCheck.retryAfterSeconds} saniye bekleyip tekrar deneyin.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateCheck.retryAfterSeconds),
          },
        }
      );
    }

    const body = (await request.json()) as CreateRsvpBody;

    // Bot koruması: gizli honeypot alanı doluysa isteği reddet
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json(
        { ok: false, error: "İstek doğrulanamadı." },
        { status: 400 }
      );
    }

    const invitationSlug = (body.invitationSlug ?? "").trim().toLowerCase();
    const guestName = sanitizeTextInput(body.guestName ?? "", 80);
    const attending = Boolean(body.attending);
    const rawCount = Number(body.guestCount ?? 1);
    const guestCount = attending
      ? Math.min(10, Math.max(1, Number.isFinite(rawCount) ? Math.floor(rawCount) : 1))
      : 0;
    const note = sanitizeTextInput(body.note ?? "", 300);
    const kvkkAccepted = body.kvkkAccepted === true;

    if (!/^[a-z0-9-]{2,100}$/.test(invitationSlug)) {
      return NextResponse.json(
        { ok: false, error: "Geçersiz davetiye bağlantısı." },
        { status: 400 }
      );
    }

    if (guestName.length < 2) {
      return NextResponse.json(
        {
          ok: false,
          error: "Lütfen adınızı ve soyadınızı en az 2 karakter olacak şekilde yazın.",
        },
        { status: 400 }
      );
    }

    if (!kvkkAccepted) {
      return NextResponse.json(
        {
          ok: false,
          error: "Devam etmek için KVKK aydınlatma onay kutusunu işaretlemelisiniz.",
        },
        { status: 400 }
      );
    }

    const result = await createRsvpRecord({
      invitationSlug,
      guestName,
      attending,
      guestCount,
      note,
      kvkkAccepted,
      submittedAt: new Date().toISOString(),
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Yanıt gönderilirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
