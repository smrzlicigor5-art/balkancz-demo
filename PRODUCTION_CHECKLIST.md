# BalkanCZ – popis prije produkcije

Ništa od ovoga nije napravljeno automatski. Svaka točka traži odluku ili radnju vlasnika.

## Pravno (obavezno prije javnog pokretanja)
- [ ] Pravni subjekt (OSVČ/živnost ili s.r.o.), IČO i adresa u podnožju i politici privatnosti.
- [ ] Politika privatnosti i uvjeti korištenja koje je pregledao pravnik (GDPR: voditelj obrade, svrhe, rokovi čuvanja, primatelji: Supabase, Vercel, Resend).
- [ ] Odluka o roku čuvanja dokumenata i upita (upisati u politiku i provoditi u kartici Čuvanje podataka).
- [ ] Ugovori o obradi (DPA) sa Supabaseom, Vercelom i Resendom.
- [ ] Pravna provjera predložaka (izjave, ugovori, punomoći) ili jasna oznaka da su neslužbeni (postoji).
- [ ] Provjera smije li se nuditi plaćena pomoć s dokumentima bez posebne dozvole.

## Tehnički
- [ ] Domena `balkancz.eu` (kupuje vlasnik) i DNS prema Vercelu.
- [ ] Resend: verificirana domena, `MAIL_FROM=noreply@balkancz.eu`, `MAIL_MODE=live`.
- [ ] Supabase: Site URL i Redirect URLs, custom SMTP (Resend), predlošci e-mailova na 7 jezika, TOTP uključen.
- [ ] Vercel Production varijable (vidi `.env.example`); `ADMIN_REQUIRE_MFA=1`; **bez** `DEMO_PAYMENTS`.
- [ ] Administrator prijavio 2FA; drugi administrator kao rezerva.
- [ ] Zaključati verzije `lucide` i `supabase-js` (ili ih prebaciti u vlastite datoteke).
- [ ] Ukloniti testne podatke iz baze (uz odobrenje).
- [ ] Ukloniti `noindex` (robots.txt, meta, `X-Robots-Tag`) i dodati sitemap.
- [ ] Stvarne cijene i kontakt u Postavkama; maknuti demo cijene i oglase.
- [ ] Odluka o plaćanju: dok nije pravno i tehnički dovršeno, narudžbe ostaju isključene (Postavke → Funkcionalnosti).
- [ ] Sigurnosna kopija baze (besplatni plan nema PITR; ručni izvoz).
- [ ] Ručni test cijelog toka na produkcijskoj domeni (registracija → potvrda → upit → odgovor → e-mail).

## Sadržaj
- [ ] Provjeriti svaku vijest u Aktualno prema službenom izvoru i datumu.
- [ ] Pregledati prijevode s izvornim govornicima (posebno mk, ro, uk).
