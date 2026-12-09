-- Davetle (davetle.tr) Supabase Veritabanı Şeması
-- Bu kodların tamamını kopyalayıp Supabase -> SQL Editor bölümünde çalıştırın.

-- 1. Davetiyeler Tablosu
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  event_type text not null,
  template_id text not null default 'classic-gold-wedding',
  names text not null,
  event_date text not null,
  event_time text not null,
  venue_name text not null,
  maps_url text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

-- 2. Katılım Yanıtları (LCV / RSVP) Tablosu
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_slug text not null references public.invitations(slug) on delete cascade,
  guest_name text not null,
  attending boolean not null,
  guest_count integer not null default 1,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_rsvps_invitation_slug
  on public.rsvps (invitation_slug);

-- 3. Şema ve Tablo Erişim Yetkileri (Yeni Supabase projeleri için gerekli)
grant usage on schema public to anon, authenticated;
grant select, insert on table public.invitations to anon, authenticated;
grant insert on table public.rsvps to anon, authenticated;

-- 4. Güvenlik Kuralları (Row Level Security)
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;

-- Herkes davetiyeleri görüntüleyebilir
drop policy if exists "Davetiyeler herkese acik okunabilir" on public.invitations;
create policy "Davetiyeler herkese acik okunabilir"
  on public.invitations
  for select
  to anon, authenticated
  using (true);

-- Şimdilik üyeliksiz davetiye oluşturmaya izin ver (üyelik eklenince güncellenecek)
drop policy if exists "Davetiye olusturma herkese acik" on public.invitations;
create policy "Davetiye olusturma herkese acik"
  on public.invitations
  for insert
  to anon, authenticated
  with check (true);

-- Davetliler giriş yapmadan katılım yanıtı gönderebilir
-- (Güvenlik için yanıtları herkese açık okuma kapalı tutulur)
drop policy if exists "Katilim yaniti gonderme herkese acik" on public.rsvps;
create policy "Katilim yaniti gonderme herkese acik"
  on public.rsvps
  for insert
  to anon, authenticated
  with check (true);

-- 5. Başlangıç Örnek Davetiyeleri
insert into public.invitations (
  slug, event_type, template_id, names, event_date, event_time, venue_name, maps_url, message
)
values
  (
    'hakan-ve-leyla',
    'dugun',
    'envelope-opening',
    'Hakan & Leyla',
    '2027-07-24',
    '19:30',
    'Çırağan Sarayı Bahçesi, Beşiktaş / İstanbul',
    'https://maps.google.com/?q=Ciragan+Palace+Besiktas+Istanbul',
    'Bir ömür boyu sürecek ortak yolculuğumuzun başlangıcında, siz değerli sevdiklerimizi aramızda görmekten büyük onur duyarız.'
  ),
  (
    'ayla-ve-deniz',
    'dugun',
    'butterfly-garden',
    'Ayla & Deniz',
    '2026-06-20',
    '19:30',
    'Fenerbahçe Körfez Bahçesi, Kadıköy / İstanbul',
    'https://maps.google.com/?q=Fenerbahce+Kadikoy+Istanbul',
    'Bahar rüzgarıyla başlayan hikayemizi ömür boyu sürecek bir mutluluğa dönüştürürken sizleri de aramızda görmekten mutluluk duyarız.'
  ),
  (
    'melis-ve-burak',
    'dugun',
    'champagne-shimmer',
    'Melis & Burak',
    '2026-07-18',
    '20:00',
    'Bosphorus Terrace Salon, Beşiktaş / İstanbul',
    'https://maps.google.com/?q=Besiktas+Istanbul',
    'Işıltılı bir yaz akşamında, en güzel anımızı siz sevgili ailemiz ve dostlarımızla paylaşmak için sabırsızlanıyoruz.'
  ),
  (
    'naz-ve-kaan',
    'nisan',
    'starry-night',
    'Naz & Kaan',
    '2026-08-14',
    '20:30',
    'Gökyüzü Teras, Urla / İzmir',
    'https://maps.google.com/?q=Urla+Izmir',
    'Yıldızların altında bir ömre ilk sözümüzü verirken bu büyülü akşamı bizimle paylaşır mısınız?'
  ),
  (
    'elif-ve-kerem',
    'dugun',
    'classic-gold-wedding',
    'Elif & Kerem',
    '2026-08-22',
    '19:30',
    'Boğaz Bahçe Davet Evi, Sarıyer / İstanbul',
    'https://maps.google.com/?q=Sariyer+Istanbul',
    'Hayatımızın en özel akşamında, mutluluğumuzu siz değerli sevdiklerimizle paylaşmaktan büyük onur duyarız.'
  ),
  (
    'zeynep-ve-emre',
    'nisan',
    'botanical-engagement',
    'Zeynep & Emre',
    '2026-09-12',
    '18:00',
    'Tarihi Köşk Bahçesi, Çankaya / Ankara',
    'https://maps.google.com/?q=Cankaya+Ankara',
    'Birlikteliğimizin bu güzel başlangıcında yanımızda olmanız bize güç ve mutluluk verecektir.'
  )
on conflict (slug) do nothing;
