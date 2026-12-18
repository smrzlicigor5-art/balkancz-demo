# Predlošci e-pošte za Supabase (potvrda gumbom)
Služba: Supabase Dashboard → Authentication → Email Templates. Predlošci nisu u repozitoriju Supabasea, pa ih Igor kopira ručno, **tek kad kod s gumbom bude objavljen na produkciji** (inače stari tok prestaje raditi).

1. **Confirm signup**: Subject iz prve linije komentara u `confirm-signup.html`; u polje Message body zalijepi HTML.
2. **Reset password**: isto s `reset-password.html`.
3. Authentication → URL Configuration: **Site URL = `https://balkanis.eu`**. Redirect URLs neka ostanu uski (bez `**` zamjenskih znakova). Predlošci koriste `{{ .SiteURL }}`, a ne `{{ .RedirectTo }}`, namjerno: adresa u e-poruci tako ne može biti usmjerena na tuđu stranicu.
4. Ne koristiti `{{ .ConfirmationURL }}` (troši token pri otvaranju skenera).
5. `{{ .Data.language }}` dolazi iz metapodataka korisnika (aplikacija ga šalje pri registraciji); ako ga nema, stranica koristi jezik preglednika.
6. Poruka je namjerno višejezična (8 kratkih redaka + jedan gumb) jer Supabase ima jedan predložak po vrsti.

Test prije aktivacije na produkciji: nakon objave koda i promjene predložaka registriraj testnu adresu (Gmail), provjeri da link vodi na `https://balkanis.eu/?confirm=…`, da stranica pokaže gumb (token se ne troši dok ne klikneš), da klik prijavljuje, a drugi klik na isti link javlja "nije valjan ili je već iskorišten". Ponovi za reset lozinke.
Test na previewu: u primljenom linku zamijeni samo domenu domenom previewa (token_hash ne ovisi o domeni).

Povratak ako nešto ne radi: vrati prethodni zadani predložak (`{{ .ConfirmationURL }}`); stari tok i dalje radi jer aplikacija i dalje čita `detectSessionInUrl`.
