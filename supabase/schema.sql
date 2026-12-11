-- Davetle.tr Veritabanı Şeması ve RLS Kuralları
-- Bu dosyayı Supabase Dashboard -> SQL Editor üzerinden çalıştırın.

-- 1. Davetiyeler Tablosu
CREATE TABLE IF NOT EXISTS public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  template_id TEXT NOT NULL,
  names TEXT NOT NULL,
  event_date TEXT NOT NULL,
  event_time TEXT NOT NULL,
  venue_name TEXT NOT NULL,
  maps_url TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  admin_key_hash TEXT NOT NULL,
  owner_email TEXT NOT NULL DEFAULT '',
  kvkk_accepted BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Mevcut tabloya sonradan ekleniyorsa yeni kolonları ekle
ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS admin_key_hash TEXT;

ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS owner_email TEXT NOT NULL DEFAULT '';

ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS kvkk_accepted BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_invitations_slug
  ON public.invitations (slug);

CREATE INDEX IF NOT EXISTS idx_invitations_admin_key_hash
  ON public.invitations (admin_key_hash);

CREATE INDEX IF NOT EXISTS idx_invitations_owner_email
  ON public.invitations (owner_email);

-- 2. Misafir Katılım Yanıtları (RSVP) Tablosu
CREATE TABLE IF NOT EXISTS public.rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_slug TEXT NOT NULL REFERENCES public.invitations(slug) ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  attending BOOLEAN NOT NULL,
  guest_count INTEGER NOT NULL DEFAULT 1,
  note TEXT NOT NULL DEFAULT '',
  kvkk_accepted BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Mevcut tabloya sonradan ekleniyorsa kvkk_accepted kolonunu ekle
ALTER TABLE public.rsvps
  ADD COLUMN IF NOT EXISTS kvkk_accepted BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_rsvps_invitation_slug
  ON public.rsvps (invitation_slug, created_at DESC);

-- 3. Şifresiz Panel Giriş Bağlantıları Tablosu (Tek kullanımlık, 30 dk geçerli, hash'li)
CREATE TABLE IF NOT EXISTS public.panel_login_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_panel_login_tokens_token_hash
  ON public.panel_login_tokens (token_hash);

CREATE INDEX IF NOT EXISTS idx_panel_login_tokens_email_created
  ON public.panel_login_tokens (email, created_at DESC);

-- 4. Tablo Yetkileri (GRANT) ve Row Level Security (RLS) Ayarları
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- invitations: anon ve authenticated yalnızca herkese açık kolonları okuyabilir ve yeni davetiye ekleyebilir.
-- owner_email ve admin_key_hash kolonları anonim okumaya kapalıdır.
REVOKE ALL ON public.invitations FROM anon, authenticated;
GRANT SELECT (
  id,
  slug,
  event_type,
  template_id,
  names,
  event_date,
  event_time,
  venue_name,
  maps_url,
  message,
  created_at
) ON public.invitations TO anon, authenticated;
GRANT INSERT ON public.invitations TO anon, authenticated;
GRANT ALL ON public.invitations TO service_role;

-- rsvps: anon ve authenticated YALNIZCA yeni yanıt ekleyebilir (INSERT)
REVOKE ALL ON public.rsvps FROM anon, authenticated;
GRANT INSERT ON public.rsvps TO anon, authenticated;
GRANT ALL ON public.rsvps TO service_role;

-- panel_login_tokens: anonim/authenticated kullanıcılar hiçbir şey okuyamaz veya yazamaz.
-- Yalnızca sunucu tarafında SUPABASE_SERVICE_ROLE_KEY (service_role) ile yönetilir.
REVOKE ALL ON public.panel_login_tokens FROM anon, authenticated;
GRANT ALL ON public.panel_login_tokens TO service_role;

ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.panel_login_tokens ENABLE ROW LEVEL SECURITY;

-- Eski politikalar varsa temizle (idempotent çalıştırma için)
DROP POLICY IF EXISTS "Public can read invitations" ON public.invitations;
DROP POLICY IF EXISTS "Anyone can create invitations" ON public.invitations;
DROP POLICY IF EXISTS "Anon can insert rsvps" ON public.rsvps;

-- invitations: Herkes davetiyeyi slug üzerinden okuyabilir ve yeni davetiye oluşturabilir.
-- Güncelleme ve silme anonim kullanıcılara kapalıdır.
CREATE POLICY "Public can read invitations"
  ON public.invitations
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can create invitations"
  ON public.invitations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(slug) >= 2
    AND char_length(names) >= 1
    AND char_length(owner_email) >= 5
    AND kvkk_accepted = true
  );

-- rsvps: Anonim kullanıcı YALNIZCA yeni yanıt ekleyebilir (INSERT).
-- SELECT / UPDATE / DELETE kesinlikle kapalıdır; yanıtlar yalnızca sunucu tarafında
-- SUPABASE_SERVICE_ROLE_KEY ile yönetim anahtarı doğrulandıktan sonra okunur.
CREATE POLICY "Anon can insert rsvps"
  ON public.rsvps
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    kvkk_accepted = true
    AND char_length(guest_name) >= 2
    AND char_length(guest_name) <= 80
    AND char_length(note) <= 300
    AND guest_count >= 0
    AND guest_count <= 10
  );
