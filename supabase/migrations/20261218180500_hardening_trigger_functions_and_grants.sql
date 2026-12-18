-- Primijenjeno na živu bazu 2026-12-18 (uz odobrenje): oduzeta prava izvršavanja okidačkih funkcija, fiksan search_path, uklonjena nepotrebna prava anon/authenticated.
-- Leaked password protection se uključuje ručno u Supabase Dashboardu.
revoke execute on function public.audit_log_chain() from public, anon, authenticated;
revoke execute on function public.rbac_guard() from public, anon, authenticated;
revoke execute on function public.audit_log_immutable() from public, anon, authenticated;
revoke execute on function public.history_append_only() from public, anon, authenticated;
revoke execute on function public.ledger_append_only() from public, anon, authenticated;
revoke execute on function public.payments_lock_amount() from public, anon, authenticated;
revoke execute on function public.rules_locked() from public, anon, authenticated;
revoke execute on function public.orders_touch_updated_at() from public, anon, authenticated;

alter function public.rules_locked() set search_path = '';
alter function public.history_append_only() set search_path = '';
alter function public.audit_log_immutable() set search_path = '';
alter function public.payments_lock_amount() set search_path = '';
alter function public.ledger_append_only() set search_path = '';

-- Nepotrebna prava klijentskih uloga (RLS ih ionako blokira; defense in depth):
revoke insert, update, delete, truncate on public.consents, public.case_messages, public.cms_items,
  public.content_overrides, public.gdpr_requests, public.notification_log, public.profiles,
  public.rate_limits, public.site_settings from anon, authenticated;
revoke truncate, references, trigger on public.user_roles, public.payments from anon, authenticated;
-- Napomena: server piše kroz service role, koji ova prava ne treba.
-- "Leaked password protection": uključuje se ručno u Supabase Dashboard > Auth > Providers/Password (ne SQL).
