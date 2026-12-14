-- Faza 2: uloge i dozvole (RBAC). PRIPREMLJENO, NIJE PRIMIJENJENO na produkcijsku bazu.
-- Aditivno: ne mijenja postojeće tablice. Postojeći admin (ADMIN_EMAILS + MFA) radi i dalje kao početni SUPER_ADMIN.
-- Povratak: drop table public.user_roles cascade; drop function public.rbac_guard();

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('super_admin','partner','collaborator','external_expert','client')),
  granted_by uuid references auth.users(id) on delete set null,
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id) on delete set null,
  constraint user_roles_expert_expires check (role <> 'external_expert' or expires_at is not null),
  constraint user_roles_expiry_after_grant check (expires_at is null or expires_at > granted_at),
  constraint user_roles_not_self_granted check (granted_by is null or granted_by <> user_id or role = 'client')
);

-- Najviše jedna aktivna dodjela iste uloge po korisniku.
create unique index if not exists user_roles_active_uidx on public.user_roles (user_id, role) where revoked_at is null;
create index if not exists user_roles_user_idx on public.user_roles (user_id);

alter table public.user_roles enable row level security;

-- Korisnik smije samo pročitati vlastite uloge. Pisanje je isključivo preko poslužitelja (service role).
create policy "users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.user_roles from anon, authenticated;

-- Zaštita na razini baze: opoziv zadnjeg aktivnog SUPER_ADMIN-a nije moguć, a dodijeljena uloga se ne mijenja (samo se opoziva).
create or replace function public.rbac_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    -- Dopušteno samo kad je korisnik već obrisan (GDPR brisanje računa briše uloge kaskadno).
    if not exists (select 1 from auth.users where id = old.user_id) then return old; end if;
    raise exception 'user_roles rows cannot be deleted; revoke instead';
  end if;
  if new.user_id <> old.user_id or new.role <> old.role or new.granted_by is distinct from old.granted_by or new.granted_at <> old.granted_at then
    raise exception 'only revocation fields of user_roles can change';
  end if;
  if old.role = 'super_admin' and old.revoked_at is null and new.revoked_at is not null then
    if not exists (select 1 from public.user_roles r where r.role = 'super_admin' and r.revoked_at is null and r.id <> old.id and (r.expires_at is null or r.expires_at > now())) then
      raise exception 'the last active super_admin cannot be revoked';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists user_roles_guard on public.user_roles;
create trigger user_roles_guard before update or delete on public.user_roles for each row execute function public.rbac_guard();
