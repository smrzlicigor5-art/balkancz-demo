# Potvrdni linkovi i skeneri e-pošte – nalaz i rješenje (18. 12. 2026.)
Status: preporuka A je odobrena i implementirana u kodu (grana faza10b); predlošci su u `docs/email-predlosci/` i aktiviraju se tek nakon objave koda.

## Nalaz
Aplikacija koristi Supabase "implicit" tijek: e-mail sadrži `{{ .ConfirmationURL }}` (GET na `…supabase.co/auth/v1/verify?token=…`). Taj GET jednokratno troši token. Sigurnosni skeneri (Gmail, Microsoft Defender, Proofpoint…) automatski otvaraju linkove u poruci, pa korisnik kasnije dobije "Email link is invalid or has expired".
Dokaz iz Supabase auth logova (15. 12.): niz GET /verify s adresa 172.253.x i 173.194.x (Google), s odgovorom "One-time token not found"/403 uz 303 preusmjeravanje; ista pojava za više korisnika.
Isto vrijedi za poruku "reset lozinke".

## Predloženo pouzdano rješenje (preporuka A): potvrda tek klikom na gumb na našoj stranici
Skeneri otvaraju URL, ali ne izvršavaju JavaScript niti kliču gumbe, pa token ostaje nepotrošen.
1. Supabase Dashboard → Authentication → Email Templates (Igor, ručno; predlošci nisu u repozitoriju):
   - Confirm signup: `<a href="{{ .SiteURL }}/?confirm=signup&token_hash={{ .TokenHash }}">…</a>`
   - Reset password: `<a href="{{ .SiteURL }}/?confirm=recovery&token_hash={{ .TokenHash }}">…</a>`
   (Site URL mora biti `https://balkanis.eu`.)
2. Aplikacija (mala izmjena u index.html, nije još napravljena): ako URL ima `confirm` i `token_hash`, prikaže stranicu s gumbom "Potvrdi e-mail" (8 jezika). Klik poziva `supabase.auth.verifyOtp({ token_hash, type })` i potom prijavljuje korisnika; za `recovery` otvara obrazac za novu lozinku. Token_hash se odmah miče iz adrese (history.replaceState).
3. Pri grešci "invalid/expired": jasna poruka + gumb "Pošalji novu potvrdu" (već postoji `resend`) i napomena da se možda već može prijaviti.
4. Test: Playwright s lažnim Supabaseom (GET na stranicu ne troši token; klik troši).
Prednosti: radi za sve davatelje e-pošte, bez promjene Supabase postavki osim predloška, nema ovisnosti o IP adresama skenera.

## Alternativa B: 6-znamenkasti kod u e-poruci (`{{ .Token }}`) i unos koda u aplikaciji (`verifyOtp({email, token, type:'email'})`).
Najrobusnije protiv skenera, ali veća izmjena sučelja i lošiji UX na mobitelu.

## Ne preporučuje se
Produljenje roka ili isključenje potvrde e-pošte (smanjuje sigurnost); filtriranje po IP adresama skenera (nepouzdano).

## Prije lansiranja
- Odobrenje za izmjenu u index.html (A).
- Igor mijenja dva predloška i provjerava Site URL i Redirect URLs.
- Dok A nije gotov: korisnici koji vide grešku mogu se prijaviti ili tražiti novu potvrdu; račun je često već potvrđen.
- Provjeriti i SMTP: potvrdne poruke moraju stizati s domene balkanis.eu (SPF/DKIM/DMARC) – Igor.
