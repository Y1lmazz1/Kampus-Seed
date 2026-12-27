-- Kampüs Seed Notlar — Supabase Veritabanı Şeması ve RLS Politikaları
-- Bu SQL'i Supabase Dashboard > SQL Editor içinde çalıştırın.

create extension if not exists "pgcrypto";

-- 1. Öğrenci Profilleri
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Kampüs Gezgini',
  department text not null default '',
  user_seed text not null default 'gezgin_100001',
  custom_themes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiller herkese okunabilir"
  on public.profiles for select
  using (true);

create policy "Kullanıcı kendi profilini ekleyebilir"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Kullanıcı kendi profilini güncelleyebilir"
  on public.profiles for update
  using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, department, user_seed)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Kampüs Öğrencisi'),
    coalesce(new.raw_user_meta_data->>'department', 'Genel'),
    coalesce(new.raw_user_meta_data->>'user_seed', 'kampus_' || substr(new.id::text, 1, 6))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Ders Notları & Materyaller
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null default 'Öğrenci',
  author_seed text not null default 'kampus',
  course_code text not null default 'GENEL',
  title text not null,
  body text not null default '',
  tags text[] not null default '{}',
  note_seed text not null default 'ns_campus',
  theme_pack_id text,
  custom_theme jsonb,
  pinned boolean not null default false,
  is_public boolean not null default true,
  image_url text,
  attachment_name text,
  ocr_text text not null default '',
  location_label text,
  lat double precision,
  lng double precision,
  likes_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.notes add column if not exists author_seed text not null default 'kampus';

alter table public.notes enable row level security;

create policy "Herkese açık notlar ve kendi notları okunabilir"
  on public.notes for select
  using (is_public = true or auth.uid() = user_id);

create policy "Giriş yapan kullanıcı not oluşturabilir"
  on public.notes for insert
  with check (auth.uid() = user_id);

create policy "Kullanıcı yalnızca kendi notunu güncelleyebilir"
  on public.notes for update
  using (auth.uid() = user_id);

create policy "Kullanıcı yalnızca kendi notunu silebilir"
  on public.notes for delete
  using (auth.uid() = user_id);

-- 3. Favori / Yer İmleri
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  note_id uuid not null references public.notes(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, note_id)
);

alter table public.bookmarks enable row level security;

create policy "Kullanıcı kendi yer imlerini görür"
  on public.bookmarks for select
  using (auth.uid() = user_id);

create policy "Kullanıcı yer imi ekleyebilir"
  on public.bookmarks for insert
  with check (auth.uid() = user_id);

create policy "Kullanıcı yer imini silebilir"
  on public.bookmarks for delete
  using (auth.uid() = user_id);

-- 4. Görsel & PDF Yükleme Bucket'ı (materials — Gizli / Private + İmzalı URL)
insert into storage.buckets (id, name, public)
values ('materials', 'materials', false)
on conflict (id) do update set public = false;

drop policy if exists "Materyal görselleri herkese okunabilir" on storage.objects;
create policy "Kullanıcı kendi veya herkese açık not eklerini okuyabilir"
  on storage.objects for select
  using (
    bucket_id = 'materials'
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or exists (
        select 1 from public.notes n
        where n.is_public = true
          and (n.image_url = name or n.image_url like '%' || name || '%')
      )
    )
  );

drop policy if exists "Giriş yapan kullanıcı materyal yükleyebilir" on storage.objects;
create policy "Kullanıcı yalnızca kendi klasörüne materyal yükleyebilir"
  on storage.objects for insert
  with check (
    bucket_id = 'materials'
    and auth.role() = 'authenticated'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Kullanıcı kendi yüklediği materyali silebilir" on storage.objects;
create policy "Kullanıcı kendi yüklediği materyali silebilir"
  on storage.objects for delete
  using (bucket_id = 'materials' and auth.uid()::text = (storage.foldername(name))[1]);
