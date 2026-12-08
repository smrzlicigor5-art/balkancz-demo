-- BalkanCZ – završna faza: profili, privole, poruke uz upite, CMS, prijevodi, postavke,
-- GDPR zahtjevi, audit log, evidencija e-mailova i ograničenje broja zahtjeva.
-- Sve je ADITIVNO: postojeće tablice i podaci se ne brišu i ne mijenjaju sadržajno.
-- Jedina izmjena postojećeg: korisnici više ne mogu čitati interne bilješke (cases.notes, orders.admin_notes).
-- Povratak: vidi supabase/migrations/20261208100000_cms_profiles_audit.down.sql

-- 1) Interne bilješke skrivene od korisnika (privilegije po stupcima; RLS ostaje kakav jest)
revoke select on public.cases from anon, authenticated;
grant select (id, created_at, status, language, name, email, phone, problem, problem_id, expert, description, consent,
              document_path, document_name, document_mime, document_size, user_id) on public.cases to authenticated;
revoke select on public.orders from anon, authenticated;
grant select (id, user_id, created_at, updated_at, service, language, price_czk, price_is_demo, payment_mode, status,
              payment_provider, payment_ref, paid_at, note, consent, document_path, document_name, document_mime,
              document_size, explanation, delivered_at, followup_used) on public.orders to authenticated;

-- 2) Korisnički profili. Upis samo preko poslužitelja (service role), pa korisnik ne može sam sebi dodijeliti ulogu.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (char_length(full_name) <= 200),
  phone text check (char_length(phone) <= 50),
  language text not null default 'hr' check (language in ('sr','bs','hr','mk','ro','uk','en')),
  role text not null default 'user' check (role in ('user','admin')),
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Profil korisnika. Uloga admin daje pristup /admin (uz ADMIN_EMAILS i 2FA). Piše samo poslužitelj.';
alter table public.profiles enable row level security;
create policy "users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, language)
  values (new.id, case when new.raw_user_meta_data->>'language' in ('sr','bs','hr','mk','ro','uk','en')
                       then new.raw_user_meta_data->>'language' else 'hr' end)
  on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;

-- 3) Evidencija privola (uvjeti, privatnost, obrada dokumenata, posebne kategorije)
create table if not exists public.consents (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('terms','privacy','document_processing','special_category','marketing')),
  version text not null check (char_length(version) <= 40),
  granted boolean not null default true,
  source text check (char_length(source) <= 60),
  created_at timestamptz not null default now()
);
alter table public.consents enable row level security;
create policy "users read own consents" on public.consents for select to authenticated using (user_id = (select auth.uid()));

-- 4) Poruke uz upit: odgovori administratora, zahtjevi za dodatne dokumente, dopune korisnika
create table if not exists public.case_messages (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  author text not null check (author in ('admin','user')),
  author_id uuid references auth.users(id) on delete set null,
  body text check (char_length(body) <= 10000),
  requests_documents boolean not null default false,
  document_path text check (char_length(document_path) <= 500),
  document_name text check (char_length(document_name) <= 300),
  document_mime text check (document_mime in ('application/pdf','image/jpeg','image/png')),
  document_size integer check (document_size between 0 and 3145728),
  created_at timestamptz not null default now()
);
create index if not exists case_messages_case_idx on public.case_messages(case_id, created_at);
alter table public.case_messages enable row level security;
create policy "users read messages of own cases" on public.case_messages for select to authenticated
  using (exists (select 1 from public.cases c where c.id = case_id and c.user_id = (select auth.uid())));

-- 5) CMS: članci (Aktualno, Posao, Dokumenti, Porezi), oglasi i službeni obrasci. Javno se čita samo objavljeno.
create table if not exists public.cms_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('update','job','document','tax','listing','form')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  sort integer not null default 0,
  filter text check (char_length(filter) <= 40),
  legal_status text check (legal_status in ('in_force','adopted','proposal','info')),
  source_url text check (char_length(source_url) <= 500),
  content jsonb not null default '{}'::jsonb,
  legacy_id text unique check (char_length(legacy_id) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
create index if not exists cms_items_kind_idx on public.cms_items(kind, status, sort);
alter table public.cms_items enable row level security;
create policy "public reads published items" on public.cms_items for select to anon, authenticated using (status = 'published');

-- 6) Izmjene prijevoda i tekstova (ključ = isti kao u /i18n/*.js), po jeziku
create table if not exists public.content_overrides (
  lang text not null check (lang in ('sr','bs','hr','mk','ro','uk','en')),
  key text not null check (char_length(key) <= 200),
  value text not null check (char_length(value) <= 20000),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  primary key (lang, key)
);
alter table public.content_overrides enable row level security;
create policy "public reads overrides" on public.content_overrides for select to anon, authenticated using (true);

-- 7) Postavke portala (kontakti, funkcionalnosti, cijene). Samo javne, netajne vrijednosti.
create table if not exists public.site_settings (
  key text primary key check (key ~ '^[a-z_]{2,40}$'),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.site_settings enable row level security;
create policy "public reads settings" on public.site_settings for select to anon, authenticated using (true);

-- 8) GDPR zahtjevi (pristup, brisanje, ispravak)
create table if not exists public.gdpr_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('access','deletion','rectification')),
  status text not null default 'novo' check (status in ('novo','u_obradi','rijeseno','odbijeno')),
  message text check (char_length(message) <= 2000),
  admin_note text check (char_length(admin_note) <= 2000),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
alter table public.gdpr_requests enable row level security;
create policy "users read own gdpr requests" on public.gdpr_requests for select to authenticated using (user_id = (select auth.uid()));

-- 9) Audit log administratorskih radnji (samo poslužitelj)
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_id uuid,
  actor_email text,
  action text not null check (char_length(action) <= 80),
  target_type text check (char_length(target_type) <= 40),
  target_id text check (char_length(target_id) <= 120),
  details jsonb
);
alter table public.audit_log enable row level security;

-- 10) Evidencija poslanih obavijesti (bez sadržaja poruke)
create table if not exists public.notification_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (char_length(kind) <= 40),
  user_id uuid,
  ref text check (char_length(ref) <= 40),
  language text,
  status text not null check (status in ('sent','failed','skipped','redirected')),
  detail text check (char_length(detail) <= 200)
);
alter table public.notification_log enable row level security;

-- 11) Ograničenje broja zahtjeva (poziva ga samo poslužitelj)
create table if not exists public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);
alter table public.rate_limits enable row level security;
create or replace function public.hit_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
        n integer;
begin
  insert into public.rate_limits as r (key, window_start, hits) values (p_key, w, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning hits into n;
  delete from public.rate_limits where window_start < now() - interval '2 days';
  return n <= p_limit;
end $$;
revoke execute on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
