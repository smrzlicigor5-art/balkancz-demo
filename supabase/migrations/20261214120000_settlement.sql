-- Faza 5: obračun udjela. PRIPREMLJENO, NIJE PRIMIJENJENO na produkcijsku bazu.
-- Pravila raspodjele (50/50 i 50/25/25) su PRIJEDLOG i nisu odobrena; spremaju se kao verzionirani podaci.
-- Iznosi su cijeli brojevi u najmanjim jedinicama (haléře). Knjiženja su samo-dodavanje (bez izmjene i brisanja).
-- Povratak: drop table public.payout_entries, public.settlement_entries, public.settlements, public.settlement_rule_versions;

create table if not exists public.settlement_rule_versions (
  version integer primary key check (version >= 1),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  status text not null default 'proposal' check (status in ('proposal','approved','retired')),
  rules jsonb not null,           -- { scenarios: { partner_performs: { owner: 5000, partner: 5000 }, ... } }
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  constraint rules_approved_has_approver check (status <> 'approved' or (approved_by is not null and approved_at is not null))
);

create table if not exists public.settlements (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  order_id uuid not null references public.orders(id) on delete restrict,
  payment_id uuid references public.payments(id) on delete restrict,
  case_id uuid references public.cases(id) on delete set null,
  rule_version integer not null references public.settlement_rule_versions(version),
  scenario text not null check (char_length(scenario) <= 40),
  gross_minor bigint not null check (gross_minor >= 0),
  refunded_minor bigint not null default 0 check (refunded_minor >= 0),
  fee_minor bigint not null default 0 check (fee_minor >= 0),
  direct_costs_minor bigint not null default 0 check (direct_costs_minor >= 0),
  base_minor bigint not null check (base_minor >= 0),
  month text not null check (month ~ '^[0-9]{4}-[0-9]{2}$'),
  unique (order_id, rule_version)
);

-- Knjiženja po korisniku: obračun (accrual), korekcija (correction), isplata (payout). Samo dodavanje.
create table if not exists public.settlement_entries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  settlement_id uuid not null references public.settlements(id) on delete restrict,
  beneficiary_id uuid references auth.users(id) on delete set null,
  beneficiary_role text not null check (beneficiary_role in ('owner','partner','collaborator')),
  kind text not null check (kind in ('accrual','correction')),
  amount_minor bigint not null,                  -- korekcija može biti negativna
  note text check (char_length(note) <= 300)
);
create table if not exists public.payout_entries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  beneficiary_id uuid references auth.users(id) on delete set null,
  beneficiary_role text not null check (beneficiary_role in ('owner','partner','collaborator')),
  amount_minor bigint not null check (amount_minor > 0),
  period text not null check (period ~ '^[0-9]{4}-[0-9]{2}$'),
  reference text check (char_length(reference) <= 100),
  created_by uuid references auth.users(id) on delete set null
);

create or replace function public.ledger_append_only() returns trigger language plpgsql as $$
declare k text;
begin
  -- Jedina dopuštena izmjena: odvajanje osobne reference (račun ili predmet obrisan zbog GDPR-a) postavljanjem na NULL.
  -- Iznosi, vrste i sve ostalo ostaju nepromijenjeni. Brisanje redaka nije dopušteno.
  if tg_op = 'UPDATE'
     and (to_jsonb(new) - 'beneficiary_id' - 'created_by' - 'case_id') = (to_jsonb(old) - 'beneficiary_id' - 'created_by' - 'case_id') then
    foreach k in array array['beneficiary_id','created_by','case_id'] loop
      if coalesce(jsonb_typeof(to_jsonb(new)->k), 'null') <> 'null' and (to_jsonb(new)->k) is distinct from (to_jsonb(old)->k) then
        raise exception '% is append-only; book a correction instead', tg_table_name;
      end if;
    end loop;
    return new;
  end if;
  raise exception '% is append-only; book a correction instead', tg_table_name;
end $$;
drop trigger if exists settlements_guard on public.settlements;
create trigger settlements_guard before update or delete on public.settlements for each row execute function public.ledger_append_only();
drop trigger if exists settlement_entries_guard on public.settlement_entries;
create trigger settlement_entries_guard before update or delete on public.settlement_entries for each row execute function public.ledger_append_only();
drop trigger if exists payout_entries_guard on public.payout_entries;
create trigger payout_entries_guard before update or delete on public.payout_entries for each row execute function public.ledger_append_only();

-- Odobrena verzija pravila se ne mijenja.
create or replace function public.rules_locked() returns trigger language plpgsql as $$
begin
  if old.status = 'approved' and (new.rules is distinct from old.rules or new.version <> old.version) then
    raise exception 'an approved rule version cannot be edited; create a new version';
  end if;
  return new;
end $$;
drop trigger if exists rules_lock on public.settlement_rule_versions;
create trigger rules_lock before update on public.settlement_rule_versions for each row execute function public.rules_locked();

alter table public.settlement_rule_versions enable row level security;
alter table public.settlements enable row level security;
alter table public.settlement_entries enable row level security;
alter table public.payout_entries enable row level security;
-- Sve čita i piše samo poslužitelj; pogled po ulogama (partner: sve, suradnik: samo vlastito) provodi API prema docs/PERMISSIONS_MATRIX.md.
revoke all on public.settlement_rule_versions, public.settlements, public.settlement_entries, public.payout_entries from anon, authenticated;
