-- Faza 6: audit log otporan na neprimjetne izmjene. PRIPREMLJENO, NIJE PRIMIJENJENO na produkcijsku bazu.
-- 1) UPDATE/DELETE/TRUNCATE nad audit_log zabranjeni za sve uloge (uključujući service role) okidačima.
-- 2) Svaki zapis nosi hash prethodnog zapisa (lanac): naknadna izmjena ili izbacivanje retka se otkriva provjerom.
-- Povratak: drop trigger audit_log_chain on public.audit_log; drop trigger audit_log_immutable on public.audit_log; drop trigger audit_log_no_truncate on public.audit_log;
--           alter table public.audit_log drop column prev_hash, drop column row_hash;
-- Neovisna sigurnosna kopija: potrebna je odluka vlasnika (npr. tjedni izvoz u zasebni pohranjen prostor); vidi docs/DEVELOPMENT_STATUS.md.

create extension if not exists pgcrypto with schema extensions;

alter table public.audit_log add column if not exists prev_hash text, add column if not exists row_hash text;

create or replace function public.audit_log_chain() returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare last_hash text;
begin
  perform pg_advisory_xact_lock(7341001);
  select row_hash into last_hash from public.audit_log order by id desc limit 1;
  new.prev_hash := coalesce(last_hash, 'GENESIS');
  -- Isti sastav kao u api/_audit.js (chainHash): prev|created_at(ISO UTC, ms)|actor_id|action|target_type|target_id|details
  new.row_hash := encode(digest(
    new.prev_hash || '|' || to_char(new.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') || '|' || coalesce(new.actor_id::text,'') || '|' || new.action || '|' ||
    coalesce(new.target_type,'') || '|' || coalesce(new.target_id,'') || '|' || coalesce(new.details::text,''), 'sha256'), 'hex');
  return new;
end $$;
drop trigger if exists audit_log_chain on public.audit_log;
create trigger audit_log_chain before insert on public.audit_log for each row execute function public.audit_log_chain();

create or replace function public.audit_log_immutable() returns trigger language plpgsql as $$
begin
  raise exception 'audit_log is append-only';
end $$;
-- Postojeći zapisi (nastali prije lanca) dobivaju hasheve istim redom, prije nego se uključi zaštita od izmjena.
do $$
declare r record; prev text := 'GENESIS'; h text;
begin
  for r in select * from public.audit_log order by id loop
    if r.row_hash is null then
      h := encode(extensions.digest(
        prev || '|' || to_char(r.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') || '|' || coalesce(r.actor_id::text,'') || '|' || r.action || '|' ||
        coalesce(r.target_type,'') || '|' || coalesce(r.target_id,'') || '|' || coalesce(r.details::text,''), 'sha256'), 'hex');
      update public.audit_log set prev_hash = prev, row_hash = h where id = r.id;
      prev := h;
    else
      prev := r.row_hash;
    end if;
  end loop;
end $$;

drop trigger if exists audit_log_immutable on public.audit_log;
create trigger audit_log_immutable before update or delete on public.audit_log for each row execute function public.audit_log_immutable();
drop trigger if exists audit_log_no_truncate on public.audit_log;
create trigger audit_log_no_truncate before truncate on public.audit_log for each statement execute function public.audit_log_immutable();

revoke all on public.audit_log from anon, authenticated;

-- Provjera lanca izravno u bazi: vraća id prvog pokvarenog retka ili NULL ako je lanac neprekinut.
create or replace function public.verify_audit_chain() returns bigint language plpgsql security definer set search_path = public, extensions as $$
declare r record; prev text := 'GENESIS';
begin
  for r in select * from public.audit_log order by id loop
    if r.prev_hash is distinct from prev or r.row_hash is distinct from encode(digest(
      r.prev_hash || '|' || to_char(r.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') || '|' || coalesce(r.actor_id::text,'') || '|' || r.action || '|' ||
      coalesce(r.target_type,'') || '|' || coalesce(r.target_id,'') || '|' || coalesce(r.details::text,''), 'sha256'), 'hex') then
      return r.id;
    end if;
    prev := r.row_hash;
  end loop;
  return null;
end $$;
revoke all on function public.verify_audit_chain() from public, anon, authenticated;
