# Balkanis – glavni razvojni plan

Verzija 1 · 14. 12. 2026. · stanje analizirano na `main` (59653df) · status: **prijedlog, čeka odobrenje vlasnika**

Ovaj plan pretvara master plan vlasnika (10 faza) u redoslijed koji se može sigurno izvesti na postojećem kodu. Ništa se ne primjenjuje na produkcijsku bazu niti na produkciju bez zasebnog odobrenja. Sve migracije pripremaju se kao datoteke u `supabase/migrations/` i **ne izvršavaju se** dok vlasnik ne odobri.

## 1. Što već postoji (analiza)

| Područje | Stanje |
|---|---|
| Stack | Jedna `index.html` (React/Babel/Tailwind preko CDN-a, ~1450 redaka), Vercel serverless `/api/*` (13 endpointa), Supabase Auth/REST/Storage, Resend za e-mail. |
| Jezici | 7: sr, bs, hr, mk, ro, uk, en (HR/RO u `index.html`, ostali u `i18n/*.js`, po 695 ključeva). U bazi i dalje postoji naslijeđena oznaka `exyu`. **Češki (`cs`) ne postoji.** |
| Prijava i uloge | Supabase Auth. „Admin" je trenutno popis e-mailova u varijabli okoline `ADMIN_EMAILS` + obavezan MFA (`aal2`) na produkciji. `profiles.role` ('user','admin') postoji, ali se **ne koristi** za autorizaciju. Nema uloga partner/suradnik/vanjski stručnjak. |
| Predmeti | Tablica `cases` (upiti, status `novo`…, `reply`), `case_messages` (autor admin/user). Nema životnog ciklusa, odgovorne osobe, rokova ni povijesti statusa. |
| Narudžbe/plaćanje | `orders` (usluge `payslip`,`contract`; statusi `ceka_placanje…otkazano`), DB-ograničenja protiv „plaćeno bez uplate". Plaćanje je samo **demo** (`DEMO_PAYMENTS=1` i samo na Vercel Previewu); na produkciji `/api/order-pay` uvijek odbija. Cijene se računaju na poslužitelju iz `site.config.js`. Nema pružatelja plaćanja, webhookova ni provizija. |
| Audit | `audit_log` i `notification_log` postoje (RLS uključen, pisanje samo poslužitelj). Nije dokazivo nepromjenjiv (nema zabrane UPDATE/DELETE okidačem). |
| GDPR | `consents`, `gdpr_requests`, `data_requests`, izvoz i brisanje podataka (`api/_erase.js`), retencija računovodstvenih podataka odlučena. |
| Sigurnost | RLS na svim tablicama, pisanje samo preko poslužitelja (migracija `server_only_writes`), rate-limit, MFA za admina. |
| Katalog usluga | Faza A: 120 usluga, `catalog.js`, bez plaćanja (gumb vodi na postojeći upit). |
| Testovi | `node --test`: 42 prolaze (API 34, predlošci, katalog). Playwright UI: 54 testa + nove provjere kataloga (pokreće ih vlasnik lokalno). |

## 2. Odstupanja master plana od ranijih odluka (traže odluku)

1. **Jezične oznake.** Plan traži `exyu`, `ro`, `cs`. Platforma već ima 7 jezika; predlažem zadržati njih i **dodati `cs` kao osmi**, a `exyu` ostaviti samo kao naslijeđenu vrijednost u starim zapisima.
2. **Troškovi.** Ranije odluke: bez plaćenih usluga i bez domene. Plan traži pružatelja plaćanja (Stripe Connect/GoPay/Comgate) i AI API-je (OpenAI/Anthropic) – to su troškovi. Dok vlasnik ne odluči, gradi se samo **testni način rada**.
3. **E-mail za registraciju.** Supabase zadani SMTP isporučuje samo članovima tima. Bez domene i SMTP-a klijenti se ne mogu potvrditi, pa **Client Portal i plaćanje ne mogu u javni rad** (cilj 23. 12.).
4. **Raspodjela 50/25/25.** Plan je označava kao prijedlog. Postoci se grade kao konfigurabilni i verzionirani; konačna pravila (odbitak troškova, fakturiranje, isplate, porezni tretman) traže računovođu i dogovor partnera.
5. **Zaštita podataka.** Pristup osobnim podacima za partnere, suradnike i vanjske stručnjake te slanje podataka AI davateljima (obrada u trećim zemljama) traži zapisnik obrade, ugovore o obradi i podatke voditelja obrade. Dok to nije riješeno, AI Workspace ne dobiva osobne podatke klijenata.

## 3. Redoslijed izvođenja

Svaka faza ide na zasebnu granu `faza-N-…`, s testovima (uključujući negativne scenarije), bez spajanja u `main` i bez deploya bez odobrenja.

| Red | Faza | Što se gradi sigurno | Ovisi o odluci / blokada |
|---|---|---|---|
| 0 | **10 – dokumenti i pravila** | Ovaj dokument, `PERMISSIONS_MATRIX.md`, `DEVELOPMENT_STATUS.md` | – |
| 1 | **2 – RBAC** | Tablice uloga i dodjela, funkcija provjere na poslužitelju, RLS politike, zabrana samostalnog podizanja ovlasti; `ADMIN_EMAILS` ostaje kao „početni Super Admin" (Igor) | Migracija čeka odobrenje |
| 2 | **3 – Predmeti** | Životni ciklus (11 statusa), povijest statusa, odgovorna osoba, rokovi, zasebno stanje plaćanja; prijelazi samo kroz poslužitelj | Migracija čeka odobrenje |
| 3 | **6 – Audit log** | Zapis u svakoj osjetljivoj radnji, okidači koji zabranjuju UPDATE/DELETE, lanac hash-eva za otkrivanje izmjena, bez tajni u zapisima | Neovisna sigurnosna kopija = odluka o lokaciji |
| 4 | **4 – Payment Engine** | Sučelje pružatelja, testni pružatelj, provjera potpisa webhooka, idempotencija, zaključavanje cijene/valute, povrati; **stvarna naplata isključena** | Odabir pružatelja i model fakturiranja |
| 5 | **5 – Obračun udjela** | Iznosi u najmanjim jedinicama (cijeli brojevi), verzionirana pravila, obračun, korekcije/storna, izvoz CSV, mjesečni obračuni | Konačna pravila odbitaka i isplata |
| 6 | **9 – AI Auditor** | Deterministička pravila (završeno bez naplate, promjene cijena, nepodudaranja, rokovi…) s upozorenjima; bez AI analize | – |
| 7 | **7 – Radni prostori** | Command Center, Partner, Collaborator, Client Portal (nakon faza 2–5) | Client Portal javno tek uz rješen e-mail |
| 8 | **1 – Češka verzija** | `cs` u svim datotekama, e-mailovi, hreflang/SEO, provjera cjelovitosti | Stručni pregled češkog (native) prije objave |
| 9 | **8 – AI Workspace** | Samo skelet i evidencija potrošnje; **bez ključeva i bez osobnih podataka** dok se ne riješe troškovi i zaštita podataka | API ključevi, limiti troškova, pravna osnova |

Češka verzija je neovisna i može ići ranije ako vlasnik želi cs prije 23. 12.; stavljena je kasnije jer je najveća količina prevođenja (≈700 ključeva) i traži stručni pregled.

## 4. Načela provedbe

- Sve dozvole na tri razine: API (poslužitelj), Supabase RLS i sučelje (samo prikaz). Sučelje nikad nije jedina kontrola.
- Nema samostalnog povećanja ovlasti: uloge mijenja samo Super Admin, uz MFA i zapis u audit log; zadnjeg Super Admina nije moguće ukloniti.
- Novac isključivo u cijelim brojevima (haléře/cent), valuta i cijena zaključani u narudžbi.
- Administrator ne može ručno označiti narudžbu plaćenom; „plaćeno" proizlazi iz potvrde pružatelja.
- Ne koristiti stvarne osobne podatke u testovima. Bez novih biblioteka bez opravdanja.
- Neimplementirano se ne prikazuje kao gotovo (vidi `DEVELOPMENT_STATUS.md`).
- Svaka faza završava izvještajem: promjene, ograničenja, rezultati testova, što čeka odobrenje.

## 5. Popis odluka koje čekaju vlasnika

1. Odobrenje redoslijeda iz točke 3 (posebno: `cs` prije ili poslije faza 2–6).
2. Dodavanje `cs` kao osmog jezika (uz zadržavanje postojećih 7).
3. Rješenje e-pošte za registraciju (domena + SMTP) – preduvjet javnog Client Portala.
4. Pružatelj plaćanja i model fakturiranja (Stripe Connect / GoPay / Comgate).
5. Pravila raspodjele i odbitaka, porezni tretman, ugovor s partnerom i suradnicima (računovođa/pravnik).
6. AI: dopuštenje za troškove API-ja, mjesečni limit, pravila o osobnim podacima.
7. Primjena svake migracije na produkcijsku bazu (zasebno, po fazi).
