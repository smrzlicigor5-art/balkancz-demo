# Balkanis – prijedlog politike čuvanja podataka

Datum: 15. 12. 2026. · **PRIJEDLOG. Nije na snazi.** Nijedan rok ovdje nije upisan u `site.config.js`, nijedno automatsko brisanje nije uključeno ni napisano. Rokove odlučuje vlasnik uz odvjetnika i računovođu.

Oznake: **[KOD]** potvrđeno u kodu/bazi · **[ODLUKA]** odlučuje vlasnik · **[STRUČNJAK]** potvrđuje odvjetnik/računovođa · **[NEPROVJ.]** nisam mogao provjeriti.

## 1. Načela

1. Čuvamo ono što je potrebno za svrhu, najkraće moguće (GDPR čl. 5(1)(e)).
2. Računovodstveni zapisi se čuvaju koliko traži zakon, **bez** sadržaja predmeta i dokumenata.
3. Brisanje na zahtjev korisnika ima prednost pred rokovima, osim kad zakon traži čuvanje.
4. Automatsko brisanje se ne uključuje bez izričitog odobrenja vlasnika; prvo se uvodi samo **izvještaj** (što bi bilo obrisano).

## 2. Prijedlog po kategorijama

| Kategorija | Što sadrži (tablice / spremište) | Prijedlog roka | Svrha čuvanja | Pravna osnova | Način brisanja |
|---|---|---|---|---|---|
| **Korisnički računi** | `auth.users`, `profiles`, `user_roles` | Do brisanja računa na zahtjev; **neaktivan račun bez predmeta: brisanje nakon 24 mjeseca** bez prijave (nakon obavijesti e-mailom 30 dana ranije) [ODLUKA] | Pristup uslugama | Ugovor 6(1)(b); nakon prestanka potrebe nema osnove | Postojeći tok brisanja (`_erase.js`); za neaktivne: ručno po izvještaju |
| **Nedovršeni zahtjevi** | Upit u statusu `novo` bez odgovora, narudžba `ceka_placanje`, nedovršena prijava/registracija bez potvrde e-maila | **Upit bez ikakve interakcije 6 mjeseci; narudžba koja čeka plaćanje 30 dana; nepotvrđen račun 7 dana** [ODLUKA] | Odgovor na upit; ponuda | Predugovorni odnos 6(1)(b) | Izvještaj → ručno brisanje (cases + dokument) |
| **Otvoreni predmeti** | `cases` (ime, e-mail, telefon, opis, bilješke, odgovori), `case_messages`, `case_status_history`, dokumenti | Dok je predmet otvoren (statusi do `zatvoreno`/`COMPLETED`); najviše 12 mjeseci bez aktivnosti, zatim zatvaranje uz obavijest | Pružanje usluge | Ugovor 6(1)(b) | Nema brisanja; promjena statusa |
| **Završeni predmeti** | Isto, status `zatvoreno`/`COMPLETED`/`ARCHIVED` | **6 mjeseci nakon zatvaranja** za dokumente i opis (reklamacija i pitanja korisnika); **do 3 godine** samo minimalan zapis (broj predmeta, usluga, datum, status, bez imena/opisa) radi obrane pravnih zahtjeva [STRUČNJAK: 3 godine odgovara općoj promlčecí době u § 629 občanského zákoníku; potvrditi] | Reklamacije, obrana pravnih zahtjeva | Legitimni interes 6(1)(f) | Izvještaj `retention_report` (postoji, samo čita) → ručno brisanje; kasnije zakazani posao po odobrenju |
| **Učitani dokumenti** | Spremište `documents` (PDF/JPG/PNG) | **Isti rok kao predmet**: 6 mjeseci nakon završetka; **dokument bez povezanog aktivnog predmeta: odmah** (siročad) | Izrada objašnjenja | Ugovor + izričita privola 9(2)(a) za osjetljive | Brisanje po prefiksu `users/<id>/`; provjera siročadi (postoji logika u `_erase.js`) |
| **Sigurnosni zapisi** | `audit_log` (nepromjenjiv lanac; sadrži `actor_email` osoblja), `case_status_history`, `payment_events`, `notification_log`, zapisi Vercela i Supabasea | **Audit log: 24 mjeseca u bazi**, zatim izvoz u arhivu i skraćivanje uz novi početni hash [STRUČNJAK/ODLUKA]; zapisi platformi: prema zadanom roku pružatelja (provjeriti) [NEPROVJ.] | Sigurnost, odgovornost, otkrivanje povreda | Legitimni interes 6(1)(f); 6(1)(c) za financijske događaje | Audit log se **ne može brisati** (okidači); brisanje traži migraciju s odobrenjem |
| **Računovodstveni podaci** | Plaćene `live` narudžbe (anonimizirane: `retain_until`), računi, uplate, izvodi | **10 godina** ako je pružatelj obveznik PDV-a (§ 35 zákona 235/2004 – daňové doklady); inače **5 godina** za účetní doklady (§ 31 zákona 563/1991; účetní závěrka 10 godina). Kod trenutno pretpostavlja 10 godina (`ACCOUNTING_RETENTION_YEARS = 10`) | Zakonska obveza | 6(1)(c) | Anonimizacija pri brisanju računa (postoji); fizičko brisanje po `retain_until` – ne postoji posao |
| **Sigurnosne kopije** | Kopije Supabase baze i spremišta | Prema planu dobavljača [NEPROVJ.]; obrisani podaci nestaju iz kopija kad kopija istekne; **ne vraćati obrisane zapise iz kopije bez ponovnog brisanja** | Oporavak | 6(1)(f) | Istek kopije; postupak ponovnog brisanja nakon obnove (točka 4) |
| **Zahtjevi ispitanika** | `data_requests`, `gdpr_requests`, e-mail zahtjevi | **3 godine** nakon zatvaranja (dokaz da je zahtjev ispunjen), bez sadržaja izvoza | Odgovornost čl. 5(2) | 6(1)(f), 6(1)(c) | `user_id` se poništava pri brisanju računa (postoji); fizičko brisanje po roku – ne postoji |
| **Privole** | `consents` (trenutno 0 redaka; nema upisa u kodu) | Dok traje odnos + 3 godine | Dokaz privole čl. 7(1) | 6(1)(c)/(f) | Brisanje s računom (`_erase.js` ga briše) |

## 3. Što kod danas stvarno radi [KOD]

- Brisanje samo **na zahtjev korisnika** (admin izvršava; rok 30 dana). Briše datoteke, upite, `gdpr_requests`, `consents`, `notification_log`, neplaćene/demo narudžbe, korisnika u Authu; plaćene `live` narudžbe anonimizira (`user_id`, bilješke, dokument se brišu; `retain_until` = datum plaćanja + 10 godina).
- `retention_report` u adminu popisuje zatvorene predmete, stare predmete bez vlasnika i isporučene narudžbe starije od `SITE.retentionDays`. **`retentionDays` je `null`**, pa vraća „nije konfigurirano“. Ništa ne briše.
- Nema zakazanih poslova (cron), nema automatskog brisanja neaktivnih računa, nepotvrđenih računa, nedovršenih upita, ni `retain_until` isteka.

## 4. Brisanje u sigurnosnim kopijama i obnova

1. Ne obećavati da su podaci odmah nestali iz kopija; Privatnost već kaže da kopije mogu postojati do isteka roka dobavljača.
2. Vođenje **popisa obrisanih korisnika** (samo ID i datum, bez osobnih podataka) kako bi se nakon obnove iz kopije izbrisali ponovno. Danas ne postoji; `data_requests` s `completed` i `user_id = NULL` ne sadrži ID. **Prijedlog:** zasebna minimalna evidencija prije prve stvarne obnove [ODLUKA].
3. Provjeriti plan i rok sigurnosnih kopija u Supabaseu [NEPROVJ.]; ako je rok npr. 7 dana, to je jednostavno navesti u Privatnosti.

## 5. Što treba odlučiti (redom)

1. Točni rokovi iz tablice (posebno: završeni predmeti 6 mjeseci; neaktivni računi 24 mjeseca) [ODLUKA].
2. Je li pružatelj obveznik PDV-a (utječe na 5 ili 10 godina) [STRUČNJAK: računovođa].
3. Nakon odluke: upis `retention` teksta (hr i ro) i `retentionDays` u `site.config.js`, i dopuna Privatnosti.
4. Tek poslije: prijedlog zakazanog posla koji samo **izvještava** (e-mail adminu), pa zatim, uz zasebno odobrenje, stvarno brisanje.

## 6. Povezano

`gdpr-audit.md`, `data-subject-requests.md`, `record-of-processing-activities.md`.
