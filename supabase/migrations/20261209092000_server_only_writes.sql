-- STATUS: proposed, NOT applied. Apply AFTER case_replies.
-- Inspect before applying:
-- select schemaname,tablename,policyname,cmd,roles from pg_policies
-- where (schemaname='public' and tablename='cases') or (schemaname='storage' and tablename='objects');
-- Browser uploads will intentionally stop working; service role writes only.
begin;
drop policy if exists "users insert own cases" on public.cases;
revoke insert on public.cases from authenticated, anon;
drop policy if exists "users upload own documents" on storage.objects;
commit;
-- Rollback (only with owner approval):
-- grant insert on public.cases to authenticated;
-- create policy "users insert own cases" on public.cases for insert to authenticated
-- with check (user_id=(select auth.uid()) and consent=true and status='novo' and notes is null and reply is null and replied_at is null);
-- create policy "users upload own documents" on storage.objects for insert to authenticated
-- with check (bucket_id='documents' and (storage.foldername(name))[1]='users' and (storage.foldername(name))[2]=(select auth.uid())::text);
