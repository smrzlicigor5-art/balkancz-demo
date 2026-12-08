-- STATUS: predloženo, nije primijenjeno. After server_only_writes.
-- Preflight: select count(*) from public.orders where user_id is null;
-- select schemaname,tablename,rowsecurity from pg_tables where schemaname='public' and not rowsecurity;
-- select conname,pg_get_constraintdef(oid) from pg_constraint where conrelid='public.orders'::regclass;
begin;
create table public.data_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 kind text not null check (kind in ('export','delete')),
 status text not null default 'pending' check (status in ('pending','processing','completed','cancelled','failed')),
 language text check (language in ('exyu','sr','bs','hr','mk','ro','uk','en')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 due_at timestamptz not null default (now()+interval '30 days'),
 processing_started_at timestamptz,
 completed_at timestamptz,
 step text,
 attempts integer not null default 0 check (attempts>=0),
 last_error_code text check (char_length(last_error_code)<=50),
 summary jsonb not null default '{}'::jsonb check (
 jsonb_typeof(summary)='object'
 and (summary - array['cases','orders','documents','requests','orders_retained'])='{}'::jsonb
 and not jsonb_path_exists(summary,'$.* ? (@.type() != "number")'))
);
create unique index data_requests_one_open_delete on public.data_requests(user_id)
 where kind='delete' and status in ('pending','processing');
create index data_requests_user_id_idx on public.data_requests(user_id);
alter table public.data_requests enable row level security;
revoke all on public.data_requests from public, anon, authenticated;
grant select (id,kind,status,created_at,due_at,completed_at) on public.data_requests to authenticated;
grant select,insert,update,delete on public.data_requests to service_role;
create policy "users read own data requests" on public.data_requests for select to authenticated
 using (user_id=(select auth.uid()));
alter table public.orders alter column user_id drop not null;
alter table public.orders drop constraint orders_user_id_fkey;
alter table public.orders add constraint orders_user_id_fkey foreign key(user_id) references auth.users(id) on delete set null;
alter table public.orders add column anonymized_at timestamptz, add column retain_until date;
commit;
-- Rollback ONLY before any anonymization/deletion (otherwise NOT reversible).
-- Verify no NULL orders.user_id and export request records if required before rollback.
-- drop table public.data_requests;
-- alter table public.orders drop column anonymized_at, drop column retain_until;
-- alter table public.orders drop constraint orders_user_id_fkey;
-- alter table public.orders alter column user_id set not null;
-- alter table public.orders add constraint orders_user_id_fkey foreign key(user_id) references auth.users(id) on delete cascade;
