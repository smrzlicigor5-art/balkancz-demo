# BalkanCZ – sigurnost

Stanje: 8. 12. 2026., grana `redizajn`.

## Tajne
- `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY` (i `TELEGRAM_BOT_TOKEN`) postoje samo u Vercel varijablama i čitaju se samo u `api/*.js`.
- Provjereno pretraživanjem izgrađenih datoteka (`app.js`, `admin.js`, `index.html`, `admin.html`, `site.config.js`, `i18n/*`, `templates.js`): nema ključeva. U `admin.js` se pojavljuju samo **nazivi** varijabli u porukama o grešci.
- `/api/config` vraća samo javni (anon/publishable) ključ i URL. Provjereno na Previewu.
- U repozitoriju je samo `.env.example`, bez vrijednosti.

## Ovlasti
- Administratorske ovlasti provjerava **poslužitelj** (`api/admin.js`) pri svakom pozivu: valjan Supabase token, potvrđen e-mail, adresa u `ADMIN_EMAILS` ili `profiles.role = 'admin'`, i `aal2` (TOTP) dok `ADMIN_REQUIRE_MFA` nije `0`. Frontend samo skriva gumbe.
- Korisnik ne može sam sebi dodijeliti ulogu: `profiles` nema politiku za pisanje. Provjereno u bazi (UPDATE kao `authenticated` mijenja 0 redaka).
- Administrator ne može sam sebi ukloniti ulogu. Brisanje korisnika traži potvrdu `OBRIŠI`.

## Baza (RLS) – provjereno upitima na stvarnoj bazi 8. 12. 2026.
| Provjera | Rezultat |
|---|---|
| anon čita `cases` | odbijeno (42501) |
| vlasnik čita `cases.notes` (interne bilješke) | odbijeno (42501) |
| vlasnik vidi svoje upite | da (1) |
| drugi korisnik vidi tuđe upite | 0 redaka |
| korisnik postavlja `role = 'admin'` | 0 redaka |
| anon upisuje u `cms_items` | odbijeno (42501) |
| anon čita `audit_log` | 0 redaka |
| korisnik poziva `hit_rate_limit` | odbijeno (42501) |

`audit_log`, `notification_log` i `rate_limits` nemaju politike namjerno (pristup samo preko poslužitelja). Supabase advisor to javlja kao INFO.

## Dokumenti
- Privatni bucket; putanja `user_id/…`. Pristup samo kroz poslužitelj, potpisanim poveznicama: 5 minuta za korisnika, 10 minuta za administratora.
- Prijenos: najviše 5 MB; dopušteni PDF, JPG i PNG; provjera stvarnog sadržaja (magic bytes), ne samo nastavka.
- Korisnik dobiva poveznicu samo za dokument svojeg upita ili poruke.

## Ulazni podaci, XSS, CSRF, spam
- React escapira sav tekst; CMS sadržaj se sprema kao čisti tekst (`cleanContent`), poveznice moraju biti `https://`. Nema `dangerouslySetInnerHTML` za korisnički sadržaj.
- Zaglavlja: CSP (`default-src 'self'`, skripte samo s vlastite domene, unpkg i jsdelivr), `frame-ancestors 'none'`, `X-Frame-Options DENY`, `nosniff`, HSTS, `Referrer-Policy`, `Permissions-Policy`. Provjereno na Previewu.
- CSRF: API koristi `Authorization: Bearer` token (ne kolačiće), pa ga strana stranica ne može poslati u ime korisnika.
- Spam: honeypot polje, ograničenje 5 upita / 10 min i 20 / dan po korisniku, ograničenje poruka i testnih e-mailova.
- Validacija na poslužitelju: duljine polja, e-mail, telefon, jezik, status, ključevi postavki (bijela lista).

## E-mail
- Testni način: poruke idu samo na `MAIL_TEST_RECIPIENT`. Bez nje se ne šalje ništa.
- E-mailovi ne sadrže opis upita, dokumente ni odgovor, samo obavijest i poveznicu na račun.

## GDPR
- Privole se bilježe s verzijom i vremenom (registracija: uvjeti i privatnost; upit: obrada dokumenata i po potrebi posebne kategorije podataka).
- Korisnik sam izvozi svoje podatke (JSON) i šalje zahtjev za brisanje; administrator ga izvršava u kartici Korisnici.
- Audit log bilježi sve administratorske radnje.
- Čuvanje: alat briše dokumente zatvorenih upita starijih od zadanog roka. **Rok mora odrediti vlasnik.**

## Preostali rizici
1. **Leaked password protection** je isključena (Supabase, dostupno na plaćenom planu).
2. Supabase **Site URL je `localhost`**, pa poveznice za potvrdu e-maila ne vode na portal dok se ne promijeni.
3. Ograničenje brzine **propušta zahtjev** ako baza ne odgovori (namjerno, da kvar ne blokira korisnike).
4. `lucide@latest` i `supabase-js@2` učitavaju se s CDN-a bez fiksne verzije i SRI. Prije produkcije zaključati verziju.
5. CSP dopušta `style-src 'unsafe-inline'` (potrebno zbog inline stilova).
6. Nema antivirusnog skeniranja dokumenata.
7. Stari testni podaci (8 upita, 7 narudžbi) su u bazi. Nisu obrisani jer brisanje nije odobreno.
8. Politika privatnosti, uvjeti i predlošci dokumenata **nisu pravno provjereni**.
9. Admin 2FA ovisi o tome da se TOTP prijavi pri prvom ulasku. Nema rezervnih kodova; oporavak ide preko Supabase dashboarda.
