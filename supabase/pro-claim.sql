-- Bundling Jerseypreneur: akun baru yang mendaftar dari web member boleh klaim Pro 30 hari, satu kali per akun.
-- Hanya penambahan: tabel pro_claims + 2 fungsi, plus satu pengecualian sempit di guard_profile_fields().
-- Sumber pendaftaran dibaca dari kolom profiles yang sudah diisi saat signup (track.js -> handle_new_user):
--   utm_source = 'jerseypreneur' (tautan ...?utm_source=jerseypreneur) ATAU signup_referrer berisi 'jerseypreneur'.

create table if not exists public.pro_claims (
  user_id uuid primary key references auth.users(id) on delete cascade,
  claimed_at timestamptz not null default now(),
  source text not null default 'jerseypreneur',
  days int not null default 30
);
alter table public.pro_claims enable row level security;
drop policy if exists "own pro_claims read" on public.pro_claims;
create policy "own pro_claims read" on public.pro_claims for select using (user_id = auth.uid() or is_admin());
-- Tidak ada policy insert/update/delete: hanya fungsi di bawah (SECURITY DEFINER) yang menulis.

-- guard_profile_fields tetap sama; hanya lolos bila fungsi klaim menyalakan flag lokal-transaksi.
create or replace function public.guard_profile_fields() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if not is_admin() and coalesce(current_setting('jpl.pro_claim', true), '') <> 'on'
     and (new.role, new.plan, new.plan_until, new.credits, new.banned)
     is distinct from (old.role, old.plan, old.plan_until, old.credits, old.banned) then
    raise exception 'only admins can change plan, role, credits or ban status';
  end if;
  return new;
end $$;

-- Status untuk banner: eligible (datang dari web member) dan claimed.
create or replace function public.pro_claim_status() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'eligible', (coalesce(p.utm_source = 'jerseypreneur', false) or coalesce(p.signup_referrer, '') ilike '%jerseypreneur%') and not p.banned,
    'claimed', exists (select 1 from public.pro_claims c where c.user_id = p.id)
  ) from public.profiles p where p.id = auth.uid()
$$;

-- Klaim: memberi Pro 30 hari ke akun pemanggil sendiri. Mengembalikan tanggal berakhir.
create or replace function public.claim_pro_bundle() returns timestamptz
language plpgsql security definer set search_path = public as $$
declare p public.profiles; base timestamptz; until_ts timestamptz;
begin
  if auth.uid() is null then raise exception 'Masuk dulu'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  if not found or p.banned then raise exception 'Akun tidak bisa mengklaim'; end if;
  if not (coalesce(p.utm_source = 'jerseypreneur', false) or coalesce(p.signup_referrer, '') ilike '%jerseypreneur%') then
    raise exception 'Bonus ini khusus akun baru yang mendaftar dari web member Jerseypreneur';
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
