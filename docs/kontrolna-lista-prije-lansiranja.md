# Kontrolna lista prije lansiranja Balkanis.eu (23. 12. 2026.) – stanje 18. 12. 2026.
Samo otvorene stavke; završeni auditi (faze 9 i 10, specifikacija naplate, objava A) se ne ponavljaju. Naplata i AI ostaju isključeni.

## A. Prije prvog pusha (Igor)
- [ ] GitHub repozitorij → Private (P0-2). Tek tada odobrenje za push grane `faza10b-privola-privatnost` i Vercel preview.

## B. Provjera na previewu (nakon pusha; Igor + ja)
- [ ] `node tests/ui-check.js` lokalno (u sandboxu ne radi: CDN-ovi).
- [ ] Završni test iz `docs/zavrsni-test-plan.md` (registracija, potvrda gumbom, prijava, upit s dokumentom, odgovor admina, povlačenje privole, reset lozinke, brisanje računa), uz Gmail adresu.
- [ ] Preview: `X-Robots-Tag: noindex`, `robots.txt` `Disallow: /`, `/docs/*`, `/scripts/*`, `/supabase/*` → 404, `/api/chat` → 404, `/api/config` → payments off.

## C. Podaci i odluke koje samo Igor može dati
- [ ] P0-3 podaci pružatelja (ime/naziv, IČO, adresa, djelatnost) u `site.config.js` + radni `info@balkanis.eu` (sada demo adresa na javnoj stranici).
- [ ] P0-4 rok čuvanja: tekst po jeziku u `SITE.retention` (hr/sr/bs/mk = `exyu`, `ro`, `uk`, `cs`, `en`). Dok je prazno, stranica ispisuje da će rok biti naveden.
- [ ] Odluka: ostaju li dokazi o privolama nakon brisanja računa (sada ih brisanje računa briše; povlačenje ih ne briše) – pitanje za pravnika.
- [ ] Odluka: "usluga je namijenjena osobama od 18 godina" (tekst Privatnosti).
- [ ] P0-6 DPA: Supabase, Vercel, Resend. P0-9 Vercel plan za komercijalnu uporabu.
- [ ] P0-8 pravni pregled Uvjeta i Privatnosti (paket spreman); tek nakon toga skinuti oznaku "nacrt".
- [ ] Izvorni govornik: mk, ro, uk, cs (uključujući privolu, potvrdu e-pošte, povlačenje, e-mail predloške).

## D. Supabase (Igor, uz moju pripremu)
- [ ] Authentication → URL Configuration: Site URL `https://balkanis.eu`, uski Redirect URLs.
- [ ] Authentication → SMTP: Resend s domenom balkanis.eu, SPF/DKIM/DMARC provjereni.
- [ ] Leaked password protection uključena (Dashboard).
- [ ] SRI hashevi za vanjske skripte: verzije su već točno zaključane (Tailwind 3.4.17, React 18.3.1, Babel 7.26.10, Lucide 0.468.0, supabase-js 2.49.4); hasheve treba generirati s mrežom (`openssl dgst -sha384 -binary | base64`) pa dodati `integrity` + `crossorigin`. Nije blokirajuće.
- [x] SQL čišćenje primijenjeno 18. 12. (migracija u `supabase/migrations/20261218180500_…`); advisor sada prikazuje samo INFO i leaked-password.

## E. Objava B (tek uz izričito odobrenje; plan 21. 12., rezerva 22. 12.)
1. Zadržati `.vercelignore` iz maina; spojiti faza10b u main; provjeriti da je GitHub↔Vercel veza i dalje aktivna.
2. Produkcijski deploy → provjere: `/` 200; interni dokumenti 404; `/api/chat` 404; `/api/config` payments off; noindex + Disallow:/.
3. **Tek nakon uspješnog deploya** zamijeniti Supabase predloške (`docs/email-predlosci/`), pa testna registracija i reset lozinke na produkciji (Gmail).
4. Povratak: vratiti zadani predložak (`{{ .ConfirmationURL }}`) – stari tok i dalje radi; ili Vercel Instant Rollback na prethodni deploy.

## F. Dan lansiranja (23. 12.)
- [ ] Završno odobrenje za indeksiranje: tek tada micanje `noindex` i `Disallow: /` (zasebna, mala izmjena).
- [ ] Provjera: nema oznaka `{…}` ni `[podatak će biti dopunjen]` na javnim stranicama ni na jednom jeziku (osim što su podaci namjerno još prazni → tada ne lansirati).
- [ ] Stari Vercel preview URL-ovi: provjera u anonimnom prozoru i Deployment Retention (P0-14).

## G. Poznato i prihvaćeno nakon lansiranja (P1/P2)
- (Riješeno 18. 12.: admin akcije sada ostavljaju trag u audit_log, a otvaranje dokumenta bez zapisa se odbija.) Upozorenja Supabase advisora (SQL prijedlog); skeneri e-pošte rješeni gumbom; naplata (spec v1.0) i AI ostaju izvan lansiranja.
