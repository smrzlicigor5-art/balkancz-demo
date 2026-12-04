# BalkanCZ Asistent / Asistenta.ro — Problem-First Demo

Mobile-first React + Tailwind demo for Ex-Yu and Romanian communities living in Czechia. It combines problem-first triage, a verified expert directory and a working AI assistant demo. The first step is education and a free document assessment; the demo does not display fixed prices or shopping carts.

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

```text
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<anon key; RLS allows insert only, no reads>
TELEGRAM_BOT_TOKEN=<optional; free notification for each new case>
TELEGRAM_CHAT_ID=<optional>
OPENAI_API_KEY=<optional; enables live chat answers>
```

Cases and documents can only be written from the website, never read with the public key. Read them in the Supabase dashboard (Table editor → `cases`, Storage → `documents`). `MAKE_SETUP.md` describes the older Make.com flow and is no longer used.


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

Obavijest sadrži broj upita, ime, e-mail, telefon, vrstu problema i opis. Dokument se ne šalje u Telegram.

## E-mail potvrda klijentu (opcionalno, Resend)

Ako postoje `RESEND_API_KEY` i `MAIL_FROM` (npr. `BalkanCZ <upiti@tvoja-domena.cz>`), nakon spremanja upita
klijent dobiva kratku potvrdu s brojem upita na svom jeziku. Resend traži potvrđenu domenu pošiljatelja.
Ako slanje ne uspije, upit ostaje spremljen; u log se zapisuje samo tehnički status, bez sadržaja.
API tada vraća `emailSent: true/false`, a obrazac spominje e-mail samo kad je `emailSent` potvrđen.
