-- Bonus Pro 1 bulan hanya untuk pembeli paket BUNDLING Jerseypreneur (Rp199rb, atau Rp99rb + add-on upgrade).
-- Pembeli Jerseypreneur Rp99rb saja tidak bisa klaim, walaupun datang dari web member.
-- Daftar email pembeli bundling dikirim otomatis oleh backend web member (Apps Script, syncLynk)
-- lewat fungsi sync_bundle_emails() dengan kunci rahasia di private.settings.

create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.settings (
  key text primary key,
  value text not null
);
insert into private.settings(key, value)
values ('bundle_sync_key', encode(extensions.gen_random_bytes(24), 'hex'))
on conflict (key) do nothing;

create table if not exists public.bundle_emails (
  email text primary key,
  added_at timestamptz not null default now(),
  source text not null default 'lynk'
);
alter table public.bundle_emails enable row level security;
drop policy if exists "admin read bundle_emails" on public.bundle_emails;
create policy "admin read bundle_emails" on public.bundle_emails for select using (is_admin());

-- Dipanggil backend web member. Mengembalikan jumlah email baru.
create or replace function public.sync_bundle_emails(p_key text, p_emails text[]) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if p_key is null or p_key <> (select value from private.settings where key = 'bundle_sync_key') then
    raise exception 'invalid key';
  end if;
  insert into public.bundle_emails(email)
  select distinct lower(trim(e)) from unnest(coalesce(p_emails, '{}')) e
  where trim(e) like '%@%'
  on conflict do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.sync_bundle_emails(text, text[]) from public;
grant execute on function public.sync_bundle_emails(text, text[]) to anon, authenticated;

create or replace function public.is_bundle_buyer(p_uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from auth.users u join public.bundle_emails b on b.email = lower(u.email)
    where u.id = p_uid
  )
$$;
revoke all on function public.is_bundle_buyer(uuid) from public, anon, authenticated;

create or replace function public.pro_claim_status() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'eligible', public.is_bundle_buyer(p.id) and not p.banned,
    'claimed', exists (select 1 from public.pro_claims c where c.user_id = p.id)
  ) from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.claim_pro_bundle() returns timestamptz
language plpgsql security definer set search_path = public as $$
declare p public.profiles; base timestamptz; until_ts timestamptz;
begin
  if auth.uid() is null then raise exception 'Masuk dulu'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  if not found or p.banned then raise exception 'Akun tidak bisa mengklaim'; end if;
  if not public.is_bundle_buyer(p.id) then
    raise exception 'Bonus ini khusus pembeli paket bundling Jerseypreneur. Pastikan email akun JPL sama dengan email saat membeli di Lynk.id.';
  end if;
  insert into public.pro_claims(user_id) values (p.id) on conflict do nothing;
  if not found then raise exception 'Bonus sudah pernah diklaim'; end if;
  base := case when p.plan <> 'free' and p.plan_until > now() then p.plan_until else now() end;
  until_ts := base + interval '30 days';
  perform set_config('jpl.pro_claim', 'on', true);
  update public.profiles set plan = 'pro', plan_until = until_ts where id = p.id;
  perform set_config('jpl.pro_claim', 'off', true);
  return until_ts;
end $$;

revoke all on function public.pro_claim_status(), public.claim_pro_bundle() from public;
grant execute on function public.pro_claim_status(), public.claim_pro_bundle() to authenticated;
