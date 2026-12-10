import { NextResponse } from "next/server";
import { getPanelDataByAdminKey } from "@/lib/invitations-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ anahtar: string }> }
) {
  try {
    const { anahtar } = await context.params;
    const result = await getPanelDataByAdminKey(anahtar);

    if (result.status === "not_found") {
      return NextResponse.json(
        { ok: false, error: "Geçersiz veya bulunamayan yönetim anahtarı." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (result.status === "misconfigured") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Sunucu yapılandırması eksik: SUPABASE_SERVICE_ROLE_KEY tanımlanmamış.",
        },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (result.status === "demo") {
      return NextResponse.json(
        { ok: true, mode: "demo" },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true, mode: "supabase", data: result.data },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Panel verileri alınırken bir hata oluştu." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
