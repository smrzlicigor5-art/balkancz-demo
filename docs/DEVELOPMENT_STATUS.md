# BalkanCZ – status razvoja

Ažurirano: 14. 12. 2026. · osnova: `main` 59653df

Legenda: ✅ gotovo i testirano · 🟡 postoji djelomično · ⬜ nije započeto · ⛔ blokirano odlukom

| Faza | Status | Stanje i ograničenja |
|---|---|---|
| Faza A – katalog „Vize i boravak" | ✅ | 120 usluga, 10 kategorija, 7 jezika, bez plaćanja. Čeka pravnu provjeru i stručni pregled prijevoda (sr/bs izvedeni iz hr; mk/ro/uk nepregledani). |
| 1 – Češka verzija | ⬜ | `cs` ne postoji. Platforma ima 7 jezika. |
| 2 – Uloge i dozvole (RBAC) | 🟡 | **Na grani `faza2-rbac`, nije spojeno ni primijenjeno.** Gotovo i testirano (10 testova): migracija `20261214090000_rbac_roles.sql` (samo datoteka), `api/_rbac.js` (dozvole prema matrici, istek, MFA), `api/roles.js` (dodjela/opoziv samo SUPER_ADMIN uz MFA, zabrana samopodizanja, zadnji SUPER_ADMIN zaštićen, audit prije izmjene), `api/_audit.js`. **Nije gotovo:** `api/admin.js` i ostali endpointi još koriste samo `ADMIN_EMAILS`; RLS politike za predmete po ulogama i sučelje za upravljanje ulogama dolaze u fazama 3 i 7. Migracija čeka odobrenje primjene na bazu. |
| 3 – Upravljanje predmetima | 🟡 | **Na grani `faza3-6-predmeti-audit`, nije spojeno ni primijenjeno.** Gotovo i testirano: 11 statusa i dopušteni prijelazi (`api/_cases.js`), zasebno stanje plaćanja, `api/case-status.js` (promjena statusa i dodjela; PAID/REFUNDED se ne postavljaju ručno; rad ne počinje prije uplate osim besplatnih upita; suradnik samo na dodijeljenom predmetu; optimistička provjera; audit prije izmjene), povijest statusa (append-only), migracija `20261214100000_case_lifecycle.sql` (samo datoteka). **Nije gotovo:** sučelje, rokovi/podsjetnici, financijska evidencija po predmetu, zaključavanje poruka klijenta do uplate u `api/chat`/`my-cases` (pravilo `clientMayCommunicate` postoji, ali još nije spojeno), brisanje predmeta (GDPR) mora raditi s okidačem povijesti prije primjene migracije. |
| 4 – Online plaćanje | 🟡/⛔ | **Na grani `faza4-payment-engine`, nije spojeno ni primijenjeno; samo testni način.** Gotovo i testirano (13 testova): iznosi u cijelim brojevima najmanjih jedinica (`api/_money.js`), `api/payment-create.js` (cijena i valuta zaključane na poslužitelju iz cijene narudžbe, klijent ne šalje iznos), `api/payment-webhook.js` (provjera HMAC potpisa s vremenskim ograničenjem, idempotentna obrada događaja, jedna uspješna uplata po narudžbi, neslaganje iznosa/valute se nikad ne označava plaćenim, povrati i sporovi, oporavak nakon pada usred obrade), usklađivanje s izvještajem pružatelja (`reconcile`, bez endpointa), migracija `20261214110000_payments.sql` (samo datoteka). Ručno označavanje „plaćeno” nije moguće ni adminu. **Isključeno:** produkcija uvijek odbija; bez varijable `PAYMENT_PROVIDER=test` oba endpointa odgovaraju 403. **Nije gotovo:** stvarni pružatelj (Stripe/GoPay/Comgate – ⛔ odluka vlasnika), prilagodnik pružatelja i stvarni potpis njegovih webhookova, izvještaj provizija po razdoblju, povezivanje uplate s predmetom (`payment_status`/`PAID`) i otključavanje komunikacije, korisničko sučelje za plaćanje, računi/potvrde. Stara demo naplata (`order-pay`) ostaje nepromijenjena. |
| 5 – Obračun udjela | 🟡/⛔ | **Na grani `faza5-obracun-udjela`, nije spojeno ni primijenjeno.** Gotovo i testirano (10 testova): računski modul `api/_settlement.js` – iznosi u cijelim brojevima, udjeli u bazičnim bodovima, raspodjela bez izgubljenog haléřa (provjereno na 2000 slučajeva), osnovica = bruto − povrati − provizije − izravni troškovi, verzionirana pravila (primijenjena verzija se sprema uz obračun), korekcije/storna kao nova knjiženja, stanja (obračunato/isplaćeno/preostalo), CSV izvoz bez formula-injectiona; migracija `20261214120000_settlement.sql` (samo datoteka; knjiženja samo dodavanje, odobrena pravila zaključana). **Pravila 50/50 i 50/25/25 su PRIJEDLOG** (`status: proposal`), konačna pravila odbitaka, fakturiranja i isplata nisu odobrena (⛔ računovođa/pravnik/partner). **Nije gotovo:** endpointi i povezivanje s plaćenim narudžbama/predmetima, pogledi po ulogama (partner: sve, suradnik: samo vlastito) u API-ju, mjesečno zatvaranje, sučelje, produkcijska primjena. |
| 6 – Audit log i sigurnost | 🟡 | **Na istoj grani, nije primijenjeno.** Gotovo: migracija `20261214101000_audit_immutable.sql` (zabrana UPDATE/DELETE/TRUNCATE, lanac hash-eva, `verify_audit_chain()`), `api/_audit.js` (bez tajni u zapisima, provjera lanca u JS-u), zapisi u RBAC i predmetima. **Nije gotovo:** zapisi za prijave/neuspjele prijave, dokumente, komunikaciju i financije (rade se uz ostale faze); neovisna sigurnosna kopija (treba odluku vlasnika); primjena migracije. Podudarnost SQL i JS izračuna hasha nije provjerena na stvarnom Postgresu – to treba provjeriti prije primjene (pozvati `verify_audit_chain()` nakon nekoliko testnih zapisa). |
| 7 – Administratorski prostori | 🟡 | Postoji jedan admin panel. Nema Partner/Collaborator/Client radnih prostora. |
| 8 – AI Workspace | ⬜/⛔ | Ne postoji. Trebaju ključevi, limit troškova i pravna osnova obrade. |
| 9 – AI Auditor | ⬜ | Ne postoji. |
| 10 – Dokumenti i pravila | 🟡 | `MASTER_PLAN.md`, `PERMISSIONS_MATRIX.md`, ovaj dokument napisani (prijedlog). |

### Faza 4b – plaćanje bankovnim QR-om (grana `faza4b-qr-placanje`)
Odluka vlasnika: prvo QR (bez pružatelja i provizije), kartice kasnije. Gotovo i testirano (5 testova): `api/_qr.js` – provjera IBAN-a, SPD tekst za QR (iznos iz cijelih brojeva), varijabilni simbol, čitanje izvoda (CSV, stupci po imenu, čita se samo datum, iznos, valuta i VS – imena i računa protustranke se ne zadržavaju), uparivanje uplata (potvrđuje se samo točan iznos, valuta i simbol; ostalo ide na provjeru), migracija `20261214130000_qr_payments.sql` (samo datoteka). **Nije gotovo:** endpoint za učitavanje izvoda (samo super admin + MFA, preko postojećeg motora plaćanja), prikaz QR koda u sučelju, format stvarnog izvoda Raiffeisenbank (treba primjer s prekrivenim podacima), račun/IBAN u varijabli okoline postavlja vlasnik sam. **Uvjet za stvarnu naplatu:** poslovni račun i registrirana djelatnost (IČO); privatni račun samo za testne uplate vlastitih malih iznosa.

## Testovi (osnova)

- `node --test tests/*.test.js`: sve prolazi (API, predlošci, katalog, brend, RBAC).
- Playwright UI (`tests/ui-check.js`): 54 testa prošla prije Faze A; nove provjere kataloga dodane, **nisu pokrenute** (pokreće vlasnik lokalno).

## Blokade koje čekaju vlasnika

1. E-mail za registraciju (domena + SMTP) – bez toga novi korisnici ne mogu potvrditi račun.
2. Odabir pružatelja plaćanja i model fakturiranja.
3. Pravila raspodjele, odbitaka i isplata (računovođa/pravnik) i ugovori s partnerom/suradnicima.
4. Troškovi i pravila za AI API-je; osobni podaci prema AI davateljima.
5. Podaci voditelja obrade, pravna provjera usluga i politika privatnosti prije javne objave (cilj 23. 12.).
6. Odobrenje svake migracije prije primjene na produkcijsku bazu.

## Pravila rada

Zasebna grana po fazi · migracije samo kao datoteke do odobrenja · bez deploya i spajanja u `main` bez odobrenja · bez stvarnih osobnih podataka u testovima · neimplementirano se ne prikazuje kao gotovo.
