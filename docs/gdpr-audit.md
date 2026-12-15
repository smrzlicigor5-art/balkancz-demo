# Balkanis – GDPR audit stvarne implementacije (faza 10)

Datum: 15. 12. 2026. · Grana: `faza10-gdpr` · **Interni dokument. Nije pravno mišljenje.** Ne objavljivati (mapa `docs/` je isključena iz deploymenta, vidi točku 1).

## Oznake

- **[KOD]** potvrđeno čitanjem koda ili provjerom žive baze (samo metapodaci i brojači, bez čitanja osobnih podataka).
- **[ODLUKA]** treba odluku vlasnika (Igor).
- **[STRUČNJAK]** mora potvrditi odvjetnik, računovođa ili osoba za zaštitu podataka.
- **[NEPROVJ.]** nisam mogao provjeriti (npr. postavke u računima trećih strana).

Ništa u ovom auditu nije mijenjalo kod, bazu, autentifikaciju, cijene ni katalog. Jedina tehnička izmjena je `.vercelignore` (odobreno).

## 1. Zaštita interne dokumentacije (hitno)

| Provjera | Nalaz |
|---|---|
| Jesu li dokumenti dostupni preko produkcijskog URL-a | **Da [KOD, provjereno 15. 12.]**: `balkanis.eu/docs/MASTER_PLAN.md`, `PERMISSIONS_MATRIX.md`, `DEVELOPMENT_STATUS.md`, `PRAVNIK_UVJETI.md` vraćaju sadržaj (HTTP 200; `CZECH_LANGUAGE.md` nisam zasebno dohvatio, ali je u istoj mapi). Zaglavlje `noindex` ne sprječava pristup onome tko zna adresu. |
| Druge interne datoteke koje se poslužuju | **`MAKE_SETUP.md`** (200) – zastarjeli opis Make/OpenAI/Telegram/Gmail toka; kod ga više ne koristi (u `api/` nema `MAKE_*`). **`scripts/rebrand.js`** (200) – razvojna skripta. Vraćaju 404: `README.md`, `NASTAVAK.md`, `supabase/`. `tests/` i `supabase/` su u `.vercelignore`. |
| Javni GitHub repozitorij | **Repozitorij je javan** (`private: false`). Sadrži `docs/` na `main`, cijeli izvorni kod, migracije baze (sheme, RLS politike) i testove. Pretraga cijele povijesti nije našla API ključeve, tajne ni privatne ključeve; pronađena je samo e-mail adresa u `site.config.js` (demo kontakt, ionako na stranici). Grana `origin/redizajn` je također javna. |
| Stari deploymenti | Svaki stari deployment (20 u popisu) sadrži `docs/` kakav je tada bio. Zaštita projekta je „sve osim prilagođenih domena“ (Vercel Authentication), pa bi `*.vercel.app` adrese trebale tražiti prijavu u Vercel; ne mogu to provjeriti bez prijave, pa **[NEPROVJ.]**. Domena `balkancz-demo.vercel.app` je u popisu domena projekta; njezinu zaštitu nisam mogao potvrditi. |
| Utjecaj na funkcionalnost | **Nema.** Kod ne čita `docs/` (pretraga: samo komentari u `api/_rbac.js`, `_settlement.js`, `_qr.js`; `scripts/rebrand.js` čita `docs/MASTER_PLAN.md` samo ako postoji). Testovi prolaze (120/120 na hotfix grani). |

**Napravljeno:** grana `hotfix-vercelignore-docs` (od `main`, jedna linija `docs` u `.vercelignore`) i ista izmjena na `faza10-gdpr`. Dokumenti ostaju u repozitoriju.

**Prijedlozi koje nisam proveo [ODLUKA]:**

1. **Repozitorij učiniti privatnim** prije nego što se grane `faza9-pravni-audit` i `faza10-gdpr` ikad pošalju na GitHub. Inače bi pravni audit, pravilnik, dokument za odvjetnika i ovaj audit bili javni. (Radnja je tvoja u postavkama GitHuba; ne koristim je jer mijenja pristup.)
2. Dodati `MAKE_SETUP.md` i `scripts/` u `.vercelignore`, a `MAKE_SETUP.md` arhivirati ili obrisati iz repozitorija jer opisuje tok koji ne postoji.
3. Obrisati stare deploymente (ili provjeriti da su iza prijave), jer sadrže stare kopije `docs/`.
4. Nakon deploymenta potvrditi da `balkanis.eu/docs/...` vraća 404. **Ta potvrda još nije moguća** jer deploy nije objavljen bez tvog odobrenja.

## 2. Tok osobnih podataka (stvarno stanje)

```
Korisnik (preglednik)
  ├─ učitava skripte/fontove sa: Google Fonts (fonts.googleapis.com, gstatic), jsDelivr, unpkg, cdn.tailwindcss.com  [KOD: index.html]
  ├─ Supabase Auth (registracija, prijava, e-mail potvrda) ── e-mail putem Resend SMTP-a (postavljeno u Supabaseu) [KOD+dokumentacija]
  └─ Vercel (balkanis.eu, funkcije /api/* u regiji fra1)
        ├─ /api/submit  → Supabase REST `cases` (ime, e-mail, telefon, opis) + Storage `documents` (PDF/JPG/PNG ≤3 MB)
        ├─ /api/orders  → Supabase `orders` (naručeno objašnjenje; naplata isključena)
        ├─ /api/account → izvoz (JSON) i zahtjev za brisanje
        ├─ /api/admin   → admin pregled, potpisani URL dokumenta (600 s), brisanje, izvršenje brisanja
        └─ (isključeno/nekonfigurirano u produkciji) Resend API, Telegram, OpenAI chat, pružatelj plaćanja
Supabase (Frankfurt, eu-central-1): auth.users, public.* (22 tablice, sve s RLS), privatni bucket `documents`
```

Što je **aktivno u produkciji [KOD]**: Supabase (Auth, baza, spremište), Vercel (hosting i funkcije), Resend preko Supabase SMTP-a (potvrda računa). U Vercel produkciji postoje samo varijable `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` i `ADMIN_EMAILS`; nema `RESEND_API_KEY`, `MAIL_FROM`, `TELEGRAM_*`, `OPENAI_API_KEY`, pa te grane koda u produkciji ne šalju ništa. Chat je dodatno isključen u kodu (`features.chat: false`, `/api/chat` vraća 404). Naplata je `off` (provjereno na `balkanis.eu/api/config`).

## 3. Članak po članak

| Članak | Stanje | Nalaz | Oznaka |
|---|---|---|---|
| **5(1)(a) zakonitost, transparentnost** | Djelomično | Privatnost postoji na 8 jezika, ali `{controller}` i `{email}` su prazni dok se ne upišu podaci pružatelja; piše „Nacrt“. | [ODLUKA] [STRUČNJAK] |
| **5(1)(b) ograničenje svrhe** | Dobro | Obrazac i Privatnost vežu podatke uz odgovor na upit/narudžbu; nema marketinga ni analitike. U `localStorage` su samo jezik, „pending“ akcija bez osobnih podataka i sesija prijave. | [KOD] |
| **5(1)(c) smanjenje podataka** | Dobro | Ime, e-mail, telefon/WhatsApp, opis i dokument; Telegram/e-mail obavijesti (kad bi bili uključeni) nose samo broj upita, vrstu i jezik. Upozorenje korisniku da šalje samo potrebno postoji. | [KOD] |
| **5(1)(d) točnost** | Dobro | Korisnik vidi svoje podatke u računu; ispravak ide zahtjevom (nema sučelja za ispravak upita). | [KOD] |
| **5(1)(e) ograničenje pohrane** | **Nedostaje** | `retentionDays: null`, `retention` prazan. `retention_report` u adminu samo *izvještava* ako je rok postavljen; ništa se ne briše automatski. Na živoj bazi nema roka. | [KOD] [ODLUKA] |
| **5(1)(f) cjelovitost, povjerljivost** | Dobro uz nedostatke | RLS na svim tablicama, privatni bucket s MIME/veličinom, pisanje samo preko poslužitelja, MFA za admina, hash-lančani audit. Nedostaci: vidi točku 5. | [KOD] |
| **5(2) odgovornost** | Djelomično | Ovo je prvi skup evidencija (RoPA, retention, procesori); pristup admina dokumentima se ne bilježi. | [KOD] |
| **6 pravne osnove** | Navedene | Privatnost: 6(1)(b) račun/upit/narudžba, 6(1)(c) računovodstvo, 6(1)(f) sigurnost, 6(1)(a) samo za buduće svrhe. Potrebno stručno potvrditi osnovu za besplatno prvo objašnjenje (predugovorni odnos) i za čuvanje nakon završetka predmeta (rok obrane prava, 6(1)(f)). | [STRUČNJAK] |
| **7 uvjeti privole** | Nedostaje dokaz | Tablica `consents` postoji, **ima 0 redaka** i nijedan kod u nju ne upisuje [KOD, živa baza]. Dokaz je samo `cases.consent = true` + `created_at`; ne zna se koja je verzija teksta prihvaćena. | [KOD] |
| **8 djeca** | Djelomično | Račun je za osobe od 18 godina (Uvjeti 2); nije tehnički provjereno. Dokumenti roditelja mogu sadržavati podatke djece (usluge 48, 52, 53). Vidi točku 4. | [KOD] [STRUČNJAK] |
| **9 posebne kategorije** | **Rizik** | Dokumenti (dopisi, zdravstvene potvrde, boravišne kartice) mogu otkriti zdravlje, porijeklo, vjeru. Privatnost kaže da slanjem „i potvrdom u obrascu“ korisnik izričito pristaje, ali **tekst potvrde u obrascu (`form.consent`) ne spominje osjetljive podatke** i nema zasebnog okvira. Nema zapisa verzije privole. | [KOD] [STRUČNJAK] |
| **12–14 informiranje** | Djelomično | Privatnost pokriva svrhe, osnove, primatelje, prava, pritužbu ÚOOÚ. Nedostaje: identitet voditelja (prazno), rok čuvanja (prazno), izvor podataka o trećim osobama u dokumentima (čl. 14), popis CDN/font pružatelja (Google Fonts, jsDelivr, unpkg), konkretan mehanizam prijenosa u treće zemlje. Resend je naveden kao „ako je uključen“, a stvarno je aktivan (potvrda računa). | [KOD] |
| **15 pristup** | Dobro uz prazninu | Izvoz JSON (upiti, narudžbe, zahtjevi, privole, potpisani linkovi na dokumente 900 s). **Ne uključuje** interne bilješke (`cases.notes`, `orders.admin_notes`), poruke (`case_messages`), povijest statusa; naziv datoteke je još `balkancz-data.json`. | [KOD] [ODLUKA] |
| **16 ispravak** | Ručno | Zahtjev e-mailom; nema funkcije u računu. | [KOD] |
| **17 brisanje** | Dobro uz uvjete | Zahtjev u računu (traži svježu prijavu), rok 30 dana, **izvršava admin ručno**: brise datoteke, upite, `gdpr_requests`, `consents`, `notification_log`, narudžbe (plaćene „live“ narudžbe se anonimiziraju i čuvaju 10 godina), pa korisnika u Authu; idempotentno, s koracima i brojačima. Ne briše: sigurnosne kopije dobavljača, `audit_log` (nepromjenjiv lanac, sadrži `actor_email` osoblja), `data_requests` redak (anonimiziran `user_id`→NULL). | [KOD] |
| **18 ograničenje** | Ručno | Nema tehničke oznake „ograničena obrada“. | [KOD] |
| **19 obavijest primateljima** | Ručno | Nije relevantno dok nema partnera. | – |
| **20 prenosivost** | Dobro | JSON izvoz u strojno čitljivom obliku. | [KOD] |
| **21 prigovor** | Ručno | Zahtjev e-mailom. | – |
| **22 automatizirano odlučivanje** | Nema | Nema profiliranja ni automatiziranih odluka; AI chat isključen. | [KOD] |
| **25 ugrađena zaštita** | Dobro | Privatni bucket, RLS po korisniku, pisanje samo poslužitelj, minimalni podaci u obavijestima, bez analitike. Slabo: vanjski CDN-ovi bez SRI. | [KOD] |
| **28 izvršitelji** | **Nedostaje potvrda** | Nema dokaza prihvaćenih DPA-ova (Supabase, Vercel, Resend) niti ugovora sa suradnicima; vidi `processor-register.md`. | [NEPROVJ.] [ODLUKA] |
| **30 evidencija obrade** | Nova | Napisano u `record-of-processing-activities.md`; mora je potvrditi voditelj. | [ODLUKA] |
| **32 sigurnost** | Dobro uz nedostatke | Točka 5. | [KOD] |
| **33–34 povreda** | Nedostajao postupak | Napisan `data-breach-response.md`. ÚOOÚ: bez nepotrebnog odgađanja, ako je moguće u 72 sata (izvor: portal.gov.cz). | [ODLUKA] |
| **35 DPIA** | Nije provedena | Točka 6. | [STRUČNJAK] |
| **44–49 prijenosi** | **Neriješeno** | Točka 7. | [STRUČNJAK] |

## 4. Posebne teme

**Posebne kategorije (čl. 9).** Dopisi OAMP-a, zdravstveno osiguranje (VZP), zaposlenje i sl. mogu sadržavati zdravlje, vjeru, etničko porijeklo. Pravna osnova je izričita privola 9(2)(a). Trenutno: zaštitno upozorenje postoji u Privatnosti, ali ne i izričit okvir u obrascu ni zapis verzije. **Prijedlog (nije proveden):** u obrascu dodati rečenicu koja izričito spominje osjetljive podatke i zasebnu potvrdu pri prilaganju dokumenta; spremati u `consents` (`special_category`, verzija teksta) pri svakom slanju.

**Podaci djece.** Usluge: prijava novorođenčeta (48), trajni boravak maloljetnog djeteta (52, 53), obiteljske vize. Roditelj šalje podatke djeteta. Tehnička provjera dobi ne postoji (samo izjava u Uvjetima). Čl. 8 se ne primjenjuje izravno (račun je za punoljetne), ali dokumenti djece su osobni podaci osoba kojima se posebno štiti. **Prijedlog:** rečenica u Privatnosti da roditelj/skrbnik šalje podatke djeteta kao zakonski zastupnik, bez opisa zdravlja djeteta ako nije potrebno; minimizacija.

**Podaci trećih osoba u dokumentima.** Dopisi sadrže imena članova obitelji, poslodavaca, adrese. Korisnik je izvor; prema čl. 14(5)(b)/(a) obavijest tim osobama je vjerojatno nerazmjerna, ali **mora se navesti u Privatnosti** koje podatke i od koga primamo. [STRUČNJAK]

**Izvoz i brisanje.** Vidi čl. 15 i 17 gore. Tri otvorena pitanja: (1) interne bilješke i poruke u izvozu, (2) brisanje u sigurnosnim kopijama, (3) 10 godina čuvanja računovodstvenih podataka vrijedi samo za obveznike PDV-a (§ 35 zákona 235/2004; za ostale 5 godina po § 31 zákona 563/1991, rok koji još treba potvrditi računovođa).

**Pristup suradnika dokumentima [KOD].** `ADMIN_EMAILS` (dva računa; pretpostavljam da oba pripadaju vlasniku, potvrditi) imaju pristup administraciji uz obavezni MFA (`aal2`) u produkciji. Uloge partner/suradnik/vanjski stručnjak postoje u bazi, ali `api/work.js` suradniku vraća **samo** dodijeljene predmete bez imena, e-maila, telefona i dokumenata. Nema radnog prostora za klijenta niti puno sučelje za suradnike; MFA za partnera nema sučelje. Dakle, **suradnici trenutno ne vide osobne podatke**; ugovori i pravila (`collaborator-confidentiality.md`) potrebni su prije bilo kakvog proširenja.

**MFA, RBAC, RLS [KOD i živa baza].** RLS je uključen na svih 22 tablice u `public`; politike su samo `SELECT` za vlastite redove (`user_id = auth.uid()`), a pisanje je ograničeno na poslužitelj (service role). Bucket `documents`: `public = false`, limit 3 MB, samo PDF/JPG/PNG; politika čitanja samo za vlastiti prefiks `users/<uid>/`. Savjetnik Supabasea (security): 10 tablica s RLS bez politika (namjerno, samo poslužitelj), 5 funkcija bez fiksnog `search_path`, 2 `SECURITY DEFINER` okidačke funkcije izvršive kao RPC (`audit_log_chain`, `rbac_guard`), te **isključena zaštita od procurjelih lozinki**. Prijedlozi u točki 8.

**Sigurnosne kopije [NEPROVJ.].** Plan organizacije i postavke kopija (dnevne, PITR, rok) nisam mogao dohvatiti alatom. Privatnost obećava da kopije mogu postojati do isteka roka dobavljača, što je prihvatljivo samo ako je rok stvarno poznat. [ODLUKA]

**Evidencija pristupa.** `audit_log` je hash-lančan i nepromjenjiv (okidači zabranjuju UPDATE/DELETE/TRUNCATE; `verify_audit_chain`). Bilježe se promjene uloga, promjene faze predmeta, plaćanja, pregled dnevnika. **Ne bilježe se** radnje iz `api/admin.js`: pregled upita s imenima i e-mailovima, otvaranje dokumenta (potpisani URL 600 s), brisanje predmeta, izvršenje brisanja računa [KOD: u `admin.js` nema poziva `audit(...)`]. To je najvažnija praznina u odgovornosti (čl. 5(2), 32).

**Rokovi čuvanja i stvarno brisanje.** Vidi `data-retention-policy.md`. U kodu je jedino brisanje na zahtjev. Nema zakazanih poslova za istek.

## 5. Sigurnost (čl. 32) – ostalo

- **CDN-ovi bez SRI [KOD].** `index.html` učitava React, Babel, Tailwind, Lucide i `@supabase/supabase-js` s unpkg/jsDelivr/cdn.tailwindcss.com bez `integrity` atributa, uz fontove s Googlea. Kompromitacija CDN-a ili podmetnuta verzija mogla bi čitati sesije i podatke u obrascu; plus IP adresa odlazi tim pružateljima (Google Fonts je poznat kao sporan u EU praksi). **Prijedlog:** vlastiti hosting fontova i biblioteka ili zaključane verzije s SRI.
- **Ograničavanje zahtjeva.** `_rate.js` koristi memoriju procesa (serverless instance ne dijele stanje), tablica `rate_limits` postoji; ograničenje je slabo. P2.
- **Sesija** u `localStorage` (standardno za supabase-js); XSS rizik je ublažen time što se ne koristi `dangerouslySetInnerHTML` [NEPROVJ. – nisam skenirao].
- **Podaci u logovima.** Kod bilježi samo kodove grešaka; `_erase.js` ne piše osobne podatke [KOD].
- **Testni podaci u živoj bazi:** 9 upita, 7 narudžbi, 6 korisnika, 13 datoteka, 1 zahtjev za podacima, 10 audit zapisa. Brisanje samo uz tvoj izričit „ok“ (testni računi: `misterflik@…`, `nemamposla+probni1@…`; tuđe račune ne diram).

## 6. DPIA i DPO

- **DPO (čl. 37)** vjerojatno nije obavezan: nije tijelo vlasti, nema sustavnog praćenja u velikom opsegu, a obrada posebnih kategorija nije glavna djelatnost u velikom opsegu. Pri maloj skali nije očekivan. **[STRUČNJAK] da potvrdi**; ponoviti procjenu ako se broj korisnika znatno poveća.
- **DPIA (čl. 35)** nije provedena. Kriteriji koji upućuju na provjeru: osjetljivi podaci u dokumentima, ranjive osobe (stranci, mogući maloljetnici), pristup više osoba. ÚOOÚ objavljuje popis operacija koje podliježu DPIA i koje ne; **popis nisam mogao pročitati u cijelosti**. **Prijedlog:** napraviti kratak „DPIA screening“ (1 stranica) s odvjetnikom prije pokretanja; puni DPIA ako screening to traži ili prije proširenja na suradnike i AI.

## 7. Prijenosi izvan EGP-a (čl. 44–49)

EU lokacija poslužitelja **sama po sebi ne rješava** pitanje: Supabase, Vercel i Resend su američke tvrtke ili imaju američke podružnice; pristup podršci, upravljanje i podobrade mogu uključivati prijenos u SAD, a Google/CDN pružatelji primaju IP adresu posjetitelja. Potrebno za svaki: (1) potpisani DPA, (2) mehanizam prijenosa (odluka o primjerenosti/EU–SAD okvir ako je pružatelj certificiran, inače SCC-ovi uz procjenu učinka prijenosa), (3) popis podobrađivača. Ja **nisam provjeravao** certifikaciju ni sadržaj ugovora (računi trećih strana); sve je **[NEPROVJ.]** i **[STRUČNJAK]**. Privatnost već spominje SCC/okvir EU–SAD općenito; treba je preciznije napisati nakon provjere.

## 8. Konkretni rizici i prijedlozi (nisu provedeni)

| Br. | Rizik | Prijedlog | Razina |
|---|---|---|---|
| R1 | Interna dokumentacija javno poslužena; javni GitHub | `.vercelignore` (provedeno na grani, čeka deploy); repo privatan; arhivirati `MAKE_SETUP.md`; stari deploymenti | **P0** |
| R2 | Voditelj obrade i kontakt nisu upisani; `info@` ne prima poštu | Podaci pružatelja i radni `info@` (kanal za prava ispitanika) | **P0** |
| R3 | Rok čuvanja nije određen | Odluka prema `data-retention-policy.md`; upisati `retention` | **P0** |
| R4 | Privola za posebne kategorije nije izričita ni zabilježena | Tekst obrasca + zapis u `consents` (zahtjev za izmjenu koda, čeka odobrenje) | **P0** |
| R5 | Nema potvrđenih DPA-ova i mehanizama prijenosa | Prihvatiti DPA u računima, popuniti `processor-register.md`, pregled stručnjaka | **P0** |
| R6 | Privatnost: Resend „ako je uključen“ a aktivan; nema CDN/fontova; nema podataka trećih osoba | Dopuna teksta Privatnosti | **P0** (tekst) |
| R7 | Pristup admina podacima i dokumentima nije u dnevniku | Dodati zapis `audit(...)` u `admin.js` (pregled, dokument, brisanje, izvršenje) | P1 |
| R8 | Vanjski CDN-ovi/Google Fonts bez SRI | Vlastiti hosting ili SRI | P1 |
| R9 | Ugovori i pravila za suradnike | `collaborator-confidentiality.md`; MFA sučelje za partnere | P1 (prije pristupa) |
| R10 | DPIA screening nije obavljen | Screening s odvjetnikom | P1 |
| R11 | Sigurnosne kopije nepoznate | Provjeriti plan i rok u Supabaseu; uskladiti Privatnost | P1 |
| R12 | Test podaci u živoj bazi | Brisanje uz tvoj „ok“ | P1 |
| R13 | Izvoz bez bilješki/poruka; naziv `balkancz-data.json` | Odluka što ulazi u izvoz; preimenovati | P1 |
| R14 | Vercel Hobby (nekomercijalno) | Plan Pro ili druga platforma | P1 |
| R15 | Brisanje je ručno; nema roka-poslova | Zakazani izvještaj, a zatim po odobrenju automatizacija | P2 |
| R16 | Supabase savjetnik: zaštita od procurjelih lozinki isključena, 5 funkcija bez `search_path`, 2 `SECURITY DEFINER` izvršive | Prijedlog migracije; **čeka tvoj „da“**; leaked-password zaštita može ovisiti o planu [NEPROVJ.] | P2 |
| R17 | `audit_log.actor_email` ne može se izbrisati (nepromjenjiv lanac) | Rok čuvanja zapisa i pseudonimizacija (prijedlog arhitekture) | P2 |
| R18 | `rate_limits` u memoriji | Pohrana u bazi | P2 |
| R19 | Ispravak i ograničenje obrade nemaju funkciju | Ručni postupak u `data-subject-requests.md` | P2 |

## 9. Povezani dokumenti

`data-retention-policy.md`, `record-of-processing-activities.md`, `data-breach-response.md`, `data-subject-requests.md`, `collaborator-confidentiality.md`, `processor-register.md`, `consumer-rights-proposals.md`, `launch-checklist.md` (odjeljak D).
