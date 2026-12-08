-- POVRATAK migracije 20261208100000_cms_profiles_audit (izvršiti ručno u Supabase SQL editoru samo ako je potrebno).
-- Prije toga izvezi nove tablice (Table editor → Export CSV) jer se njihov sadržaj briše.
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop function if exists public.hit_rate_limit(text, integer, integer);
drop table if exists public.rate_limits, public.notification_log, public.audit_log, public.gdpr_requests,
  public.site_settings, public.content_overrides, public.cms_items, public.case_messages, public.consents, public.profiles;
grant select on public.cases to authenticated;
grant select on public.orders to authenticated;
