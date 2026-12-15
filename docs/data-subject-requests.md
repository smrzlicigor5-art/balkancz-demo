# Balkanis – postupak za zahtjeve ispitanika (GDPR čl. 12–22)

Datum: 15. 12. 2026. · **NACRT.** Nije pravno mišljenje. Oznake: **[KOD]** · **[ODLUKA]** · **[STRUČNJAK]** · **[NEPROVJ.]**.

## 1. Kanali i rokovi

| Pitanje | Postupak |
|---|---|
| Kanali | (1) Račun → Moj račun → Moji podaci (izvoz, brisanje) [KOD]; (2) e-mail s naslovom „Zaštita podataka“ na `info@balkanis.eu` – **adresa još ne prima poštu** (A1.4) [ODLUKA]. Zahtjev je valjan i ako je poslan drugim kanalom; osoblje ga prosljeđuje vlasniku istog dana. |
| Rok odgovora | Najkasnije **1 mjesec** od primitka; produljivo za još 2 mjeseca kod složenih zahtjeva, uz obavijest ispitaniku u prvom mjesecu (čl. 12(3)) [STRUČNJAK]. Sustav već postavlja `due_at` za zahtjev za brisanje (30 dana) [KOD]. |
| Besplatno | Da; naplata samo za očito neutemeljene ili prekomjerne zahtjeve (čl. 12(5)) – odluka uz odvjetnika. |
| Jezik | Jezik korisnika (8 jezika), jednostavno. |
| Evidencija | Svaki zahtjev u `data_requests` (izvoz/brisanje, automatski) ili ručno u tablicu zahtjeva (točka 6). |

## 2. Provjera identiteta

- Zahtjev iz prijavljenog računa je već provjeren (za brisanje se traži svježa prijava, ≤10 min [KOD]).
- Zahtjev e-mailom: odgovara se **samo na e-mail adresu računa**; ako se razlikuje, traži se dodatna potvrda **bez traženja novih osobnih dokumenata** (npr. broj upita iz potvrde). Ne tražiti putovnicu ni sliku dokumenta.
- Ako identitet nije moguće potvrditi, ne otkrivati ništa o postojanju računa; odgovoriti općenito.

## 3. Pojedina prava

| Pravo | Što radimo | Stanje u sustavu |
|---|---|---|
| **Pristup (15)** | Izvoz iz računa: upiti, narudžbe, zahtjevi, privole, poveznice na dokumente (15 min) [KOD]. Za zahtjev e-mailom: ručni izvoz admina istog opsega. | Izvoz **ne sadrži** interne bilješke (`notes`, `admin_notes`), poruke (`case_messages`) ni povijest statusa [KOD]. **[ODLUKA/STRUČNJAK]** što od toga ulazi u odgovor (interne bilješke koje sadrže osobne podatke ispitanika vjerojatno ulaze u pravo pristupa, uz iznimke za tuđe podatke). |
| **Ispravak (16)** | Admin ispravlja u bazi na zahtjev; korisnik može poslati novi upit. | Nema funkcije u računu; ručno. |
| **Brisanje (17)** | Zahtjev u računu → status `pending` → admin pregled (`data_request_preview`) → izvršenje (`data_request_execute`) → obavijest e-poštom [KOD]. Ako je poslan e-mailom, admin otvori zahtjev u ime korisnika **tek nakon provjere identiteta**. | Rok 30 dana. Ne briše se: plaćene „live“ narudžbe (anonimiziraju se, čuvaju do `retain_until`), `audit_log` (nepromjenjiv), sigurnosne kopije dobavljača. Objasniti korisniku. |
| **Ograničenje (18)** | Ručno: predmet se zamrzne (status `ARCHIVED`/bilješka), ne briše se i ne koristi osim za pravni zahtjev. | Nema oznake u bazi. |
| **Obavijest primateljima (19)** | Samo ako su podaci poslani partneru/suradniku; trenutno nema takvih. | – |
| **Prenosivost (20)** | JSON izvoz [KOD]. | Dobro. |
| **Prigovor (21)** | Ako je osnova 6(1)(f): odmah prekinuti obradu osim uz nužne zakonite razloge; ručno. | – |
| **Povlačenje privole (7(3))** | Brisanje dokumenta/predmeta; učinak vrijedi unaprijed. | Nema zasebnog gumba. |
| **Automatizirano odlučivanje (22)** | Ne primjenjuje se. | – |

## 4. Redoslijed rada admina (brisanje)

1. U admin tablici (kartica „Zahtjevi“) otvori zahtjev.
2. **Pregled** (`data_request_preview`): broj upita, narudžbi (obrisat će se / zadržati), dokumenata, postoji li račun. Ništa se ne mijenja.
3. Ako je korisnik administrator (`ADMIN_EMAILS`), zahtjev se odbija sustavno (`admin_account`).
4. **Izvršenje**: koraci spremište → upiti i povezane tablice → narudžbe → Auth. Ako stane (greška), može se pokrenuti ponovno; svaki korak je idempotentan [KOD].
5. Potvrda e-poštom korisniku (ako je račun potvrđen) [KOD].
6. Zabilježi u evidenciju zahtjeva datum i ishod.
7. Nakon eventualne **obnove iz sigurnosne kopije** ponovno izbriši korisnike s popisa obrisanih (`data-retention-policy.md`, točka 4).

## 5. Što ne izdavati

Tuđe osobne podatke (npr. podaci trećih osoba iz dokumenta), tajne sigurnosne zapise (ključevi), podatke drugih korisnika; sadržaj internih bilješki bez prethodne procjene (točka 3).

## 6. Evidencija zahtjeva (obrazac)

| Br. | Primljeno | Kanal | Pravo | Identitet potvrđen | Rok | Odgovor poslan | Ishod / napomena |
|---|---|---|---|---|---|---|---|

Čuvati 3 godine (prijedlog) bez sadržaja izvoza.

## 7. Predlošci odgovora (skraćeni)

**Potvrda primitka:** „Primili smo vaš zahtjev [datum]. Odgovorit ćemo najkasnije do [datum + 1 mjesec]. Treba li nam dodatna potvrda identiteta, javit ćemo se.“

**Odbijanje s obrazloženjem (npr. računovodstvene evidencije):** „Podatke o plaćanju čuvamo u minimalnom obliku bez osobnih podataka jer to traži zakon do [datum]. Ostale podatke smo obrisali. Možete se pritužiti češkom Úřadu pro ochranu osobních údajů.“

## 8. Prijedlozi koji nisu provedeni [ODLUKA]

- Izvoz proširiti (poruke, povijest statusa; bilješke prema odluci) i preimenovati datoteku (`balkancz-data.json` → `balkanis-data.json`).
- Zahtjev za ispravak i ograničenje obrade u računu.
- Zasebna minimalna evidencija obrisanih korisnika za obnovu iz kopije.
- Zapisivanje radnji admina u `audit_log` (otvaranje dokumenta, izvršenje brisanja).
