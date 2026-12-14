# BalkanCZ – matrica dozvola

Verzija 1 · 14. 12. 2026. · **ciljno stanje (prijedlog)**. Trenutno postoji samo „admin" (popis e-mailova + MFA) i „korisnik".

Oznake: **R** čitanje · **W** pisanje/izmjena · **A** dodjela · **O** samo vlastito · **D** samo dodijeljeno · **–** bez pristupa.

## 1. Matrica po ulogama

| Resurs | SUPER_ADMIN | PARTNER | COLLABORATOR | EXTERNAL_EXPERT | CLIENT |
|---|---|---|---|---|---|
| Svi predmeti | R/W | R (dodijeljeni: R/W) | – | – | – |
| Dodijeljeni predmeti | R/W | R/W | R/W (D) | R (D, vremenski ograničeno) | – |
| Vlastiti predmeti | – | – | – | – | R (O) |
| Promjena statusa predmeta | W | W (D) | W (D, dopuštene prijelaze) | – | – |
| Dodjela predmeta | A | A (na suradnika, ako dopušteno) | – | – | – |
| Komunikacija s klijentom | R/W | R/W (D) | R/W (D, prema dozvolama) | – (osim ako izričito dopušteno) | R/W (O, **nakon potvrđene uplate**) |
| Dokumenti predmeta | R/W | R (D) | R (D) | R samo traženi dokumenti, vremenski ograničeno | R/W (O) |
| Narudžbe i plaćanja | R | R (sve, bez izmjene) | – | – | R (O) |
| Označavanje plaćenim | **nitko** – samo potvrda pružatelja platnih usluga | – | – | – | – |
| Ukupni prihodi | R | R | – | – | – |
| Zajednički troškovi | R/W | R | – | – | – |
| Međusobne obveze i isplate partnera | R/W | R | – | – | – |
| Vlastita zarada i isplate | R | R | R (O) | – | – |
| Pravila raspodjele (verzije) | R/W | R | R (samo vlastiti postotak) | – | – |
| Financijske korekcije i povrati | W (uz razlog) | – (predlaže) | – | – | – |
| Financijski izvještaji / izvoz | R | R | R (samo vlastiti) | – | R (vlastiti računi) |
| Korisnici i uloge | A (uz MFA) | R (popis suradnika) | – | – | – |
| Audit log | R | – (po odluci vlasnika) | – | – | – |
| Sigurnosna evidencija | R | – | – | – | – |
| AI Workspace | R/W | – | – | – | – |
| Konfiguracija platforme | W | – | – | – | – |
| CMS sadržaj (vijesti, cijene, oglasi) | W | – (po dozvoli) | – | – | R (javno) |
| Vlastiti profil, GDPR zahtjevi | R/W (O) | R/W (O) | R/W (O) | R/W (O) | R/W (O) |

Prije uplate svi (uključujući neprijavljene) vide: osnovne poslovne informacije, katalog i cijene, podršku za plaćanje i reklamacije.

## 2. Pravila koja vrijede za sve uloge

1. **Nema samostalnog podizanja ovlasti.** Ulogu mijenja samo SUPER_ADMIN, uz MFA (`aal2`) i zapis u audit log. Korisnik ne može mijenjati vlastitu ulogu. Zadnji SUPER_ADMIN ne može se ukloniti ni degradirati.
2. **Najmanje potrebne ovlasti.** Nova uloga počinje bez dozvola; dozvole su pojedinačne (npr. `case.read`, `case.reply`, `finance.read`) i mogu imati rok isteka (obavezno za EXTERNAL_EXPERT).
3. **MFA obavezan** za SUPER_ADMIN i PARTNER, a za COLLABORATOR i EXTERNAL_EXPERT kad imaju pristup osobnim podacima.
4. **Individualni računi.** Zajednički računi nisu dopušteni.
5. **Komunikacija s klijentom otključava se tek kad poslužitelj potvrdi uplatu** (stanje plaćanja je zasebno od stanja obrade).
6. **PARTNER ne mijenja** financijske zapise, vlasničke ovlasti ni sigurnosne postavke samostalno; prijedlog ide SUPER_ADMIN-u.
7. **COLLABORATOR** ne vidi tuđe predmete ni zajedničke financije, samo osnovicu, postotak i zaradu vlastitih predmeta.
8. Svaka odbijena radnja (pokušaj zaobilaženja) bilježi se u audit log.

## 3. Gdje se provodi (tri sloja)

| Sloj | Provedba |
|---|---|
| API (Vercel) | Svaki endpoint učitava ulogu i dozvole iz baze (ne iz tokena niti iz sučelja), provjerava vlasništvo/dodjelu predmeta i MFA, tek onda radi. |
| Supabase RLS | Politike po tablici: klijent samo `user_id = auth.uid()`; suradnik samo predmeti u dodjeli; financijske tablice samo za SUPER_ADMIN/PARTNER; audit log bez UPDATE/DELETE za sve uloge. |
| Sučelje | Prikaz prilagođen ulozi (nije kontrola, samo UX). |

## 4. Plan testiranja (negativni scenariji)

- Klijent A traži predmet/dokument klijenta B → 403/prazno.
- Suradnik traži nedodijeljeni predmet i zajedničke financije → odbijeno.
- Suradnik/klijent pokuša postaviti vlastitu ulogu (API i izravno preko Supabase REST-a) → odbijeno.
- Partner pokuša izmijeniti financijski zapis ili označiti narudžbu plaćenom → odbijeno.
- Vanjski stručnjak nakon isteka dozvole → odbijeno.
- Klijent šalje poruku prije potvrđene uplate → odbijeno.
- Brisanje/izmjena audit zapisa (aplikacija i SQL putem uloga) → odbijeno.
- Uklanjanje zadnjeg SUPER_ADMIN-a → odbijeno.
