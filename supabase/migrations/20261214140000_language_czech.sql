-- BalkanCZ: osmi jezik stranice, češki ('cs'). 
-- STATUS: NIJE primijenjeno. Primijeniti PRIJE objave grane faza1-ceski-jezik, jer bi inače upit/narudžba
-- poslani na češkom bili odbijeni (check constraint) dok baza ne zna za 'cs'.
-- Postupak je sigurno ponovljiv: stare provjere jezika se pronalaze po tablici i stupcu pa zamjenjuju.
begin;

do $$
declare
  spec record;
  con record;
begin
  for spec in
    select * from (values
      ('cases','language', $c$('exyu','sr','bs','hr','mk','ro','uk','cs','en')$c$),
      ('orders','language', $c$('exyu','sr','bs','hr','mk','ro','uk','cs','en')$c$),
      ('data_requests','language', $c$('exyu','sr','bs','hr','mk','ro','uk','cs','en')$c$),
      ('profiles','language', $c$('sr','bs','hr','mk','ro','uk','cs','en')$c$),
      ('content_overrides','lang', $c$('sr','bs','hr','mk','ro','uk','cs','en')$c$)
    ) as v(tbl, col, allowed)
  loop
    if to_regclass('public.' || spec.tbl) is null then continue; end if;
    for con in
      select c.conname
      from pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
      where c.conrelid = ('public.' || spec.tbl)::regclass
        and c.contype = 'c'
        and a.attname = spec.col
        and pg_get_constraintdef(c.oid) ilike '%' || spec.col || '%'
    loop
      execute format('alter table public.%I drop constraint %I', spec.tbl, con.conname);
    end loop;
    execute format('alter table public.%I add constraint %I check (%I in %s)',
      spec.tbl, spec.tbl || '_' || spec.col || '_check', spec.col, spec.allowed);
  end loop;
end $$;

-- Novi korisnik: jezik iz metapodataka, sada uključuje 'cs'.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, language)
  values (new.id, case when new.raw_user_meta_data->>'language' in ('sr','bs','hr','mk','ro','uk','cs','en')
                       then new.raw_user_meta_data->>'language' else 'hr' end)
  on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

commit;
-- Povratak: vratiti provjere bez 'cs' (prije toga zapise s 'cs' prebaciti na 'hr').
