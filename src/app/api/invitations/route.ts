import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { sendInvitationCreatedEmail } from "@/lib/email";
import { createInvitationRecord } from "@/lib/invitations-service";
import { createTurkishSlug } from "@/lib/mock-invitations";
import { isValidEmail, normalizeEmail } from "@/lib/panel-auth";
import type { EventType, TemplateId } from "@/types/invitation";

interface CreateInvitationBody {
  slug?: string;
  eventType?: EventType;
  templateId?: TemplateId;
  names?: string;
  date?: string;
  time?: string;
  venueName?: string;
  mapsUrl?: string;
  message?: string;
  ownerEmail?: string;
  kvkkAccepted?: boolean;
}

function resolveRequestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.trim();
  const host = forwardedHost || request.headers.get("host")?.trim();
  const proto = request.headers.get("x-forwarded-proto")?.trim() || "https";
  if (host) {
    const scheme = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : proto;
    return `${scheme}://${host}`;
  }
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateInvitationBody;

    const names = body.names?.trim() ?? "";
    const date = body.date?.trim() ?? "";
    const time = body.time?.trim() ?? "";
    const venueName = body.venueName?.trim() ?? "";
    const message = body.message?.trim() ?? "";
    const mapsUrl = body.mapsUrl?.trim() ?? "";
    const ownerEmail = normalizeEmail(body.ownerEmail ?? "");
    const kvkkAccepted = Boolean(body.kvkkAccepted);
    const eventType = body.eventType ?? "dugun";
    const templateId = body.templateId ?? "classic-gold-wedding";
    const slug = createTurkishSlug(body.slug?.trim() || names);

    if (!names || !date || !time || !venueName || !message || !slug) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Lütfen isimler, kısa ad, tarih, saat, mekan adı ve kısa metin alanlarını eksiksiz doldurun.",
        },
        { status: 400 }
      );
    }

    if (!isValidEmail(ownerEmail)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Lütfen geçerli bir e-posta adresi girin.",
        },
        { status: 400 }
      );
    }

    if (!kvkkAccepted) {
      return NextResponse.json(
        {
          ok: false,
          error: "Devam etmek için KVKK aydınlatma metnini onaylamanız gerekir.",
        },
        { status: 400 }
      );
    }

    const result = await createInvitationRecord({
      slug,
      eventType,
      templateId,
      names,
      date,
      time,
      venueName,
      mapsUrl,
      message,
      ownerEmail,
      kvkkAccepted,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: 409 }
      );
    }

    if (result.invitation) {
      revalidateTag(`invitation-${result.invitation.slug}`, "max");
    }

    let emailSent = false;
    if (result.adminKey && result.invitation) {
      const origin = resolveRequestOrigin(request);
      emailSent = await sendInvitationCreatedEmail({
        to: ownerEmail,
        names: result.invitation.names,
        inviteUrl: `${origin}/${result.invitation.slug}`,
        panelUrl: `${origin}/panel/${result.adminKey}`,
      });
    }

    return NextResponse.json({ ...result, emailSent }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "İstek işlenirken beklenmeyen bir hata oluştu." },
      { status: 500 }
    );
  }
}
