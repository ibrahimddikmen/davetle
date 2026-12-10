import { getMockInvitationBySlug } from "@/lib/mock-invitations";
import {
  generateAdminKey,
  hashAdminKey,
  isValidAdminKeyFormat,
} from "@/lib/panel-auth";
import {
  getSupabaseAdminClient,
  getSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type {
  EventType,
  InvitationData,
  PanelData,
  PanelRsvpItem,
  RsvpSubmission,
  TemplateId,
} from "@/types/invitation";

interface InvitationRow {
  slug: string;
  event_type: string;
  template_id: string;
  names: string;
  event_date: string;
  event_time: string;
  venue_name: string;
  maps_url: string;
  message: string;
  created_at: string;
}

interface RsvpRow {
  id: string;
  guest_name: string;
  attending: boolean;
  guest_count: number;
  note: string | null;
  created_at: string;
}

const PUBLIC_INVITATION_COLUMNS =
  "slug, event_type, template_id, names, event_date, event_time, venue_name, maps_url, message, created_at";

function mapRowToInvitation(row: InvitationRow): InvitationData {
  return {
    slug: row.slug,
    eventType: row.event_type as EventType,
    templateId: row.template_id as TemplateId,
    names: row.names,
    date: row.event_date,
    time: row.event_time,
    venueName: row.venue_name,
    mapsUrl: row.maps_url,
    message: row.message,
    createdAt: row.created_at,
  };
}

function formatSupabaseWriteError(
  error: { code?: string; message?: string },
  fallback: string
): string {
  if (error.code === "PGRST205" || error.code === "42P01") {
    return "Veritabanı tabloları henüz oluşturulmamış. Supabase SQL Editor üzerinden schema.sql dosyasını çalıştırın.";
  }
  if (error.code === "42501") {
    return "Veritabanı yazma izni (RLS) engellendi. Supabase SQL Editor üzerinden schema.sql dosyasını çalıştırın.";
  }
  return fallback;
}

export async function getInvitationBySlug(
  slug: string
): Promise<InvitationData | undefined> {
  const normalizedSlug = slug.trim().toLowerCase();
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("invitations")
      .select(PUBLIC_INVITATION_COLUMNS)
      .eq("slug", normalizedSlug)
      .maybeSingle<InvitationRow>();

    if (!error && data) {
      return mapRowToInvitation(data);
    }
  }

  return getMockInvitationBySlug(normalizedSlug);
}

export interface CreateInvitationResult {
  ok: boolean;
  mode: "supabase" | "demo";
  invitation?: InvitationData;
  adminKey?: string;
  error?: string;
}

export async function createInvitationRecord(
  invitation: InvitationData
): Promise<CreateInvitationResult> {
  const normalizedSlug = invitation.slug.trim().toLowerCase();
  const payload: InvitationData = {
    ...invitation,
    slug: normalizedSlug,
  };

  const adminKey = generateAdminKey();
  const adminKeyHash = hashAdminKey(adminKey);

  const supabase = getSupabaseAdminClient() ?? getSupabaseClient();
  if (!supabase) {
    return {
      ok: true,
      mode: "demo",
      invitation: payload,
      adminKey,
    };
  }

  const { data, error } = await supabase
    .from("invitations")
    .insert({
      slug: payload.slug,
      event_type: payload.eventType,
      template_id: payload.templateId,
      names: payload.names,
      event_date: payload.date,
      event_time: payload.time,
      venue_name: payload.venueName,
      maps_url: payload.mapsUrl,
      message: payload.message,
      admin_key_hash: adminKeyHash,
    })
    .select(PUBLIC_INVITATION_COLUMNS)
    .single<InvitationRow>();

  if (error) {
    console.error("[Supabase invitations insert error]:", error.code, error.message);
    if (error.code === "23505") {
      return {
        ok: false,
        mode: "supabase",
        error: `davetle.tr/${payload.slug} adresi zaten kullanılıyor. Lütfen farklı bir kısa ad yazın.`,
      };
    }
    return {
      ok: false,
      mode: "supabase",
      error: formatSupabaseWriteError(
        error,
        "Davetiye veritabanına kaydedilirken bir sorun oluştu."
      ),
    };
  }

  return {
    ok: true,
    mode: "supabase",
    invitation: mapRowToInvitation(data),
    adminKey,
  };
}

export interface CreateRsvpResult {
  ok: boolean;
  mode: "supabase" | "demo";
  error?: string;
}

export async function createRsvpRecord(
  rsvp: RsvpSubmission
): Promise<CreateRsvpResult> {
  const normalizedSlug = rsvp.invitationSlug.trim().toLowerCase();
  const supabase = getSupabaseClient();

  if (!supabase) {
    return { ok: true, mode: "demo" };
  }

  const { error } = await supabase.from("rsvps").insert({
    invitation_slug: normalizedSlug,
    guest_name: rsvp.guestName,
    attending: rsvp.attending,
    guest_count: rsvp.guestCount,
    note: rsvp.note,
    kvkk_accepted: Boolean(rsvp.kvkkAccepted),
  });

  if (error) {
    console.error("[Supabase rsvps insert error]:", error.code, error.message);
    // Eğer davetiye henüz sadece tarayıcı demosunda varsa demo moduna düş
    if (error.code === "23503") {
      return { ok: true, mode: "demo" };
    }
    return {
      ok: false,
      mode: "supabase",
      error: formatSupabaseWriteError(
        error,
        "Katılım yanıtınız kaydedilemedi. Lütfen tekrar deneyin."
      ),
    };
  }

  return { ok: true, mode: "supabase" };
}

export type PanelLookupResult =
  | { status: "ok"; data: PanelData }
  | { status: "not_found" }
  | { status: "demo" }
  | { status: "misconfigured" };

export async function getPanelDataByAdminKey(
  rawKey: string
): Promise<PanelLookupResult> {
  if (!isValidAdminKeyFormat(rawKey)) {
    return { status: "not_found" };
  }

  if (!isSupabaseConfigured()) {
    return { status: "demo" };
  }

  const adminSupabase = getSupabaseAdminClient();
  if (!adminSupabase) {
    return { status: "misconfigured" };
  }

  const keyHash = hashAdminKey(rawKey);

  const { data: invitationRow, error: invitationError } = await adminSupabase
    .from("invitations")
    .select(PUBLIC_INVITATION_COLUMNS)
    .eq("admin_key_hash", keyHash)
    .maybeSingle<InvitationRow>();

  if (invitationError || !invitationRow) {
    if (invitationError) {
      console.error(
        "[Supabase panel invitation lookup error]:",
        invitationError.code
      );
    }
    return { status: "not_found" };
  }

  const { data: rsvpRows, error: rsvpError } = await adminSupabase
    .from("rsvps")
    .select("id, guest_name, attending, guest_count, note, created_at")
    .eq("invitation_slug", invitationRow.slug)
    .order("created_at", { ascending: false })
    .returns<RsvpRow[]>();

  if (rsvpError) {
    console.error("[Supabase panel rsvps lookup error]:", rsvpError.code);
    return { status: "not_found" };
  }

  const rsvps: PanelRsvpItem[] = (rsvpRows ?? []).map((row) => ({
    id: row.id,
    guestName: row.guest_name,
    attending: row.attending,
    guestCount: row.guest_count,
    note: row.note ?? "",
    submittedAt: row.created_at,
  }));

  let attendingCount = 0;
  let decliningCount = 0;
  let totalGuests = 0;

  for (const item of rsvps) {
    if (item.attending) {
      attendingCount += 1;
      totalGuests += Math.max(1, item.guestCount);
    } else {
      decliningCount += 1;
    }
  }

  return {
    status: "ok",
    data: {
      invitation: mapRowToInvitation(invitationRow),
      rsvps,
      summary: {
        attendingCount,
        decliningCount,
        totalGuests,
      },
    },
  };
}
