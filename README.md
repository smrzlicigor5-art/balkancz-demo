# BalkanCZ Asistent / Asistenta.ro — Problem-First Demo

Mobile-first React + Tailwind demo for Ex-Yu and Romanian communities living in Czechia. It combines problem-first triage, a verified expert directory and a working AI assistant demo. The first assessment of a letter from an office is free; payslip and employment-contract explanations are separate paid orders (demo billing only for now).

## Included

- bilingual Ex-Yu / Romanian language toggle
- two-path hero: free document triage or simple AI chat question
- free-first-step flow with no fixed price tags
- contact form with e-mail, phone/WhatsApp, selected expert, description and consent
- PDF/JPG/PNG upload validation (3 MB client limit)
- Vercel `/api/submit` stores each case in Supabase (table `cases`) and the document in the private `documents` bucket (EU, Frankfurt); optional Telegram notification
- six expandable life-event problem cards with basic rules and relevant experts
- verified expert directory with compact profile cards
- floating AI chat widget with a demo fallback and optional OpenAI connection
- hero chat and floating chat both call the Vercel `/api/chat` endpoint
- mobile-first intake modal with camera-friendly upload
- Make.com setup guide in [`MAKE_SETUP.md`](./MAKE_SETUP.md)

React, Babel, Tailwind and Lucide are loaded via CDN. Vercel automatically detects the `api/submit.js` serverless function.

## Vercel environment variables

| Varijabla | Gdje | Obavezno | Namjena |
|---|---|---|---|
| `SUPABASE_URL` | Production, Preview | da | Supabase projekt (EU Frankfurt) |
| `SUPABASE_PUBLISHABLE_KEY` | Production, Preview | da | javni (anon) ključ; RLS određuje što smije |
| `SUPABASE_SERVICE_ROLE_KEY` | Preview (kasnije i Production), tip *Sensitive* | za narudžbe | samo poslužitelj: stvaranje narudžbe, potvrda plaćanja, isporuka. Nikad u pregledniku. |
| `DEMO_PAYMENTS` | samo Preview, vrijednost `1` | za demo | uključuje testnu potvrdu plaćanja; radi samo kad je i `VERCEL_ENV=preview` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | po želji | ne | obavijest timu o novom upitu / plaćenoj narudžbi |
| `RESEND_API_KEY`, `MAIL_FROM` | po želji | ne | e-mail potvrda korisniku s brojem upita ili narudžbe |
| `OPENAI_API_KEY` (+ `OPENAI_CHAT_MODEL`) | po želji | ne | stvarni odgovori u AI chatu; bez ključa chat daje demo odgovore |

Tajne se drže samo u Vercel env varijablama, nikad u repozitoriju. Javni podaci o pružatelju, partnerima i
cijenama su u [`site.config.js`](./site.config.js) (SITE); istu datoteku čita i poslužitelj, pa je cijena
narudžbe uvijek ona iz SITE, a ne ona koju pošalje preglednik.

## Prijava (Supabase Auth)

Registracija i prijava rade preko Supabase Autha (e-mail + lozinka). Stranica dohvaća javni ključ s `/api/config`.
Zaštićeno na poslužitelju: `/api/submit`, `/api/chat`, `/api/forms` (poveznice na obrasce), `/api/my-cases`.

U Supabase dashboardu (Authentication → URL Configuration) postavi:
- **Site URL**: produkcijska adresa (npr. `https://balkancz.cz` ili `https://balkancz-demo.vercel.app`)
- **Redirect URLs**: dodaj i `https://*-smrzla-art.vercel.app/**` za Vercel previewe

Zadani Supabase e-mail servis šalje potvrde samo članovima tima i ima nizak limit. Za prave korisnike
postavi vlastiti SMTP (Authentication → Emails → SMTP Settings), npr. Resend, ili privremeno isključi
„Confirm email" (Authentication → Sign In / Providers → Email).

## Telegram obavijest o novom upitu (besplatno)

1. U Telegramu otvori **@BotFather**, pošalji `/newbot`, upiši ime i korisničko ime bota (mora završavati na `bot`).
2. BotFather vrati **token** (oblik `123456789:AA...`). To je `TELEGRAM_BOT_TOKEN`. Nikome ga ne šalji.
3. Pošalji svom novom botu bilo koju poruku (npr. „start“). Za grupu: dodaj bota u grupu i pošalji poruku u grupi.
4. U pregledniku otvori `https://api.telegram.org/bot<TOKEN>/getUpdates` i pronađi `"chat":{"id": ...}`.
   Taj broj je `TELEGRAM_CHAT_ID` (za grupe počinje s `-`).
5. U Vercelu: **Project → Settings → Environment Variables** dodaj `TELEGRAM_BOT_TOKEN` i `TELEGRAM_CHAT_ID`
   za Production i Preview, pa napravi novi deploy.

Obavijest sadrži samo broj upita ili narudžbe, vrstu usluge, jezik i ima li dokumenta. Ime, kontakti, opis i dokument ne šalju se u Telegram; detalje čitaš u Supabase dashboardu.

## E-mail potvrda klijentu (opcionalno, Resend)

Ako postoje `RESEND_API_KEY` i `MAIL_FROM` (npr. `BalkanCZ <upiti@tvoja-domena.cz>`), nakon spremanja upita
klijent dobiva kratku potvrdu s brojem upita na svom jeziku. Resend traži potvrđenu domenu pošiljatelja.
Ako slanje ne uspije, upit ostaje spremljen; u log se zapisuje samo tehnički status, bez sadržaja.
API tada vraća `emailSent: true/false`, a obrazac spominje e-mail samo kad je `emailSent` potvrđen.


## Ugovor API-ja (s prijavom)

Svi zaštićeni pozivi šalju `Authorization: Bearer <Supabase access token>`. Bez valjane sesije odgovor je
`401 { ok: false, code: "auth_required" }`.

### `POST /api/submit` (nepromijenjena polja)

Tijelo: `submission_id` (UUID, isti pri svakom ponovnom pokušaju), `language` (`exyu`/`ro`), `client { name, email, phone }`,
`problem`, `problem_id`, `expert`, `description`, `consent: true`, `document { filename, mime_type, size_bytes, data_url }` (po želji).

Odgovor: `{ ok: true, reference, emailSent }`; ponovljeno slanje istog `submission_id` vraća `{ ok: true, duplicate: true, reference, emailSent: false }`.
Kodovi grešaka: `auth_required`, `bad_request`, `invalid_email`, `consent`, `file_type`, `file_size`, `storage`, `database`, `not_configured`,
i novi `conflict` (409: `submission_id` već pripada drugom korisniku).

Dodaci zbog prijave: upit se nakon migracije sprema s `user_id` prijavljenog korisnika, i to njegovim tokenom (RLS),
a dokument u `documents/users/<user_id>/cases/<id>/`. Ponovljena predaja ostaje vezana uz istog korisnika.
(Prije migracije API je koristio stari način, anon bez vlasnika; ta grana koda ostaje samo kao zaštita.)

### `GET /api/orders`, `POST /api/orders`, `POST /api/order-pay`

- `GET /api/orders` → `{ ok, available, orders: [{ id, reference, service, status, price_czk, price_is_demo, payment_mode, explanation, ... }] }` (samo vlastite).
- `POST /api/orders` `{ order_id (UUID), service: "payslip"|"contract", language, note, consent: true, document }` → `{ ok, order }`.
  Cijenu određuje poslužitelj iz SITE. Kodovi: `payments_unavailable`, `orders_unavailable`, `missing_file`, `bad_service`, `conflict`, `file_type`, `file_size`, `storage`, `database`.
- `POST /api/order-pay` `{ order_id }` → testna potvrda plaćanja, **samo** uz `DEMO_PAYMENTS=1` na Vercel Previewu; u produkciji uvijek `403 payments_unavailable`.
  Stvarni status „plaćeno” kasnije smije postaviti samo poslužitelj nakon potvrde pružatelja plaćanja (webhook).

Statusi narudžbe: `ceka_placanje` → `placeno` → `u_obradi` → `isporuceno` (ili `otkazano`). Baza ne dopušta status „plaćeno”
bez zabilježene uplate ni isporuku objašnjenja prije uplate.

## Migracija baze (primijenjena 4. 12. 2026.)

[`supabase/migrations/20261205090000_owners_and_orders.sql`](./supabase/migrations/20261205090000_owners_and_orders.sql):
`cases.user_id`, RLS „svatko vidi samo svoje”, privatni dokumenti po korisniku, tablica `orders`. Postojeći upiti bez vlasnika
ostaju nevidljivi svim korisnicima i dostupni samo u Supabase dashboardu. Datoteka na dnu sadrži i SQL za povratak.
Primijenjena je uz odobrenje vlasnika; svi postojeći upiti, dokumenti i računi su očuvani.

## Administracija (`?view=admin`)

Stranica `/?view=admin` (i gumb „Administracija" u „Moj račun") služi vlasniku usluge. Pristup ima samo prijavljeni
korisnik s **potvrđenim** e-mailom koji je naveden u env varijabli `ADMIN_EMAILS` (više adresa odvoji zarezom).
Provjera je na poslužitelju (`/api/admin`); bez `SUPABASE_SERVICE_ROLE_KEY` panel javlja da nije podešen.

Što panel radi:
- **Upiti:** popis (otvoreni ili svi), kontakt, opis, dokument (poveznica vrijedi 10 minuta), status
  `novo / u_obradi / zatvoreno` i interne bilješke (korisnik ih ne vidi).
- **Narudžbe:** usluga, cijena (oznaka za fiktivnu cijenu i DEMO), e-mail kupca, napomena, dokument, interne bilješke,
  „U obradi", „Otkaži" i **isporuka objašnjenja**. Isporuka je moguća tek nakon potvrđene uplate i traži potvrdu drugim klikom.
  Nakon isporuke korisnik objašnjenje vidi u „Moj račun → Moje narudžbe" i, ako je Resend podešen, dobiva e-mail
  (samo broj narudžbe, bez sadržaja).
- Status „plaćeno" se nikad ne postavlja ručno; dolazi samo iz potvrde plaćanja.

Panel je samo na hrvatskom jer je namijenjen vlasniku.

## Testovi

```bash
node --test tests/api.test.js
```

```bash
node tests/ui-check.js
```

`api.test.js` provjerava API s lažnim Supabaseom (vlasništvo, dvostruko slanje, greške, obavijesti, demo narudžba, izolacija korisnika, administracija: pristup, dokumenti, statusi, isporuka tek nakon uplate).
`ui-check.js` pokreće stranicu lokalno (`tests/dev-server.js`) i u Chromiumu prolazi tijek na 375 px i 1280 px, na HR i RO.
`preview-orders.js` prolazi stvarnu narudžbu i testnu uplatu na previewu (stvara testne narudžbe):

```bash
PREVIEW_URL='https://...vercel.app/?_vercel_share=...' TEST_A_PASSWORD='...' TEST_B_PASSWORD='...' node tests/preview-orders.js
```

Mape `tests/` i `supabase/` te `NASTAVAK.md` (stanje rada i sljedeći koraci) se ne objavljuju na Vercelu (`.vercelignore`).


## AI chat (privremeno isključen)

Chat je isključen u `site.config.js` (`features: { chat: false }`): nema ikone, prozora ni poveznica, a `/api/chat`
vraća 404 `disabled`. Kod ostaje u projektu; za ponovno uključivanje postavi `features.chat` na `true`
(i po želji `OPENAI_API_KEY` u Vercelu).

## Jezici (7)

Izbornik jezika ima redoslijed: srpski (latinica), bosanski, hrvatski, makedonski, rumunjski, ukrajinski, engleski.

- Izvorni tekst je hrvatski, u `index.html` (ključ `exyu` u podacima). Rumunjski je također u `index.html` (ključ `ro`).
- Ostali jezici su u `i18n/sr.js`, `i18n/bs.js`, `i18n/mk.js`, `i18n/uk.js`, `i18n/en.js`: ravni popis `"putanja|ključ": "tekst"`. Kod pokretanja se preslikavaju na iste podatke; tekst koji nedostaje prikazuje se na hrvatskom.
- Kada mijenjaš hrvatski tekst, promijeni isti ključ u svih pet datoteka (i `ro` u `index.html`).
- Odabrani jezik se pamti u pregledniku (`localStorage`, ključ `balkancz-lang`); bez izbora se uzima jezik preglednika, inače hrvatski.
- Poslužitelj sprema točan kod jezika (`api/_lang.js`) i šalje e-mail potvrde na tom jeziku. Stari zapisi s `exyu` vrijede kao hrvatski.

## Predlošci dokumenata (Obrasci)

`templates.js` sadrži 13 neslužbenih predložaka na češkom: 4 čestná prohlášení (opće, mjesto boravka, zajedničko kućanstvo, istinitost podataka), 4 kupní smlouvy (opća, automobil, motocikl, rabljena stvar) i 5 plných mocí (opća, pred úřady, prijenos vozila, preuzimanje dokumenata, jedna radnja).

- Svaki se može ispisati prazan (točkice za ručno popunjavanje) ili popuniti na stranici i ispisati / spremiti kao PDF (preglednik, ispravna dijakritika).
- Unos se ne šalje na poslužitelj i ne sprema se; nestaje zatvaranjem obrasca.
- Sučelje (nazivi polja, opisi) je na 7 jezika, dokument uvijek na češkom.
- Testovi: `node --test tests/templates.test.js`.

## CV / biografija

Rubrika postoji u izborniku i prikazuje stranicu „Uskoro”. Sadržaj još nije napravljen.
