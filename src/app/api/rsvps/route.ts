import { NextResponse } from "next/server";
import { createRsvpRecord } from "@/lib/invitations-service";

interface CreateRsvpBody {
  invitationSlug?: string;
  guestName?: string;
  attending?: boolean;
  guestCount?: number;
  note?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateRsvpBody;
    const invitationSlug = body.invitationSlug?.trim() ?? "";
    const guestName = body.guestName?.trim() ?? "";
    const attending = Boolean(body.attending);
    const rawCount = Number(body.guestCount ?? 1);
    const guestCount = attending
      ? Math.min(10, Math.max(1, Number.isFinite(rawCount) ? rawCount : 1))
      : 0;
    const note = body.note?.trim() ?? "";

    if (!invitationSlug || !guestName) {
      return NextResponse.json(
        {
          ok: false,
          error: "Lütfen adınızı ve soyadınızı eksiksiz yazın.",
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
