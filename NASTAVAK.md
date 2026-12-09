# BalkanCZ – stanje rada i kako nastaviti

Zadnje ažuriranje: 8. 12. 2026.

## Gdje je što
- Kod: GitHub `smrzlicigor5-art/balkancz-demo`, grana `redizajn`. Grana `main` (produkcija) nije dirana.
- Preview: https://balkancz-demo-git-redizajn-smrzla-art.vercel.app (zaštićen Vercel prijavom;
  za dijeljenje napravi novu share poveznicu u Vercelu).
- Baza i prijava: Supabase projekt `lfaittpjeirenirjeuph` (EU Frankfurt).
- Migracija `owners_and_orders` je primijenjena (`supabase/migrations/20261205090000_owners_and_orders.sql`).

## Vercel varijable (Preview, grana `redizajn`)
| Varijabla | Stanje |
|---|---|
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | postavljene (sva okruženja) |
| `SUPABASE_SERVICE_ROLE_KEY` | postavljena (Sensitive, samo Preview) |
| `DEMO_PAYMENTS=1` | postavljena (samo Preview); testna uplata radi samo uz `VERCEL_ENV=preview` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | nisu postavljene, obavijesti se preskaču |
| `RESEND_API_KEY`, `MAIL_FROM` | nisu postavljene, e-mail se ne šalje i korisniku se ne spominje |
| `ADMIN_EMAILS` | treba postaviti (e-mail vlasnika) da bi administracija radila |

## Što radi i provjereno je
- Početna stranica s 9 opcija, obrasci (15 provjerenih poveznica), privatnost i uvjeti (nacrti), HR/BS/SR i RO.
- Registracija, prijava, odjava, reset lozinke; usluge traže prijavu i vraćaju na odabranu uslugu.
- Upiti (`/api/submit`) s vlasnikom; svaki korisnik vidi samo svoje upite, narudžbe i dokumente.
- Narudžbe (`/api/orders`, `/api/order-pay`): objašnjenje platne liste 299 Kč i ugovora 499 Kč
  (fiktivne cijene iz `site.config.js`), dokument, testna uplata na previewu, prikaz u „Moj račun".
  Provjereno uživo 4. 12. 2026. preko API-ja i preglednika (HR 375 px, RO 1280 px).

## Otvoreno (čeka odluku ili postavke)
1. Supabase → Authentication → URL Configuration: Site URL je `http://localhost:3000`;
   postaviti adresu previewa / domene i dodati je u Redirect URLs.
2. SMTP za e-mailove prijave (ugrađeni Supabase šalje najviše 2 na sat).
3. Uključiti zaštitu od procurjelih lozinki (Supabase Auth).
4. Odluka o starim upitima bez vlasnika (7 upita, vidljivi samo u dashboardu).
5. Admin panel je napravljen (`?view=admin`, vidi README); treba postaviti `ADMIN_EMAILS` i registrirati/potvrditi taj e-mail.
6. Stvarna naplata: čeka potvrdu cijena, poslovnih podataka, opsega usluge i pružatelja plaćanja.
7. Podaci o pružatelju usluge i partnerima u `site.config.js` (prazna polja se ne prikazuju).
8. Prijelaz na Vite: zasebna faza, tek na uputu.

## Testni podaci (obrisati prije lansiranja)
- Korisnici `balkancz-test-a@example.com` i `balkancz-test-b@example.com` (lozinke nisu u repozitoriju).
- Upiti `94b82228`, `c9dbe4d0`, `551dc85c`.
- Narudžbe `0d0d0d0d…`, `cc5555fd…`, `ecc51d21…`, `A5B04066`, `CBB9C2F7` i svaka koju stvori `tests/preview-orders.js`
  (upit u bazi: `select id, status from orders order by created_at`).
- Datoteke u spremniku `documents` pod `users/<id testnog korisnika>/`.

## Provjera nakon nastavka
```bash
node --test tests/api.test.js
```
```bash
node tests/ui-check.js
```
Narudžbe na previewu (treba share poveznica i lozinke testnih korisnika):
```bash
PREVIEW_URL='https://...?_vercel_share=...' TEST_A_PASSWORD='...' TEST_B_PASSWORD='...' node tests/preview-orders.js
```

## Faza 1 – P0 (8. 12. 2026.)
- Grana `faza1-odgovori-sigurnost` polazi od `7ff053b`.
- Uklonjena tri demonstracijska profila i veze na njih; stvarni stručnjaci konfiguriraju se u praznom `SITE.experts`. Oznaka samo za verified === true. Neutralizirani stari pozivi na slanje stručnjacima na sedam jezika. Rumunjski: potrebna provjera izvornog govornika.
- Statička provjera izvornog koda: tri profila uklonjena, expertIds uklonjeni, uvjet za oznaku prisutan. Browser/API testovi nisu pokrenuti: lokalni git clone nije uspio zbog DNS-a (github.com). Postojeći ui-check.js također ima zastarjele selektore za prethodni dizajn i 15 obrazaca; potrebna revizija prije zelenog UI testa.
- P1–P3 čekaju završetak P0 testiranja. Baza i produkcija nisu mijenjane.

### P0 fix
- Neutralizirani CTA za stanovanje i rođenje djeteta na svih sedam jezika; uklonjeni neaktivni prijevodi fiktivnih profila.
- Dodani UI scenariji za sedam jezika i konfigurirane profile (verified true/false/prazno); osvježeni selektori hero sekcije, jezika i upita. UI test NIJE pokrenut; CDN/browser nije potvrđen. Vlasnik ručno potvrđuje da nema imena na početnoj stranici. Nastavak P1 dopušten izričitom uputom vlasnika.
- Tvrdnja o ljudskom pregledu svakog slučaja zadržana za odluku vlasnika.

### P1 – odgovori na upite
- Predložena migracija `20261209090000_case_replies.sql` NIJE primijenjena. Obavezna provjera grantova i odobrenje vlasnika prije primjene na zajedničku bazu.
- Dodani admin reply, privatni prikaz odgovora korisniku, obavijest na potvrđenu adresu vlasnika računa i zaštita od dvostrukog slanja. Dodani mock API testovi. Rumunjski zahtijeva provjeru izvornog govornika.
- API/UI testovi NIJE pokrenuto u ovom okruženju; git ls-remote vraća Could not resolve host: github.com. P1 UI end-to-end scenarij još treba dodati. Ne spajati na main ni koristiti za stvarne podatke prije testiranja i migracije.

### P1 fix – neovisna revizija
- Ispravljena suvišna zagrada u fake-supabase.js. Revizent je prije novih izmjena potvrdio 14/14 nakon ispravka; novi status test nije izvršen ovdje.
- Status odgovora je opcionalan u API-ju (validacija CASE_STATUSES), sprema se atomarno s odgovorom; admin bira status, zadano zatvoreno.
- Dodan mobilni P1 UI scenarij admin → korisnik i konfiguracija lokalnog testnog admina. UI test NIJE pokrenuto (CDN/browser nije dostupan). API test nakon novih izmjena NIJE pokrenut u ovom okruženju.
- P2 blokiran do odobrenja i primjene migracije te neovisne potvrde testova.

### P2.1
- Potvrde idu na potvrđeni račun; nepotvrđeni korisnik dobiva 403 email_unconfirmed za submit/order/payment. Admin isporuka provjerava vlasnika iz Autha. Dodan API test; NIJE pokrenut u ovom okruženju. Baza nije mijenjana.

### P2.2
- Provjera magic bytes, MIME-a, ekstenzije, base64 i duljine prije dekodiranja; samo PDF/JPEG/PNG. To nije antivirus niti potpuna validacija formata. Test dodan, NIJE pokrenut. Granica 3 MiB ostaje; Preview upload nije provjeren.

### P2.3
- Admin zahtijeva potvrđeni e-mail i aal2 nakon provjere JWT-a kod Supabase Autha. ADMIN_REQUIRE_MFA=0 samo izvan produkcije; test server koristi bypass. UI objašnjava MFA, bez TOTP toka: vlasnik mora osigurati stvarni aal2 login prije uporabe admina. Test dodan, NIJE pokrenut. Konfiguracija nije mijenjana.

### P2.4
- In-memory rolling limits per user: submit 5/h and 20/day, order POST 5/day, authorized admin 120/min (except me). Counts attempts, including retries/validation failures. Retry-After on 429. Not global across Vercel instances or cold starts; not a hard security boundary. Tests added, NIJE pokrenuto. No database or paid service changes.

### P2.5
- Uklonjen ownerMode i anonimni fallback iz submit; upis isključivo s tokenom korisnika. Test prije owners_and_orders migracije sada zahtijeva 502 bez upisa/datoteke/e-maila. Stari upiti bez vlasnika i dalje dostupni adminu; njihov reply test ostaje. Testovi NIJE pokrenuto. Bez promjena baze.

### P2.3b
- Minimalni TOTP enrollment i challenge/verify u admin prikazu koriste postojeći Supabase SDK; tajni ključ samo u React stanju, ne u storage/logovima. SDK po verify osvježava sesiju, nakon promjene tokena me se ponovno poziva. Backend aal2/ADMIN_REQUIRE_MFA netaknuti.
- Dodan test s fake MFA SDK-om i stvarnim admin handlerom. NIJE pokrenut u ovom okruženju. Stvarni TOTP i browser nisu provjereni. Ponavljanje prekinutog enrollmenta može zahtijevati čišćenje neprovjerenih faktora u Authu.

### P2.6
- Dodano pet sigurnosnih zaglavlja i robots.txt; noindex ukloniti tek pri lansiranju. Zakucane CDN verzije, React production build. SRI nije dodan jer nisu dohvaćene i provjerene stvarne datoteke; CSP odgođen zbog runtime Babel/Tailwind i inline skripti. Test konfiguracije dodan, NIJE pokrenut. CDN kompatibilnost, browser i Preview zaglavlja nisu provjereni. P3 nije započet.

### P3.0
- Predložena migracija server-only writes, NIJE primijenjena. Submit/orders upload i upis koriste service role, korisnički token samo za provjeru vlasništva. Service role mora biti postavljen i u Production prije eventualnog mergea. Uklonjeni detalji DB/storage grešaka iz logova. Mock testovi dodani, NIJE pokrenuto. Živa baza nije mijenjana.

### P3.0 fix
- Log navodi service ključ (ne vrijednost). Svaki upload upita dobiva jedinstven prefiks imena kako konkurentni 409 ne bi obrisao pobjednički dokument; briše se samo novoučitani objekt. Test dodan, nije pokrenut.

### P3.1
- Predložena migracija data_requests s RLS, parcijalnim unique indeksom, summary brojačima i orders FK SET NULL. Rollback samo prije anonimizacije. Fake simulira tablicu, Storage list/delete i Auth delete. Statički i izolacijski test dodani, NIJE pokrenuto. SQL nije izvršen niti provjeren na živoj bazi.

### P3.2–P3.6 (Claude, grana faza3-claude)
- Implementirano: export (`/api/account`), zahtjev za brisanje uz svježu prijavu (JWT iat ≤ 600 s), otkazivanje, status; admin: pregled/izvršenje/odbijanje zahtjeva (`data_request_*`), `legacy_cases`, `case_delete`, `retention_report`; brisanje redom storage → upiti → narudžbe (plaćene live se anonimiziraju, retain_until = paid_at + 10 god.) → Auth korisnik; nastavljivo nakon prekida. UI: "Moji podaci" (7 jezika) i admin tab "Podaci (GDPR)". Tekst privatnosti ažuriran u 7 jezika (i dalje nacrt za pravnu provjeru).
- Testirano: `node --test tests/api.test.js tests/templates.test.js` 35/35 na fake Supabaseu. UI provjeren lokalnim harnessom (React 19, stub Supabase/Tailwind), ne pravim CDN-om. NIJE provjereno: živa baza, SQL migracije, stvarni Supabase Auth/Storage, Resend, `tests/ui-check.js` s internetom.
- Otvorene odluke vlasnika: (1) interne bilješke (cases.notes, orders.admin_notes) nisu u exportu; (2) ACCOUNTING_RETENTION_YEARS=10: vlasnik je 2026-12-09 odlučio da ostaje 10 godina (knjigovođa nije posebno potvrdio, vlasnik prihvaća odluku); (3) `retentionDays` u site.config.js (null); (4) podaci voditelja obrade; (5) izvorni govornici za mk/ro/uk predloške e-pošte i tekst privatnosti (strukturno provjereno 2026-12-09: svih 695 ključeva postoji u sr/bs/mk/uk/en, nema neprevedenih tekstova osim namjerno čeških pravnih izraza; jezičnu kvalitetu još nije pregledao izvorni govornik).
- Pravila: korisnike NIKAD ne brisati ručno u Supabase dashboardu (koristiti data_request_execute); service role ključ mora postojati u Production prije merge; redoslijed migracija: P1 case_replies → server_only_writes → data_requests; nijedna nije primijenjena; CHECK s jsonb_path_exists prvo probati u `begin; … rollback;`.

### Stanje žive baze (provjereno samo čitanjem 2026-12-08)
- Primijenjene migracije: cases_and_documents, owners_and_orders, languages_seven i **cms_profiles_audit** (nije u repozitoriju; primijenjena 2026-12-08 16:12 UTC; dodala cms_items, content_overrides, site_settings, profiles, consents, case_messages, gdpr_requests, audit_log, notification_log, rate_limits i stupčana prava na cases/orders). Tko ju je primijenio nije potvrđeno; treba je dodati u repozitorij kao datoteku ili vratiti.
- Politike odgovaraju pretpostavkama migracija iz repozitorija (users insert own cases, users upload own documents postoje). P1 `grant select (reply, replied_at)` je kompatibilan sa stupčanim pravima.
- Tablice `case_messages`, `gdpr_requests`, `profiles.deletion_requested_at` postoje, ali kod ih ne koristi (osim što brisanje/export čiste `gdpr_requests`, `consents`, `notification_log`). Nova `data_requests` ostaje zasebna tablica.
- Brojke: 4 korisnika, 1 admin, 8 upita (7 bez vlasnika), 7 narudžbi (0 plaćenih live), 12 datoteka u pohrani.
