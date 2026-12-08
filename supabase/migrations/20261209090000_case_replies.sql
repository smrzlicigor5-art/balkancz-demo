-- P1: PROPOSED ONLY. Do not apply without owner approval; shared Preview/Production database.
-- Before applying, inspect table grants:
-- select grantee, table_name, privilege_type from information_schema.role_table_grants
-- where table_schema='public' and table_name in ('cases','orders')
-- and grantee in ('anon','authenticated') order by 1,2,3;
begin;
alter table public.cases
  add column reply text check (char_length(reply) <= 20000),
  add column replied_at timestamptz,
  add constraint cases_reply_has_timestamp check (reply is null or replied_at is not null);
grant select (reply, replied_at) on public.cases to authenticated;
alter policy "users insert own cases" on public.cases
  with check (user_id = (select auth.uid()) and consent = true and status = 'novo'
              and notes is null and reply is null and replied_at is null);
revoke update, delete, truncate on public.cases from anon, authenticated;
commit;
-- Rollback: only after backup and explicit approval (dropping columns loses saved replies).
-- begin;
-- alter policy "users insert own cases" on public.cases
--   with check (user_id = (select auth.uid()) and consent = true and status = 'novo' and notes is null);
-- revoke select (reply, replied_at) on public.cases from authenticated;
-- alter table public.cases drop constraint cases_reply_has_timestamp, drop column reply, drop column replied_at;
-- commit;
