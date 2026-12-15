# Balkanis – registar izvršitelja i primatelja podataka

Datum: 15. 12. 2026. · **NACRT.** Nije pravno mišljenje. Stupci o DPA-u i prijenosima su **[NEPROVJ.]**: ne mogu ući u račune trećih strana niti sam prihvaćati ugovore. Te radnje radi vlasnik (prihvaćanje DPA, snimka potvrde). Oznake: **[KOD]** potvrđeno u kodu/konfiguraciji · **[ODLUKA]** · **[STRUČNJAK]** · **[NEPROVJ.]**.

## 1. Aktivni u produkciji

| Pružatelj | Uloga | Što prima | Lokacija obrade | Pravna podloga prijenosa | DPA | Stanje |
|---|---|---|---|---|---|---|
| **Supabase** (baza, Auth, spremište dokumenata) | Izvršitelj | Svi podaci računa, upita, narudžbi, dokumenata; zapisi | Projekt `lfaittpjeirenirjeuph`, **EU Frankfurt (eu-central-1)** [KOD: komentar varijable i Privatnost] | Američka tvrtka; pristup podrške i podobrađivači mogu uključivati SAD → **[STRUČNJAK]** provjeriti mehanizam (EU–SAD okvir ili SCC) [NEPROVJ.] | **[NEPROVJ.]** potpisan/prihvaćen DPA | Aktivno. Organizacija „Mahala-org“; plan i sigurnosne kopije nepoznati [NEPROVJ.] |
| **Vercel** (hosting, serverske funkcije) | Izvršitelj | IP adrese, zahtjevi, sadržaj zahtjeva koji prolazi funkcijama (upiti, dokumenti u prijenosu); zapisi | Funkcije u regiji **fra1** [KOD: `vercel.json`]; globalni rubni CDN za statične datoteke | Američka tvrtka → provjera kao gore [NEPROVJ.] | **[NEPROVJ.]** | Aktivno; **plan Hobby** (nekomercijalno) – prije komercijalnog rada odluka o planu |
| **Resend** (e-pošta potvrde računa preko Supabase SMTP-a) | Izvršitelj | E-mail adresa primatelja, tekst poruke (potvrda računa/zaboravljena lozinka) | Regija slanja [NEPROVJ.] | Američka tvrtka → provjera [NEPROVJ.] | **[NEPROVJ.]** | **Aktivno** preko Supabasea (domena `balkanis.eu`, pošiljatelj `no-reply@balkanis.eu`). Aplikacijski Resend API (`RESEND_API_KEY`) **nije postavljen** u produkciji [KOD] |
| **WEDOS** (domena, DNS) | Registrar/DNS | Podaci o vlasniku domene; DNS zapisi | Češka [NEPROVJ.] | EU | Uvjeti pružatelja | Aktivno; ne obrađuje podatke korisnika |
| **Google Fonts** (`fonts.googleapis.com`, `fonts.gstatic.com`) | Samostalan primatelj IP adrese | IP adresa posjetitelja pri učitavanju fonta | SAD/globalno | Nema ugovora; **rizik** | Ne | **Aktivno; preporuka: hostati lokalno** (`gdpr-audit.md`, R8) |
| **jsDelivr, unpkg, cdn.tailwindcss.com** (CDN biblioteka) | Samostalni primatelji IP adrese | IP adresa posjetitelja | Globalno | Nema ugovora | Ne | **Aktivno**; skripte bez SRI → sigurnosni rizik. Preporuka: lokalni hosting ili SRI |
| **GitHub** (javni repozitorij) | Hosting koda | Kod, dokumenti; **ne** osobni podaci korisnika (pretraga povijesti: nema tajni) [KOD] | SAD/EU | – | – | Repozitorij javan; vidi `gdpr-audit.md`, točka 1 |
| **Proton Mail** (planirano preusmjeravanje `info@balkanis.eu`) | Izvršitelj/primatelj pošte | Poruke korisnika, uključujući moguće osobne podatke | Švicarska [NEPROVJ.] | Švicarska: odluka o primjerenosti [STRUČNJAK] | [NEPROVJ.] | Još nije postavljeno (A1.4) |

## 2. Predviđeni ili isključeni (ne šalju podatke)

| Pružatelj | Uvjet aktivacije | Stanje |
|---|---|---|
| **Telegram** (obavijest timu) | Postavljeni `TELEGRAM_BOT_TOKEN` i `TELEGRAM_CHAT_ID` | **Isključeno** (varijable ne postoje u produkciji) [KOD]; šalje samo broj upita, vrstu, jezik, ima li dokument |
| **Resend API** (aplikacijski e-mail: potvrda upita i narudžbe) | `RESEND_API_KEY`, `MAIL_FROM` | **Isključeno** u produkciji [KOD]; poruke sadrže samo referencu |
| **OpenAI** (chat) | `features.chat: true` + `OPENAI_API_KEY` | **Isključeno** dvostruko (konfiguracija i API vraća 404) [KOD]; ne aktivirati bez DPIA, DPA i odluke |
| **Make, Gmail, OpenAI vision** (stari tok) | – | **Ne postoji u kodu**; opisan u zastarjeloj datoteci `MAKE_SETUP.md` (predlaže se arhivirati) [KOD] |
| **Pružatelj plaćanja** | Odabir pružatelja, ugovor | Nije odabran; `payments: off` u produkciji [KOD] |
| **Partneri i stručnjaci** | Ugovor + DPA | `partners: []`, `experts: []` [KOD] |

## 3. Što treba napraviti za svaki aktivni izvršitelj [ODLUKA vlasnika, radnju u računu radi on]

1. Pronaći i prihvatiti **DPA** u računu (Supabase, Vercel, Resend); spremiti PDF s datumom.
2. Zapisati u ovaj registar: datum, verziju, popis podobrađivača, mehanizam prijenosa (certifikacija EU–SAD okvira ili SCC).
3. Provjeriti **regiju** (Supabase Frankfurt potvrđen u kodu; Resend regiju slanja pogledati u postavkama domene).
4. Zapisati **plan i sigurnosne kopije** (Supabase) te rok čuvanja zapisa (Vercel logs).
5. [STRUČNJAK] ocijeniti potrebu procjene učinka prijenosa; sam EU poslužitelj ne uklanja potrebu za ovom ocjenom.
6. Ažurirati Privatnost: uvrstiti Resend kao aktivnog (ne „ako je uključen“), dodati CDN i fontove ili ih ukloniti.

## 4. Primatelji unutar Balkanisa

Vlasnik (administrator, svi podaci); suradnici (trenutno bez osobnih podataka, vidi `collaborator-confidentiality.md`).

## 5. Pregled registra

Ažurirati pri svakoj promjeni pružatelja i najmanje svakih 12 mjeseci. Zadnji pregled: 15. 12. 2026. (samo pregled koda i konfiguracije; ugovori nisu pregledani).
