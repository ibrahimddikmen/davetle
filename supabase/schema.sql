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
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Mevcut tabloya sonradan ekleniyorsa admin_key_hash kolonunu ekle
ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS admin_key_hash TEXT;

CREATE INDEX IF NOT EXISTS idx_invitations_slug
  ON public.invitations (slug);

CREATE INDEX IF NOT EXISTS idx_invitations_admin_key_hash
  ON public.invitations (admin_key_hash);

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

-- 3. Row Level Security (RLS) Ayarları
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;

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
