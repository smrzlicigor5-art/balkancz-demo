# BalkanCZ – izvještaj o testiranju

Datum: 8. 12. 2026. Grana `redizajn`, Preview `balkancz-demo-lb4haievl-smrzla-art.vercel.app`.

Oznake:
- **DA** – test stvarno izvršen i prošao.
- **DJELOMIČNO** – izvršen dio (npr. automatski test s lažnom bazom ili lokalni preglednik), ne cijeli tok uživo.
- **NE** – nije izvršen; razlog je naveden.

Načini testiranja:
- `npm test`: 22 automatska testa poslužitelja s lažnim Supabaseom (`tests/fake-supabase.js`): **22 prošlo, 0 palo**.
- Lokalni preglednik (Playwright) sa stvarnim CSP zaglavljima i lažnim Supabaseom/API-jem.
- SQL provjere RLS-a na stvarnoj bazi (u transakciji koja se poništava, bez promjene podataka).
- HTTP provjere stvarnog Previewa.

| # | Scenarij | Rezultat | Kako / zašto ne |
|---|---|---|---|
| 1 | Registracija novog korisnika | NE | Supabase Site URL je `localhost`, a bez domene Resend dostavlja samo vlasniku računa. Nije stvaran testni račun da se ne stvaraju podaci bez dogovora. |
| 2 | Potvrda e-maila | NE | Isto kao 1. Predlošci su pripremljeni, ali nisu zalijepljeni u Supabase. |
| 3 | Prijava i odjava | DJELOMIČNO | Lokalni preglednik (admin prijava s lažnim Supabaseom). Uživo nije testirano bez lozinke korisnika. |
| 4 | Zaboravljena lozinka | NE | Ovisi o Supabase e-mailu (vidi 1). |
| 5 | Profil i promjena jezika | DJELOMIČNO | `npm test` (account: profile, update_profile). Prikaz u lokalnom pregledniku. |
| 6 | Slanje upita s dokumentom | DJELOMIČNO | `npm test` (submit: vlasnik, privola, ograničenje, magic bytes). Nije poslan stvaran upit na Previewu. |
| 7 | Neispravan dokument (lažni PDF) odbijen | DA | `npm test` (upload magic bytes). |
| 8 | Ograničenje broja upita (spam) | DA | `npm test` (submit rate limit). Funkcija u bazi postoji i nedostupna je korisnicima (SQL). |
| 9 | Korisnik vidi samo svoje upite | DA | SQL na stvarnoj bazi: drugi korisnik 0 redaka, vlasnik 1. |
| 10 | Korisnik ne vidi interne bilješke | DA | SQL na stvarnoj bazi: odbijeno (42501). |
| 11 | Korisnik se ne može učiniti administratorom | DA | SQL: 0 redaka; poslužitelj ne prima `role` u update_profile (`npm test`). |
| 12 | Admin pristup bez prijave odbijen | DJELOMIČNO | `npm test` (401/403, samo potvrđeni e-mailovi iz ADMIN_EMAILS). Na Previewu: GET `/api/admin` odbijen (405, bez podataka). POST bez tokena na Previewu nije bilo moguće poslati iz radnog okruženja. |
| 13 | Admin 2FA obavezna | DJELOMIČNO | `npm test` (bez aal2 → odbijeno) i lokalni preglednik (prijava TOTP-a, kriva šifra odbijena). Uživo s pravim TOTP-om nije testirano. |
| 14 | Admin odgovara, mijenja status, traži dokumente | DJELOMIČNO | `npm test` + lokalni preglednik. Korisnik vidi odgovor i obavijest (lokalno). |
| 15 | Korisnik dodaje dokument nakon zahtjeva | DJELOMIČNO | `npm test` (case_message). |
| 16 | CMS: skica skrivena, objava vidljiva | DJELOMIČNO | `npm test` + lokalni preglednik. Uživo `/api/content` vraća praznu listu (ispravno, ništa nije objavljeno). |
| 17 | Uređivanje prijevoda i početne | DJELOMIČNO | Lokalni preglednik (h1 promijenjen preko override-a). |
| 18 | E-mail u testnom načinu samo na testnu adresu | DJELOMIČNO | `npm test`. Stvarno slanje nije moguće jer `RESEND_API_KEY` i `MAIL_TEST_RECIPIENT` nisu postavljeni. |
| 19 | GDPR izvoz i zahtjev za brisanje; brisanje korisnika | DJELOMIČNO | `npm test` (export bez putanja, delete_request; user_delete s potvrdom). Na stvarnoj bazi nije ništa brisano. |
| 20 | Sigurnosna zaglavlja, noindex, tajne nisu u frontendu | DA | Preview: CSP, X-Frame-Options, HSTS, nosniff, X-Robots-Tag noindex na `/`, `/admin`, `/api/*`; `/api/config` vraća samo anon ključ; pretraga izgrađenih datoteka bez ključeva. |

Dodatno:
- 13 predložaka dokumenata: `npm test` (templates) i ispis u PDF u lokalnom pregledniku.
- 7 jezika i zastavice: lokalni preglednik, snimke 1440 px i mobitel.
- Migracija: brojevi zapisa nakon migracije isti (8 upita, 7 narudžbi, 4 profila).

## Što treba ručno testirati nakon konfiguracije
1. Postaviti `RESEND_API_KEY` i `MAIL_TEST_RECIPIENT` → /admin → E-mail → testna poruka.
2. Postaviti Site URL i predloške u Supabaseu → registracija testnim e-mailom vlasnika Resend računa → potvrda → prijava.
3. Prva prijava u /admin → prijava TOTP-a → odgovor na testni upit → provjera e-maila.
