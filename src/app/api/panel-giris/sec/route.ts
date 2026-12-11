import { NextResponse } from "next/server";
import { selectInvitationForPanel } from "@/lib/invitations-service";

interface SelectInvitationBody {
  selectionToken?: string;
  slug?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SelectInvitationBody;
    const selectionToken = body.selectionToken?.trim() ?? "";
    const slug = body.slug?.trim() ?? "";

    if (!selectionToken || !slug) {
      return NextResponse.json(
        { ok: false, error: "Geçersiz seçim." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const adminKey = await selectInvitationForPanel(selectionToken, slug);
    if (!adminKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Giriş süreniz dolmuş görünüyor. Lütfen yeniden giriş bağlantısı isteyin.",
        },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true, redirectTo: `/panel/${adminKey}` },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Bir sorun oluştu, lütfen tekrar deneyin." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
