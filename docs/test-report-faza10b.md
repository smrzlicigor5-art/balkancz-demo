# Izvješće testiranja – faza 10b (15. 12. 2026.)
Grana: faza10b-privola-privatnost (nije spojena u main, nije deployana).

## Automatski testovi
`node --test tests/*.test.js`: 144 uspješna, 0 neuspjelih (main: 120).
Novo: tests/consent.test.js (9), tests/privacy-text.test.js (5).
JSX sintaksa index.html prevedena esbuildom bez grešaka (jedno staro upozorenje: duplikat ključa `bad_status`).
Nije izvedeno u sandboxu: `node tests/ui-check.js` (CDN-ovi blokirani) – mora pokrenuti Igor lokalno.

## P0-5 privola
Posebna kućica uz dokument (upit i narudžba), 8 jezika; zapis u `consents`: user_id, kind, version, granted, source, created_at (bez IP-a, uređaja i sadržaja). Fail-closed. Migracija nije potrebna.

## Chat API (features.chat = false)
Svaka metoda (POST/GET/OPTIONS/PUT/DELETE; anon/korisnik/admin) vraća 404 prije CORS-a, autorizacije i OpenAI-ja; nula odlaznih poziva (test).

## P0-12 registracija i potvrda e-pošte
Nije izveden stvarni test (treba testna sanduče; ne šaljem e-poštu bez Igora). Pregled Supabase logova: prijava lozinkom radi, 5 od 6 računa potvrđeno.
Nalaz: GET /verify s Google IP adresa (skeneri) i "One-time token not found / Email link is invalid or has expired" → potvrdni link se može potrošiti prije klika korisnika. Preporuka: pri ponovnoj prijavi i ponovnom slanju potvrde jasna poruka; po mogućnosti predložak e-pošte s tokenom koji se potvrđuje klikom na stranici (token_hash + verifyOtp), ne izravnim linkom.
Plan testa (Igor): testna adresa → registracija na pregledu → potvrda e-pošte → prijava → odjava → ponovno slanje potvrde → reset lozinke.

## P0-13 sigurnost
Supabase advisors (read-only): 10× RLS bez politika (namjerno, samo service role), 5× funkcije s promjenjivim search_path, audit_log_chain i rbac_guard izvršive preko RPC-a (SECURITY DEFINER), leaked-password protection isključena. Sve P1/P2, bez migracije dok Igor ne odobri.
