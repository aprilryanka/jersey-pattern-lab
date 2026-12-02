-- Akses tamu untuk calon klien vendor: akun sementara (ID + password + masa aktif) yang hanya bisa mendesain
-- dan "Kirim ke tim". Tamu tidak punya akun Supabase Auth; semua lewat fungsi SECURITY DEFINER di bawah.
-- Jalankan sekali di SQL Editor Supabase (butuh fungsi is_admin() yang sudah ada).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.guest_accounts (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  label text not null default '',
  pass_hash text not null,
  expires_at timestamptz not null,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.guest_sessions (
  token text primary key,
  guest_id uuid not null references public.guest_accounts(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.guest_submissions (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid references public.guest_accounts(id) on delete set null,
  label text not null default '',
  code text unique not null,
  note text not null default '',
  seed text not null default '',
  config jsonb not null,
  thumb text not null default '',
  reference text not null default '',
  created_at timestamptz not null default now()
);

alter table public.guest_accounts enable row level security;
alter table public.guest_sessions enable row level security;
alter table public.guest_submissions enable row level security;
drop policy if exists "admin all guest_accounts" on public.guest_accounts;
drop policy if exists "admin all guest_sessions" on public.guest_sessions;
drop policy if exists "admin all guest_submissions" on public.guest_submissions;
create policy "admin all guest_accounts" on public.guest_accounts for all using (is_admin()) with check (is_admin());
create policy "admin all guest_sessions" on public.guest_sessions for all using (is_admin()) with check (is_admin());
create policy "admin all guest_submissions" on public.guest_submissions for all using (is_admin()) with check (is_admin());

-- Admin membuat akun tamu (password di-hash di database).
create or replace function public.admin_guest_create(p_user text, p_pass text, p_label text, p_hours int) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(p_user)); gid uuid;
begin
  if not is_admin() then raise exception 'Khusus admin'; end if;
  if u !~ '^[a-z0-9._-]{3,30}$' then raise exception 'ID 3-30 karakter: huruf kecil, angka, titik, minus, garis bawah'; end if;
  if length(coalesce(p_pass, '')) < 6 then raise exception 'Password minimal 6 karakter'; end if;
  if p_hours is null or p_hours < 1 or p_hours > 24 * 90 then raise exception 'Masa aktif 1 jam sampai 90 hari'; end if;
  if exists (select 1 from public.guest_accounts where username = u) then raise exception 'ID sudah dipakai'; end if;
  insert into public.guest_accounts(username, label, pass_hash, expires_at)
  values (u, left(coalesce(p_label, ''), 60), crypt(p_pass, gen_salt('bf')), now() + make_interval(hours => p_hours))
  returning id into gid;
  return gid;
end $$;

-- Tamu masuk: mengembalikan token sesi (berlaku sampai akun kedaluwarsa atau dicabut).
create or replace function public.guest_login(p_user text, p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare g public.guest_accounts; t text;
begin
  select * into g from public.guest_accounts where username = lower(trim(coalesce(p_user, '')));
  if not found or g.revoked or g.expires_at <= now() or g.pass_hash <> crypt(coalesce(p_pass, ''), g.pass_hash) then
    perform pg_sleep(0.6);
    raise exception 'ID atau password salah, atau akses sudah berakhir';
  end if;
  t := encode(gen_random_bytes(24), 'hex');
  insert into public.guest_sessions(token, guest_id) values (t, g.id);
  return jsonb_build_object('token', t, 'label', g.label, 'expires_at', g.expires_at);
end $$;

-- Cek token masih berlaku (null = tidak berlaku).
create or replace function public.guest_check(p_token text) returns jsonb
language sql security definer set search_path = public, extensions as $$
  select jsonb_build_object('label', a.label, 'expires_at', a.expires_at)
  from public.guest_sessions s join public.guest_accounts a on a.id = s.guest_id
  where s.token = p_token and not a.revoked and a.expires_at > now()
$$;

-- Tamu mengirim desain ke tim: mengembalikan kode desain pendek (JPL-XXXXXX).
create or replace function public.guest_submit(p_token text, p_note text, p_seed text, p_config jsonb, p_thumb text, p_reference text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare acc public.guest_accounts; c text; n int := 0;
begin
  select a.* into acc from public.guest_sessions s join public.guest_accounts a on a.id = s.guest_id
  where s.token = p_token and not a.revoked and a.expires_at > now();
  if not found then raise exception 'Akses tamu sudah berakhir'; end if;
  if length(p_config::text) > 8000000 or length(coalesce(p_thumb, '')) > 400000 or length(coalesce(p_reference, '')) > 2500000 then
    raise exception 'Data terlalu besar, kecilkan ukuran gambar';
  end if;
  if (select count(*) from public.guest_submissions where guest_id = acc.id) >= 30 then raise exception 'Batas kiriman tercapai'; end if;
  loop
    c := 'JPL-' || upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 6));
    begin
      insert into public.guest_submissions(guest_id, label, code, note, seed, config, thumb, reference)
      values (acc.id, acc.label, c, left(coalesce(p_note, ''), 1000), left(coalesce(p_seed, ''), 40), p_config, coalesce(p_thumb, ''), coalesce(p_reference, ''));
      return c;
    exception when unique_violation then
      n := n + 1; if n > 5 then raise; end if;
    end;
  end loop;
end $$;

revoke all on function public.admin_guest_create(text, text, text, int), public.guest_login(text, text), public.guest_check(text), public.guest_submit(text, text, text, jsonb, text, text) from public;
grant execute on function public.admin_guest_create(text, text, text, int) to authenticated;
grant execute on function public.guest_login(text, text), public.guest_check(text), public.guest_submit(text, text, text, jsonb, text, text) to anon, authenticated;
