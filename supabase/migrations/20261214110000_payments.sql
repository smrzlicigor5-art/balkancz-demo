-- Faza 4: Payment Engine (testni način). PRIPREMLJENO, NIJE PRIMIJENJENO na produkcijsku bazu.
-- Iznosi su cijeli brojevi u najmanjim jedinicama (haléře). Stvarna naplata nije uključena: pružatelj nije odabran.
-- Povratak: drop table public.refunds, public.payment_events, public.payments;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- cascade: brisanje nenaplaćene/demo narudžbe (GDPR) briše i njezine probne uplate; plaćene narudžbe se ne brišu, nego anonimiziraju.
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  provider text not null check (provider in ('test')),          -- 'stripe' / 'gopay' / 'comgate' se dodaju tek uz odobrenje
  provider_ref text check (char_length(provider_ref) <= 200),
  -- Cijena i valuta zaključane pri stvaranju uplate (iz cijene narudžbe na poslužitelju).
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null check (currency = 'CZK'),
  fee_minor bigint check (fee_minor is null or fee_minor >= 0),  -- platna provizija koju je naplatio pružatelj
  status text not null default 'pending' check (status in ('pending','paid','failed','mismatch','partially_refunded','refunded','disputed')),
  refunded_minor bigint not null default 0,
  paid_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint payments_refund_within_amount check (refunded_minor between 0 and amount_minor),
  constraint payments_paid_has_time check (status = 'pending' or status = 'failed' or status = 'mismatch' or paid_at is not null)
);
create index if not exists payments_order_idx on public.payments (order_id);
-- Zaštita od dvostrukog evidentiranja: najviše jedna uspješna uplata po narudžbi.
create unique index if not exists payments_one_paid_per_order on public.payments (order_id) where status in ('paid','partially_refunded','disputed');
create unique index if not exists payments_provider_ref_uidx on public.payments (provider, provider_ref) where provider_ref is not null;

-- Iznos i valuta se nakon stvaranja ne mijenjaju.
create or replace function public.payments_lock_amount() returns trigger language plpgsql as $$
begin
  if new.amount_minor <> old.amount_minor or new.currency <> old.currency or new.order_id <> old.order_id or new.provider <> old.provider then
    raise exception 'amount, currency, order and provider of a payment are locked';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists payments_lock on public.payments;
create trigger payments_lock before update on public.payments for each row execute function public.payments_lock_amount();

-- Svaki događaj pružatelja obrađuje se najviše jednom (idempotentnost).
create table if not exists public.payment_events (
  id bigint generated always as identity primary key,
  received_at timestamptz not null default now(),
  provider text not null,
  event_id text not null check (char_length(event_id) <= 200),
  type text not null check (char_length(type) <= 60),
  payment_id uuid,
  amount_minor bigint,
  currency text,
  result text check (char_length(result) <= 40),   -- applied | duplicate | mismatch | unknown_payment | ignored
  unique (provider, event_id)
);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  provider_ref text,
  amount_minor bigint not null check (amount_minor > 0),
  reason text check (char_length(reason) <= 200),
  unique (payment_id, provider_ref)
);

alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
alter table public.refunds enable row level security;
-- Klijent vidi samo vlastite uplate; sve ostalo i svako pisanje samo poslužitelj.
create policy "users read own payments" on public.payments for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.payments from anon, authenticated;
revoke all on public.payment_events, public.refunds from anon, authenticated;
