-- Faza 3: životni ciklus predmeta. PRIPREMLJENO, NIJE PRIMIJENJENO na produkcijsku bazu.
-- Aditivno: postojeći stupac cases.status ('novo','u_obradi','zatvoreno') ostaje netaknut radi kompatibilnosti s adminom.
-- Povratak: drop table public.case_status_history; alter table public.cases drop column lifecycle_status, drop column payment_status, drop column assigned_to, drop column due_at;

alter table public.cases
  add column if not exists lifecycle_status text not null default 'CREATED'
    check (lifecycle_status in ('CREATED','AWAITING_PAYMENT','PAID','ASSIGNED','IN_PROGRESS','AWAITING_DOCUMENTS','UNDER_REVIEW','COMPLETED','ARCHIVED','CANCELLED','REFUNDED')),
  -- Stanje plaćanja vodi se zasebno od stanja obrade. 'not_required' = besplatni upit.
  add column if not exists payment_status text not null default 'not_required'
    check (payment_status in ('not_required','awaiting','paid','refunded','disputed')),
  add column if not exists assigned_to uuid references auth.users(id) on delete set null,
  add column if not exists due_at timestamptz;

create index if not exists cases_assigned_idx on public.cases (assigned_to) where assigned_to is not null;
create index if not exists cases_lifecycle_idx on public.cases (lifecycle_status);

-- Povijest statusa: samo dodavanje, pisanje samo poslužitelj.
create table if not exists public.case_status_history (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.cases(id) on delete cascade,
  created_at timestamptz not null default now(),
  from_status text,
  to_status text not null,
  actor_id uuid,
  note text check (char_length(note) <= 500)
);
create index if not exists case_status_history_case_idx on public.case_status_history (case_id, created_at);
alter table public.case_status_history enable row level security;
revoke all on public.case_status_history from anon, authenticated;

create or replace function public.history_append_only() returns trigger language plpgsql as $$
begin
  raise exception 'case_status_history is append-only';
end $$;
drop trigger if exists case_status_history_guard on public.case_status_history;
create trigger case_status_history_guard before update or delete on public.case_status_history for each row execute function public.history_append_only();
-- Napomena: brisanje predmeta (GDPR) briše povijest kaskadno; okidač se tada ne smije aktivirati, pa se brisanje provodi funkcijom
-- koja privremeno koristi session_replication_role ili zasebnom politikom – to se definira u fazi GDPR integracije prije primjene.

-- Klijent smije čitati samo vlastite predmete (postojeća politika) – nove stupce ne mijenja; pisanje lifecycle_status/payment_status
-- iz preglednika nije moguće jer klijent nema INSERT/UPDATE pravo na cases (migracija server_only_writes).
