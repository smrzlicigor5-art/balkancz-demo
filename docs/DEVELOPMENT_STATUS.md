# BalkanCZ – status razvoja

Ažurirano: 14. 12. 2026. · osnova: `main` 59653df

Legenda: ✅ gotovo i testirano · 🟡 postoji djelomično · ⬜ nije započeto · ⛔ blokirano odlukom

| Faza | Status | Stanje i ograničenja |
|---|---|---|
| Faza A – katalog „Vize i boravak" | ✅ | 120 usluga, 10 kategorija, 7 jezika, bez plaćanja. Čeka pravnu provjeru i stručni pregled prijevoda (sr/bs izvedeni iz hr; mk/ro/uk nepregledani). |
| 1 – Češka verzija | ⬜ | `cs` ne postoji. Platforma ima 7 jezika. |
| 2 – Uloge i dozvole (RBAC) | 🟡 | **Na grani `faza2-rbac`, nije spojeno ni primijenjeno.** Gotovo i testirano (10 testova): migracija `20261214090000_rbac_roles.sql` (samo datoteka), `api/_rbac.js` (dozvole prema matrici, istek, MFA), `api/roles.js` (dodjela/opoziv samo SUPER_ADMIN uz MFA, zabrana samopodizanja, zadnji SUPER_ADMIN zaštićen, audit prije izmjene), `api/_audit.js`. **Nije gotovo:** `api/admin.js` i ostali endpointi još koriste samo `ADMIN_EMAILS`; RLS politike za predmete po ulogama i sučelje za upravljanje ulogama dolaze u fazama 3 i 7. Migracija čeka odobrenje primjene na bazu. |
| 3 – Upravljanje predmetima | 🟡 | `cases` + `case_messages` + odgovor admina. Nema životnog ciklusa, odgovorne osobe, povijesti statusa, rokova. |
| 4 – Online plaćanje | 🟡/⛔ | Samo demo na Previewu; produkcija odbija plaćanje. Nema pružatelja, webhookova ni povrata. Pružatelj i fakturiranje nisu odabrani. |
| 5 – Obračun udjela | ⬜/⛔ | Ne postoji. Pravila 50/25/25 su prijedlog; konačna pravila nisu odobrena. |
| 6 – Audit log i sigurnost | 🟡 | `audit_log` postoji i piše samo poslužitelj; nije otporan na izmjene. MFA za admina radi. Neovisna sigurnosna kopija nije riješena. |
| 7 – Administratorski prostori | 🟡 | Postoji jedan admin panel. Nema Partner/Collaborator/Client radnih prostora. |
| 8 – AI Workspace | ⬜/⛔ | Ne postoji. Trebaju ključevi, limit troškova i pravna osnova obrade. |
| 9 – AI Auditor | ⬜ | Ne postoji. |
| 10 – Dokumenti i pravila | 🟡 | `MASTER_PLAN.md`, `PERMISSIONS_MATRIX.md`, ovaj dokument napisani (prijedlog). |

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
