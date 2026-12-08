-- BalkanCZ: sedam jezika stranice (sr, bs, hr, mk, ro, uk, en). 'exyu' ostaje za starije zapise.
-- STATUS: odobreno i primijenjeno 8. 12. 2026.
alter table public.cases drop constraint cases_language_check;
alter table public.cases add constraint cases_language_check
  check (language in ('exyu', 'sr', 'bs', 'hr', 'mk', 'ro', 'uk', 'en'));
alter table public.orders drop constraint orders_language_check;
alter table public.orders add constraint orders_language_check
  check (language in ('exyu', 'sr', 'bs', 'hr', 'mk', 'ro', 'uk', 'en'));
-- Povratak: vratiti check (language in ('exyu', 'ro')) nakon što se novi zapisi prebace na 'exyu'/'ro'.
