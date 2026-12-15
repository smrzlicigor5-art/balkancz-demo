-- Faza 4b: bankovni QR (SPD) kao pružatelj plaćanja. PRIPREMLJENO, NIJE PRIMIJENJENO na produkcijsku bazu.
-- Zahtijeva migraciju 20261214110000_payments.sql. Dodaje varijabilni simbol (jedinstven broj do 10 znamenki, ne izvodi se iz osobnih podataka).
-- Povratak: alter table public.payments drop column variable_symbol; drop sequence public.payment_vs_seq; vratiti provider check na ('test').

create sequence if not exists public.payment_vs_seq start 1000001 maxvalue 9999999999;

alter table public.payments drop constraint if exists payments_provider_check;
alter table public.payments add constraint payments_provider_check check (provider in ('test','qr_bank'));

alter table public.payments
  add column if not exists variable_symbol bigint unique default nextval('public.payment_vs_seq')
    check (variable_symbol between 1 and 9999999999);
