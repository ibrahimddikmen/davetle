import { NextResponse } from "next/server";
import { requestPanelLoginLink } from "@/lib/invitations-service";
import {
  checkPanelLoginRateLimit,
  isValidEmail,
  normalizeEmail,
} from "@/lib/panel-auth";

interface PanelLoginRequestBody {
  email?: string;
  website?: string;
}

const GENERIC_SUCCESS_MESSAGE =
  "Bu adrese kayıtlı davetiyeniz varsa giriş bağlantısı e-postanıza gönderildi.";

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function resolveRequestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.trim();
  const host = forwardedHost || request.headers.get("host")?.trim();
  const proto = request.headers.get("x-forwarded-proto")?.trim() || "https";
  if (host) {
    const scheme =
      host.startsWith("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : proto;
    return `${scheme}://${host}`;
  }
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PanelLoginRequestBody;

    // Gizli honeypot alanı doluysa bot isteğidir; sessizce aynı yanıtı dön
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json(
        { ok: true, message: GENERIC_SUCCESS_MESSAGE },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const email = normalizeEmail(body.email ?? "");
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: "Lütfen geçerli bir e-posta adresi girin." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const ip = getClientIp(request);
    const rate = checkPanelLoginRateLimit(ip, email);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Çok fazla deneme yaptınız. Lütfen biraz bekleyip tekrar deneyin.",
        },
        { status: 429, headers: { "Cache-Control": "no-store" } }
      );
    }

    const origin = resolveRequestOrigin(request);
    await requestPanelLoginLink(email, origin);

    return NextResponse.json(
      { ok: true, message: GENERIC_SUCCESS_MESSAGE },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Bir sorun oluştu, lütfen tekrar deneyin." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
