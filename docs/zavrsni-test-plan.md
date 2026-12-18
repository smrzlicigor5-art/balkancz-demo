# Završni test: registracija → potvrda → prijava → upit → dokument → odgovor administratora → brisanje računa
Okruženje: Vercel preview grane faza10b (nakon što GitHub postane Private i Igor odobri push). Produkcija se ne dira. Plaćanje i AI isključeni.
Potrebno: dvije prazne adrese e-pošte pod Igorovom kontrolom (T1 = test korisnik, po mogućnosti Gmail jer ga skeneri otvaraju; T2 = druga adresa), sintetički PDF bez stvarnih podataka (npr. "TEST dokument – izmišljen sadržaj"), admin račun s MFA.

| # | Korak | Očekivano | Provjera |
|---|-------|-----------|----------|
| 1 | Registracija s T1 (jezik hr) | poruka "provjeri e-poštu"; bez prijave | auth.users: email_confirmed_at = null |
| 2 | E-mail stiže ≤ 2 min, pošiljatelj balkanis.eu, ispravan jezik | – | zaglavlja poruke (SPF/DKIM pass) |
| 3 | Otvori link iz e-pošte (na previewu zamijeni samo domenu): prikazuje se gumb "Potvrdi e-mail"; adresa više ne sadrži token; osvježavanje stranice ne troši token. Klik na gumb. Ponovno otvori isti link i klikni | prvi klik: potvrđeno i prijavljen; drugi: "link nije valjan ili je već iskorišten" + mogućnost nove potvrde | email_confirmed_at postavljen; u auth logu nema GET /verify prije klika |
| 4 | Odjava, prijava lozinkom | uspjeh; kriva lozinka → "Pogrešan e-mail ili lozinka" | auth logovi |
| 5 | Upit BEZ dokumenta | uspjeh, bez kućice posebne privole | cases red; consents 0 |
| 6 | Upit S dokumentom, kućice neoznačene | zabrana slanja (poruka o privoli) | cases, storage nepromijeni |
| 7 | Upit S dokumentom, obje privole označene | uspjeh; broj upita | consents: special_category, verzija 2026-12-15.1, source case:<id>, granted=true, created_at; storage: users/<uid>/… |
| 8 | Drugi korisnik (T2) pokuša otvoriti dokument/upit od T1 (izravni URL/ID) | 403/404 | – |
| 9 | Admin (MFA) otvara upit, preuzima dokument (potpisani link kratkog vijeka), šalje odgovor | korisnik vidi odgovor u računu | cases.reply, replied_at; audit (napomena: admin akcije još nisu u audit_log – P1) |
| 10 | Moji podaci → "Povuci privolu" → potvrda | poruka s brojem obrisanih dokumenata; dokument nestao iz računa i spremišta; upit ostaje | consents: stari red granted=true OSTAJE + novi granted=false (source withdrawal:account); audit_log consent_withdrawn |
| 10b | Reset lozinke: "Zaboravljena lozinka" → e-mail → gumb "Postavi novu lozinku" → klik → nova lozinka → prijava | radi; drugi klik na isti link ne radi | – |
| 11 | Izvoz podataka iz računa | JSON sadrži upite, privole, zahtjeve | – |
| 12 | Zahtjev za brisanje računa (30 dana) → admin pregled → izvršenje | upiti, dokumenti, privole, korisnik obrisani; potvrda | data_requests status completed; auth.users red nestao; storage users/<uid> prazan |
| 13 | Ponoviti 5–7 na jeziku en/ro/uk (uzorak) | tekstovi bez {…} oznaka | vizualno |
| 14 | Provjera javnih stranica: /privacy, /terms u 8 jezika | nema "{controller}" i sl.; oznake "[…]" samo dok podaci nisu uneseni | automatski test u repozitoriju + vizualno |
| 15 | Provjera zaglavlja preview-a | X-Robots-Tag noindex; robots.txt Disallow: / | curl -I |
| 16 | /api/chat izravno | 404 | curl |

Čišćenje: briše se samo test korisnik T1 i njegovi podaci kroz korak 12; ništa drugo.
Rezultate (prošlo/palo, zapažanja, snimke zaslona bez osobnih podataka) upisati u docs/test-report-faza10b.md.

Što sam ja mogao automatizirati bez mreže/e-pošte: koraci 6, 7, 8, 12 (lažni Supabase, tests/*.test.js – prolaze); korake 1–4, 9, 13, 15 treba izvesti na pregledu uz Igora.
Nedostatak koji test treba potvrditi: nema samoposlužnog povlačenja privole (korak 10 je ručan).
