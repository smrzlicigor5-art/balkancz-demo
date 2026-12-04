-- BalkanCZ: vlasnik upita, privatni dokumenti po korisniku i narudžbe plaćenih objašnjenja.
-- STATUS: odobreno i primijenjeno 4. 12. 2026. (Supabase migracija owners_and_orders).
--
-- Što radi:
-- 1. cases.user_id: svaki novi upit pripada prijavljenom korisniku.
--    Postojeći upiti (prije prijave) ostaju bez vlasnika (user_id = NULL). Nitko ih ne vidi kroz
--    aplikaciju; dostupni su samo u Supabase dashboardu. Ne povezujemo ih automatski po e-mailu,
--    jer e-mail iz obrasca nije bio potvrđen.
-- 2. RLS za cases: anon više ne smije upisivati; prijavljeni korisnik upisuje i čita samo svoje.
--    Interne bilješke (notes) korisnik ne može pročitati.
-- 3. Storage: novi dokumenti idu u documents/users/<user_id>/...; korisnik smije učitati i
--    pročitati samo datoteke u svojoj mapi. Stari dokumenti u documents/cases/... ostaju
--    nedostupni svima osim dashboardu.
-- 4. orders: narudžbe plaćenih objašnjenja. Korisnik ih smije samo čitati. Stvaranje narudžbe,
--    potvrdu plaćanja i isporuku radi isključivo poslužitelj (service role), tako da korisnik
--    ne može sam promijeniti cijenu ili status u "plaćeno".

begin;

-- 1. Vlasnik upita -----------------------------------------------------------------------------
alter table public.cases
  add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists cases_user_id_idx on public.cases (user_id);
comment on column public.cases.user_id is 'Vlasnik upita. NULL = stari upit poslan prije uvođenja računa; vidljiv samo u dashboardu.';

-- 2. RLS za cases ------------------------------------------------------------------------------
drop policy if exists "public can submit cases" on public.cases;

create policy "users insert own cases" on public.cases
  for insert to authenticated
  with check (user_id = (select auth.uid()) and consent = true and status = 'novo' and notes is null);

create policy "users read own cases" on public.cases
  for select to authenticated
  using (user_id = (select auth.uid()));

-- Korisnik čita samo stupce koji su mu potrebni (bez internih bilješki).
revoke select on public.cases from anon, authenticated;
grant select (id, created_at, status, language, problem, problem_id, description, document_name, user_id)
  on public.cases to authenticated;
revoke insert on public.cases from anon;
grant insert on public.cases to authenticated;

-- 3. Privatni dokumenti po korisniku -------------------------------------------------------------
drop policy if exists "public can upload case documents" on storage.objects;

create policy "users upload own documents" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

create policy "users read own documents" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

-- 4. Narudžbe ------------------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  service text not null check (service in ('payslip', 'contract')),
  language text not null default 'exyu' check (language in ('exyu', 'ro')),
  price_czk integer not null check (price_czk between 0 and 100000),
  price_is_demo boolean not null,
  payment_mode text not null check (payment_mode in ('demo', 'live')),
  status text not null default 'ceka_placanje'
    check (status in ('ceka_placanje', 'placeno', 'u_obradi', 'isporuceno', 'otkazano')),
  payment_provider text check (char_length(payment_provider) <= 50),
  payment_ref text check (char_length(payment_ref) <= 200),
  paid_at timestamptz,
  note text check (char_length(note) <= 2000),
  consent boolean not null check (consent = true),
  document_path text check (char_length(document_path) <= 500),
  document_name text check (char_length(document_name) <= 300),
  document_mime text check (document_mime in ('application/pdf', 'image/jpeg', 'image/png')),
  document_size integer check (document_size between 0 and 3145728),
  explanation text check (char_length(explanation) <= 20000),
  delivered_at timestamptz,
  followup_used boolean not null default false,
  admin_notes text,
  -- Status "plaćeno" i dalje samo uz zabilježenu potvrdu plaćanja.
  constraint orders_paid_has_payment check (
    status in ('ceka_placanje', 'otkazano') or (paid_at is not null and payment_ref is not null)
  ),
  -- Objašnjenje se isporučuje tek nakon potvrđene uplate.
  constraint orders_delivery_after_payment check (
    (explanation is null and delivered_at is null) or paid_at is not null
  )
);
create index if not exists orders_user_id_idx on public.orders (user_id);
comment on table public.orders is 'Narudžbe plaćenih objašnjenja (platna lista, ugovor o radu). Pišu ih samo poslužitelj i vlasnik u dashboardu.';

alter table public.orders enable row level security;

create policy "users read own orders" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.orders from anon, authenticated;
grant select (id, user_id, created_at, updated_at, service, language, price_czk, price_is_demo, payment_mode,
  status, paid_at, note, document_name, explanation, delivered_at, followup_used)
  on public.orders to authenticated;

create or replace function public.orders_touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at before update on public.orders
  for each row execute function public.orders_touch_updated_at();

commit;

-- Povratak (rollback), ako zatreba:
--   drop table public.orders; drop function public.orders_touch_updated_at();
--   drop policy "users insert own cases" on public.cases; drop policy "users read own cases" on public.cases;
--   drop policy "users upload own documents" on storage.objects; drop policy "users read own documents" on storage.objects;
--   create policy "public can submit cases" on public.cases for insert to anon
--     with check (consent = true and status = 'novo' and notes is null);
--   create policy "public can upload case documents" on storage.objects for insert to anon
--     with check (bucket_id = 'documents' and (storage.foldername(name))[1] = 'cases');
--   grant insert on public.cases to anon;
--   alter table public.cases drop column user_id;
