import { NextResponse } from "next/server";
import { createInvitationRecord } from "@/lib/invitations-service";
import { createTurkishSlug } from "@/lib/mock-invitations";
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
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: 409 }
      );
    }

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "İstek işlenirken beklenmeyen bir hata oluştu." },
      { status: 500 }
    );
  }
}
