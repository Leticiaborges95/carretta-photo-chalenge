-- Photo Challenge Carretta 2026
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  challenge_number int not null check (challenge_number between 1 and 7),
  storage_path text not null unique,
  public_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  moderated_at timestamptz
);

alter table public.photos enable row level security;
alter table public.admin_users enable row level security;

create policy "Anyone can view approved photos"
on public.photos for select
using (status = 'approved');

create policy "Admins can view all photos"
on public.photos for select to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins can read admin list"
on public.admin_users for select to authenticated
using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('pending-photos', 'pending-photos', false, 8388608, array['image/jpeg','image/png','image/webp']),
  ('approved-photos', 'approved-photos', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- A galeria só recebe public_url das fotos aprovadas. O bucket pendente é privado.
-- Operações de escrita nos buckets são feitas pelas Edge Functions com service role.


-- Administradores autenticados podem gerar URLs temporárias para revisar fotos pendentes.
create policy "Admins can read pending photo objects"
on storage.objects for select to authenticated
using (
  bucket_id = 'pending-photos'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);
