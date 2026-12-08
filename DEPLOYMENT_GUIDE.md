# BalkanCZ – postavljanje i objava

## 1. Struktura

| Dio | Gdje |
|---|---|
| Javni portal | `index.html` + `app.js` (izgrađeno iz `src/app.jsx`) + `styles.css` |
| Administracija | `/admin` → `admin.html` + `admin.js` (iz `src/admin.jsx`) |
| Prijevodi | `i18n/*.js` (sr, bs, mk, uk, en; hr i ro su izvorni tekstovi za uređivač) + izmjene u bazi (`content_overrides`) |
| Predlošci dokumenata | `templates.js` |
| Poslužitelj | `api/*.js` (Vercel funkcije, Node). Datoteke s `_` su pomoćne i nisu zasebni endpointi. |
| Baza | Supabase projekt `lfaittpjeirenirjeuph` (EU, Frankfurt); migracije u `supabase/migrations` |

## 2. Izgradnja nakon promjene koda

```bash
npm install            # jednom (esbuild, react, tailwindcss)
npm run build:assets   # gradi app.js, admin.js i styles.css
node scripts/export-content.js   # samo ako je promijenjen tekst u src/app.jsx (osvježava i18n/hr.js i ro.js)
npm test               # testovi poslužitelja i predložaka
```
Izgrađene datoteke se spremaju u repozitorij. Vercel ih poslužuje kakve jesu i ne pokreće izgradnju.

## 3. Varijable okruženja (Vercel → Project → Settings → Environment Variables)

Popis je u `.env.example`. Tajne vrijednosti (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) označi kao **Sensitive** i nikad ih ne upisuj u kod ili razgovor.

Trenutno stanje (8. 12. 2026.):

| Varijabla | Postavljena | Okruženje |
|---|---|---|
| SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY | da | sva |
| SUPABASE_SERVICE_ROLE_KEY | da | Preview, grana `redizajn` |
| ADMIN_EMAILS | da | Preview, grana `redizajn` |
| DEMO_PAYMENTS | da | Preview |
| RESEND_API_KEY, MAIL_TEST_RECIPIENT | **ne** | vidi odjeljak 4 |

Ako se razvoj seli na drugu granu, varijable vezane uz granu `redizajn` treba dodati i za tu granu.

## 4. E-mail (Resend) – razvojni način

Ograničenje Resenda bez vlastite domene: pošiljatelj smije biti samo `onboarding@resend.dev` i poruke stižu **samo na e-mail kojim je otvoren Resend račun**. Zato portal na Previewu radi u **testnom načinu**: sve poruke idu samo na `MAIL_TEST_RECIPIENT`, s oznakom `[TEST]` u naslovu.

1. **Ključ:** resend.com → API Keys → *Create API Key* → Permission: *Sending access* → kopiraj ključ.
2. **Unos:** Vercel → Project → Settings → Environment Variables:
   - `RESEND_API_KEY` = ključ (Sensitive; okruženje Preview),
   - `MAIL_TEST_RECIPIENT` = e-mail tvog Resend računa,
   - `MAIL_FROM` = `BalkanCZ <onboarding@resend.dev>`,
   - `MAIL_MODE` = `test`.
3. Napravi novi deployment (Deployments → zadnji → *Redeploy*) jer se varijable čitaju pri pokretanju.
4. **Provjera:** /admin → E-mail → *Pošalji testnu poruku*. Poruka stiže na testnu adresu, a u popisu piše „poslano na testnu adresu”.

Portal šalje: dobrodošlicu (prvi ulazak nakon potvrde e-maila), potvrdu zaprimljenog upita, obavijest administratoru o novom upitu i dopuni, promjenu statusa, novi odgovor, zahtjev za dodatnu dokumentaciju, potvrdu narudžbe i isporuku objašnjenja. Svaka poruka ide na jeziku korisnika (7 jezika), bez opisa i dokumenata.

## 5. Potvrda registracije i nova lozinka (Supabase Auth)

E-mailove za potvrdu registracije i za novu lozinku šalje **Supabase**, ne portal. Potvrda se ne zaobilazi i ne simulira.

1. **Site URL i Redirect URLs:** Supabase → Authentication → URL Configuration:
   - Site URL: adresa portala (sada Preview adresa grane, kasnije `https://balkancz.eu`).
   - Redirect URLs: dodaj `https://*-smrzla-art.vercel.app/**` (Preview) i kasnije `https://balkancz.eu/**`.
   - **Sada je Site URL još `http://localhost:3000`, pa poveznice u e-mailu za potvrdu ne vode na portal. Ovo treba promijeniti.**
2. **Predlošci na 7 jezika:** Supabase → Authentication → Emails → Templates:
   - *Confirm signup*: sadržaj iz `supabase/email-templates/confirm-signup.html`, naslov iz `SUBJECTS.txt`.
   - *Reset password*: `reset-password.html`, naslov iz `SUBJECTS.txt`.
   - Jezik dolazi iz `user_metadata.language` koji portal šalje kod registracije.
3. **SMTP:** zadani Supabase SMTP šalje samo članovima tima i ima malo ograničenje. Za druge korisnike: Supabase → Authentication → Emails → SMTP Settings → *Enable custom SMTP*:
   - Host `smtp.resend.com`, Port `465`, Username `resend`, Password = Resend API ključ.
   - Sender `onboarding@resend.dev` (bez domene; tada isporuka ide samo na vlasnika Resend računa) ili `noreply@balkancz.eu` nakon verifikacije domene.
   - **Bez vlastite domene stvarni korisnici neće dobiti e-mail za potvrdu.** To je ograničenje Resenda, ne portala.
4. **Provjera:** registriraj se testnim e-mailom vlasnika Resend računa, otvori e-mail, klikni poveznicu, prijavi se.
5. **Dvofaktorska prijava (TOTP):** Supabase → Authentication → Multi-Factor: TOTP mora biti uključen (u novim projektima je uključen). Administracija ga zahtijeva.
6. **Preporuka:** Authentication → Providers → Email → *Secure email change* uključeno. *Leaked password protection* je dostupna samo na plaćenom planu.

## 6. Produkcija i domena balkancz.eu (tek uz tvoje odobrenje)

1. Kupi domenu kod registrara po izboru (ne radi se automatski).
2. Vercel → Project → Settings → Domains → *Add* `balkancz.eu` i `www.balkancz.eu` → upiši DNS zapise koje Vercel prikaže kod registrara.
3. Resend → Domains → *Add Domain* `balkancz.eu` → upiši DNS zapise (SPF, DKIM, po potrebi DMARC) → *Verify*.
4. Vercel varijable za **Production**: sve iz `.env.example`; `MAIL_MODE=live`, `MAIL_FROM=BalkanCZ <noreply@balkancz.eu>`, `SITE_URL=https://balkancz.eu`, `ADMIN_REQUIRE_MFA=1`; **ne** postavljaj `DEMO_PAYMENTS`.
5. Supabase: Site URL `https://balkancz.eu`, custom SMTP pošiljatelj `noreply@balkancz.eu`.
6. Ukloni `noindex`: `robots.txt` (Allow), meta `robots` u `index.html` i zaglavlje `X-Robots-Tag` u `vercel.json`. Samo kad je sve iz `PRODUCTION_CHECKLIST.md` riješeno.
7. Spoji `redizajn` u `main` (uz tvoje odobrenje) → Vercel radi Production deployment.

## 7. Povratak na prethodnu verziju

- Kod: grana `stabilno-2026-12-08` (commit 855ac7b) je stanje prije završne faze; Vercel → Deployments → stariji deployment → *Promote/Redeploy*.
- Baza: `supabase/migrations/20261208100000_cms_profiles_audit.down.sql` (prije pokretanja izvezi nove tablice).
