import { getMockInvitationBySlug } from "@/lib/mock-invitations";
import {
  createPanelSelectionToken,
  generateAdminKey,
  hashAdminKey,
  isValidAdminKeyFormat,
  normalizeEmail,
  verifyPanelSelectionToken,
} from "@/lib/panel-auth";
import { sendPanelLoginEmail } from "@/lib/email";
import {
  getSupabaseAdminClient,
  getSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type {
  CreateInvitationInput,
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
  const mockInvitation = getMockInvitationBySlug(normalizedSlug);
  if (mockInvitation) {
    return mockInvitation;
  }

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

  return undefined;
}

export interface CreateInvitationResult {
  ok: boolean;
  mode: "supabase" | "demo";
  invitation?: InvitationData;
  adminKey?: string;
  error?: string;
}

export async function createInvitationRecord(
  invitation: CreateInvitationInput
): Promise<CreateInvitationResult> {
  const normalizedSlug = invitation.slug.trim().toLowerCase();
  const normalizedOwnerEmail = normalizeEmail(invitation.ownerEmail);
  const payload: InvitationData = {
    slug: normalizedSlug,
    eventType: invitation.eventType,
    templateId: invitation.templateId,
    names: invitation.names,
    date: invitation.date,
    time: invitation.time,
    venueName: invitation.venueName,
    mapsUrl: invitation.mapsUrl,
    message: invitation.message,
    createdAt: invitation.createdAt,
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
      owner_email: normalizedOwnerEmail,
      kvkk_accepted: Boolean(invitation.kvkkAccepted),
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

export interface PanelLoginInvitationSummary {
  slug: string;
  names: string;
  eventType: EventType;
  date: string;
  venueName: string;
}

export type ConsumePanelLoginResult =
  | { status: "invalid" }
  | { status: "misconfigured" }
  | { status: "empty" }
  | { status: "single"; adminKey: string }
  | {
      status: "multiple";
      invitations: PanelLoginInvitationSummary[];
      selectionToken: string;
    };

/**
 * E-posta adresine kayıtlı davetiye varsa 30 dakika geçerli tek kullanımlık
 * giriş bağlantısı üretir ve e-posta ile gönderir. Adresin kayıtlı olup olmadığını ifşa etmez.
 */
export async function requestPanelLoginLink(
  rawEmail: string,
  origin: string
): Promise<void> {
  const email = normalizeEmail(rawEmail);
  const adminSupabase = getSupabaseAdminClient();
  if (!adminSupabase) {
    return;
  }

  const { data: existingInvitation, error: lookupError } = await adminSupabase
    .from("invitations")
    .select("slug")
    .eq("owner_email", email)
    .limit(1)
    .maybeSingle<{ slug: string }>();

  if (lookupError || !existingInvitation) {
    return;
  }

  const rawToken = generateAdminKey();
  const tokenHash = hashAdminKey(rawToken);
  const expiresAt = new Date(Date.now() + 30 * 60_000).toISOString();

  const { error: insertError } = await adminSupabase
    .from("panel_login_tokens")
    .insert({
      email,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

  if (insertError) {
    console.error("[Panel login token insert error]:", insertError.code);
    return;
  }

  const cleanOrigin = origin.replace(/\/+$/, "");
  const loginUrl = `${cleanOrigin}/panel-giris?giris=${encodeURIComponent(rawToken)}`;
  await sendPanelLoginEmail({ to: email, loginUrl });
}

/**
 * Tek kullanımlık giriş token'ını atomik olarak tüketir.
 * Tek davetiye varsa yeni bir panel anahtarı üretip doğrudan panele yönlendirir;
 * birden fazla davetiye varsa seçim listesi için imzalı bilet döndürür.
 */
export async function consumePanelLoginToken(
  rawToken: string
): Promise<ConsumePanelLoginResult> {
  if (!isValidAdminKeyFormat(rawToken)) {
    return { status: "invalid" };
  }

  const adminSupabase = getSupabaseAdminClient();
  if (!adminSupabase) {
    return { status: "misconfigured" };
  }

  const tokenHash = hashAdminKey(rawToken);
  const nowIso = new Date().toISOString();

  const { data: tokenRow, error: tokenError } = await adminSupabase
    .from("panel_login_tokens")
    .update({ used_at: nowIso })
    .eq("token_hash", tokenHash)
    .is("used_at", null)
    .gt("expires_at", nowIso)
    .select("email")
    .maybeSingle<{ email: string }>();

  if (tokenError || !tokenRow) {
    return { status: "invalid" };
  }

  const email = normalizeEmail(tokenRow.email);
  const { data: rows, error: listError } = await adminSupabase
    .from("invitations")
    .select("slug, names, event_type, event_date, venue_name")
    .eq("owner_email", email)
    .order("created_at", { ascending: false })
    .returns<
      Array<{
        slug: string;
        names: string;
        event_type: string;
        event_date: string;
        venue_name: string;
      }>
    >();

  if (listError || !rows || rows.length === 0) {
    return { status: "empty" };
  }

  if (rows.length === 1) {
    const newAdminKey = generateAdminKey();
    const newAdminKeyHash = hashAdminKey(newAdminKey);

    const { error: updateError } = await adminSupabase
      .from("invitations")
      .update({ admin_key_hash: newAdminKeyHash })
      .eq("slug", rows[0].slug)
      .eq("owner_email", email);

    if (updateError) {
      console.error("[Panel key rotate error]:", updateError.code);
      return { status: "invalid" };
    }

    return { status: "single", adminKey: newAdminKey };
  }

  const selectionToken = createPanelSelectionToken(email);
  if (!selectionToken) {
    return { status: "misconfigured" };
  }

  return {
    status: "multiple",
    selectionToken,
    invitations: rows.map((row) => ({
      slug: row.slug,
      names: row.names,
      eventType: row.event_type as EventType,
      date: row.event_date,
      venueName: row.venue_name,
    })),
  };
}

/**
 * Birden fazla davetiyesi olan kullanıcı listeden bir davetiye seçtiğinde
 * sunucu biletini doğrular ve o davetiye için taze bir panel anahtarı üretir.
 */
export async function selectInvitationForPanel(
  selectionToken: string,
  slug: string
): Promise<string | null> {
  const email = verifyPanelSelectionToken(selectionToken);
  if (!email) {
    return null;
  }

  const adminSupabase = getSupabaseAdminClient();
  if (!adminSupabase) {
    return null;
  }

  const normalizedSlug = slug.trim().toLowerCase();
  const newAdminKey = generateAdminKey();
  const newAdminKeyHash = hashAdminKey(newAdminKey);

  const { data, error } = await adminSupabase
    .from("invitations")
    .update({ admin_key_hash: newAdminKeyHash })
    .eq("slug", normalizedSlug)
    .eq("owner_email", email)
    .select("slug")
    .maybeSingle<{ slug: string }>();

  if (error || !data) {
    return null;
  }

  return newAdminKey;
}
