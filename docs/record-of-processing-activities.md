# Balkanis – evidencija aktivnosti obrade (GDPR čl. 30)

Datum: 15. 12. 2026. · **NACRT za potvrdu voditelja obrade.** Podaci o voditelju su prazni dok ih vlasnik ne upiše. Nije pravno mišljenje.

Oznake: **[KOD]** potvrđeno u kodu/bazi · **[ODLUKA]** odlučuje vlasnik · **[STRUČNJAK]** potvrđuje stručnjak · **[NEPROVJ.]** nije provjereno.

## 1. Voditelj obrade

| Podatak | Vrijednost |
|---|---|
| Naziv / ime | **[ODLUKA – prazno u `site.config.js`]** |
| IČO, sjedište/adresa | **[ODLUKA – prazno]** |
| Kontakt za zaštitu podataka | **[ODLUKA]** planirano `info@balkanis.eu` (trenutno ne prima poštu; `site.config.js` ima demo adresu) |
| Zajednički voditelji | Nema [ODLUKA: potvrditi ako partneri samostalno određuju svrhe] |
| Predstavnik / DPO | Nije imenovan; vjerojatno nije obavezan (vidi `gdpr-audit.md`, točka 6) [STRUČNJAK] |

## 2. Aktivnosti obrade

Za svaku: svrha · kategorije osoba i podataka · primatelji · prijenosi izvan EGP-a · rok brisanja · sigurnosne mjere. Rokovi su **prijedlog** iz `data-retention-policy.md`.

### A1. Korisnički račun

- **Svrha:** registracija, prijava, pristup upitima i narudžbama.
- **Osobe:** korisnici (punoljetni).
- **Podaci:** e-mail, lozinka (hash u Supabase Authu), vrijeme prijave/kreiranja, jezik, uloga [KOD: `auth.users`, `profiles`, `user_roles`].
- **Osnova:** ugovor 6(1)(b).
- **Primatelji:** Supabase (hosting auth), Resend (isporuka e-pošte potvrde; preko Supabase SMTP-a), Vercel (posrednik zahtjeva).
- **Prijenosi:** [NEPROVJ.] vidi `processor-register.md`.
- **Rok:** do brisanja računa; neaktivni 24 mjeseca (prijedlog).
- **Mjere:** RLS, MFA za admina, lozinke ne vidimo, rate limit, potvrda e-pošte.

### A2. Upit i besplatno prvo objašnjenje

- **Svrha:** odgovor na upit i objašnjenje dopisa.
- **Osobe:** korisnici; treće osobe iz dokumenta (članovi obitelji, poslodavci).
- **Podaci:** ime, e-mail, telefon/WhatsApp, vrsta problema, opis, **dokument** (može sadržavati posebne kategorije), odgovor tima [KOD: `cases`, Storage `documents`].
- **Osnova:** 6(1)(b) (radnja na zahtjev prije ugovora); 9(2)(a) za posebne kategorije [problem: vidi `gdpr-audit.md`, R4].
- **Primatelji:** Balkanis tim (trenutno samo vlasnik), Supabase, Vercel; Telegram obavijest (broj upita) samo ako uključen – **u produkciji nije**.
- **Prijenosi:** [NEPROVJ.].
- **Rok:** otvoreni dok traje; završeni 6 mjeseci (prijedlog).
- **Mjere:** privatni bucket (≤3 MB, PDF/JPG/PNG), potpisani URL 600 s za admina, RLS, pisanje samo poslužitelj.

### A3. Plaćena objašnjenja dokumenata (platna lista, ugovor o radu)

- **Svrha:** izvršenje narudžbe.
- **Podaci:** usluga, cijena, status, napomena, dokument, objašnjenje, podaci o uplati (kad naplata postoji) [KOD: `orders`, `payments`, `refunds`].
- **Osnova:** 6(1)(b); računovodstvo 6(1)(c); posebne kategorije 9(2)(a).
- **Rok:** vidi retention (računovodstveni dio 5/10 godina bez osobnih podataka).
- **Napomena:** naplata **isključena** u produkciji [KOD: `payments: off`].

### A4. Pružatelj plaćanja (kad se uvede)

- **Svrha:** naplata. **Podaci:** iznos, referenca transakcije; bez podataka kartice.
- **Primatelj:** pružatelj plaćanja [ODLUKA: nije odabran]. **Osnova:** 6(1)(b), 6(1)(c). **Status:** nije aktivno.

### A5. Zahtjevi ispitanika

- **Svrha:** ispunjenje prava iz GDPR-a (izvoz, brisanje).
- **Podaci:** korisnik, vrsta, status, rokovi, brojači sažetka [KOD: `data_requests`, `gdpr_requests`].
- **Osnova:** 6(1)(c). **Rok:** 3 godine nakon zatvaranja (prijedlog).

### A6. Administracija, uloge i evidencija

- **Svrha:** sigurnost, dodjela predmeta, odgovornost.
- **Osobe:** osoblje (vlasnik, partneri, suradnici, stručnjaci).
- **Podaci:** e-mail osoblja, uloga, radnje (promjena uloge/faze, plaćanja) [KOD: `user_roles`, `audit_log` s `actor_email`, `case_status_history`].
- **Osnova:** legitimni interes 6(1)(f), sigurnost 32. **Rok:** 24 mjeseca (prijedlog; lanac je nepromjenjiv).
- **Praznina:** pregled upita i dokumenata iz admina se ne evidentira (`gdpr-audit.md`, R7).

### A7. Suradnici i partneri (planirano)

- **Svrha:** obrada dodijeljenih predmeta. **Trenutno:** `api/work.js` vraća samo faze i povijest bez osobnih podataka [KOD].
- **Uvjet prije stvarnog pristupa:** ugovor o povjerljivosti i obradi (`collaborator-confidentiality.md`), MFA, dodjela po predmetu.

### A8. Tehnički podaci

- **Svrha:** isporuka stranice, sigurnost. **Podaci:** IP adresa, zapisi poslužitelja (Vercel, Supabase), IP adresa prema vanjskim CDN-ovima (Google Fonts, jsDelivr, unpkg, cdn.tailwindcss.com) [KOD]. **Osnova:** 6(1)(f). **Rok:** prema pružateljima [NEPROVJ.].
- **Kolačići:** nema analitike ni marketinga; `localStorage` drži jezik, „pending“ akciju bez osobnih podataka i sesiju prijave [KOD].

## 3. Aktivnosti koje NE postoje

Profiliranje, automatizirane odluke, marketing e-pošta, oglašavanje, prodaja podataka, AI obrada osobnih podataka (chat isključen; `/api/chat` vraća 404), Make/OpenAI tok (zastario, kod ga ne poziva).

## 4. Povezano

`gdpr-audit.md`, `data-retention-policy.md`, `processor-register.md`, `collaborator-confidentiality.md`.
