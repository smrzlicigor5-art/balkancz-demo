# BalkanCZ – stanje projekta

Zadnje ažuriranje: 8. 12. 2026. Grana `redizajn` (ne `main`). Stabilna kopija prije završne faze: grana `stabilno-2026-12-08` (855ac7b).

## Gotovo
- Javni portal na 7 jezika (hr/sr/bs/mk/ro/uk/en), zastavice, Aktualno s izvorima i pravnim statusom, 13 predložaka, CV „Uskoro”.
- Izgradnja bez CDN-a za React/Tailwind/Babel (esbuild + statični CSS).
- Baza: profili, uloge, privole, poruke uz upite, CMS, prijevodi, postavke, GDPR zahtjevi, audit log, dnevnik e-mailova, ograničenje brzine (migracija `20261208100000`).
- Račun korisnika: profil, jezik, upiti sa statusom i odgovorima, dodatni dokumenti, izvoz podataka, zahtjev za brisanje.
- Administracija `/admin` (hrvatski, 2FA): pregled, upiti, narudžbe, korisnici, sadržaj, obrasci, početna, prijevodi, postavke, GDPR, e-mail, čuvanje podataka, audit log.
- E-mailovi na 7 jezika s testnim načinom (Resend `onboarding@resend.dev`).
- Sigurnosna zaglavlja, noindex, RLS provjeren na stvarnoj bazi.
- Dokumentacija: README, ADMIN_GUIDE, DEPLOYMENT_GUIDE, SECURITY, TEST_REPORT, PRODUCTION_CHECKLIST, .env.example.

## Čeka vlasnika
- Vercel: `RESEND_API_KEY`, `MAIL_TEST_RECIPIENT` (Preview).
- Supabase: Site URL / Redirect URLs, predlošci e-mailova, po želji custom SMTP.
- Prva admin prijava i prijava 2FA.
- Pravni podaci i pravna provjera tekstova.

## Nije dovršeno (namjerno isključeno)
- Stvarna naplata, pretplate, AI chat, javni oglasi korisnika, alat za CV.

## Sljedeći korak
Ručni test toka nakon konfiguracije (TEST_REPORT.md, zadnji odjeljak), zatim PRODUCTION_CHECKLIST.md.
