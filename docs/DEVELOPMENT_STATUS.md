# Balkanis – status razvoja

Ažurirano: 15. 12. 2026. · osnova: `main` (objavljeno na https://balkanis.eu) · ime brenda: Balkanis (prije BalkanCZ)

Legenda: ✅ gotovo i testirano · 🟡 postoji djelomično · ⬜ nije započeto · ⛔ blokirano odlukom

| Faza | Status | Stanje i ograničenja |
|---|---|---|
| A – katalog „Vize i boravak" | ✅ | 120 usluga, 10 kategorija, bez plaćanja. Čeka pravnu provjeru. |
| 1 – Jezici | ✅ | 8 jezika (hr, sr, bs, mk, ro, uk, cs, en). Hrvatski je izvornik. Nove točke uvjeta 11–13 i izmjene točaka 2, 4, 6, 8, 10 prevedene su samo na sr; ostalo čeka potvrdu pravnika. |
| 2 – Uloge i dozvole (RBAC) | ✅ | Spojeno i primijenjeno. Uloge u `public.user_roles`; admin preko `ADMIN_EMAILS` + MFA (aal2) u produkciji. |
| 3 – Upravljanje predmetima | ✅ | Spojeno i primijenjeno: faze predmeta (`case_lifecycle`), dodjela predmeta suradnicima. |
| 4 – Online plaćanje | 🟡/⛔ | **U kodu i bazi, isključeno u produkciji (samo testni način).** Pružatelj plaćanja nije odabran. Tablice `payments`, `refunds`. |
| 4b – Plaćanje bankovnim QR-om | 🟡/⛔ | U kodu i bazi (`variable_symbol`, provider `qr_bank`). Zahtijeva IBAN, koji vlasnik sam upisuje. Isključeno u produkciji. |
| 5 – Obračun udjela | 🟡/⛔ | Tablice i računski modul primijenjeni. Pravila raspodjele (50/50, 50/25/25) su **prijedlog, nisu odobrena**. Nema API-ja za isplate. |
| 6 – Audit log i sigurnost | ✅ | Hash-lančani dnevnik, zabrana izmjene i brisanja, provjera lanca (`verify_audit_chain`) i pregled u adminu (kartica Dnevnik). |
| 7 – Radni prostori | 🟡 | Admin panel, „Moj rad" za partnera/suradnika/vanjskog stručnjaka (promjena faze, povijest). Nema radnog prostora za klijenta; odgovori klijentu i dokumenti u „Moj rad" još ne postoje. Partner MFA: upis postoji, ali nema interaktivnog sučelja. |
| 8 – AI Workspace | ⬜/⛔ | Ne postoji. Trebaju ključevi, limit troškova i pravna osnova obrade. AI chat je isključen (`features.chat: false`). |
| 9 – AI Auditor | ⬜ | Ne postoji. |
| 10 – Dokumenti i pravila | 🟡 | `MASTER_PLAN.md`, `PERMISSIONS_MATRIX.md`, `PRAVNIK_UVJETI.md`, ovaj dokument. |

## Infrastruktura

- Domena `balkanis.eu` (WEDOS DNS) vezana na Vercel; `www` preusmjerava na `balkanis.eu`. Stara adresa `balkancz-demo.vercel.app` i dalje radi.
- E-mail: Resend (domena `balkanis.eu` verificirana) preko Supabase SMTP-a, pošiljatelj `no-reply@balkanis.eu`. Registracija i potvrda provjereni s Proton i Gmail adresama.
- Primanje pošte na `info@balkanis.eu`: **nije postavljeno** (plan: WEDOS preusmjeravanje na Proton).
- Vercel Hobby: ograničenje od **12 serverskih funkcija**. Nove krajnje točke moraju se spojiti u postojeće datoteke (`?op=` / `?view=` + `vercel.json` rewrites); test provjerava ≤ 12. Hobby plan je samo za nekomercijalnu upotrebu — prije uključivanja naplate treba odluka o Pro planu ili selidbi.
- Supabase Site URL: `https://balkanis.eu`.

## Testovi

- `node --test tests/*.test.js`: 120 testova prolazi.
- Playwright UI (`tests/ui-check.js`): pokreće vlasnik lokalno; nakon promjene imena i uvjeta **nije pokrenut**.

## Preostalo prije javnog pokretanja (cilj 23. 12. 2026.)

1. Pravni pregled uvjeta korištenja i politike privatnosti (popis pitanja: `docs/PRAVNIK_UVJETI.md`).
2. Vlasnik upisuje podatke pružatelja (ime/naziv, IČO, adresa) i rok čuvanja dokumenata u `site.config.js`.
3. Prijevodi izmijenjenih točaka uvjeta na ostale jezike, nakon potvrde pravnika.
4. E-mail `info@balkanis.eu` (preusmjeravanje).
5. Odluka o Vercel Pro prije uključivanja naplate.
6. Pokrenuti `tests/ui-check.js`; očistiti probne račune.
7. Na dan pokretanja ukloniti `noindex`.

## Blokade koje čekaju vlasnika

1. Odabir pružatelja plaćanja i model fakturiranja; IBAN za QR.
2. Pravila raspodjele, odbitaka i isplata (računovođa/pravnik) i ugovori s partnerom/suradnicima.
3. Troškovi i pravila za AI API-je; osobni podaci prema AI davateljima.
4. Pravna provjera usluga i politika privatnosti prije javne objave.
5. Odobrenje svake migracije prije primjene na produkcijsku bazu.

## Pravila rada

Zasebna grana po zadatku · migracije samo kao datoteke do odobrenja · bez deploya i spajanja u `main` bez odobrenja · bez stvarnih osobnih podataka u testovima · plaćanja u produkciji ostaju isključena
