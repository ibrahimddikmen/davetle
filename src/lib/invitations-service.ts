import { getMockInvitationBySlug } from "@/lib/mock-invitations";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  EventType,
  InvitationData,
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
      .select("*")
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

  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      ok: true,
      mode: "demo",
      invitation: payload,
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
    })
    .select("*")
    .single<InvitationRow>();

  if (error) {
    console.error("[Supabase invitations insert error]:", error);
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
  });

  if (error) {
    console.error("[Supabase rsvps insert error]:", error);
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
