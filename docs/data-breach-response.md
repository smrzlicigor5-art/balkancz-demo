# Balkanis – postupak u slučaju povrede osobnih podataka (GDPR čl. 33 i 34)

Datum: 15. 12. 2026. · **NACRT.** Nije pravno mišljenje. Odgovorna osoba: vlasnik (voditelj obrade). Oznake: **[KOD]** potvrđeno u kodu · **[ODLUKA]** · **[STRUČNJAK]** · **[NEPROVJ.]**.

## 1. Što je povreda

Svaki događaj koji dovodi do slučajnog ili nezakonitog uništenja, gubitka, izmjene, otkrivanja ili pristupa osobnim podacima. Primjeri za Balkanis:

- tuđi račun ili admin pristup (krađa lozinke, preuzeta e-pošta administratora);
- procurio `SUPABASE_SERVICE_ROLE_KEY` ili drugi ključ (npr. objavljen u javnom repozitoriju, u chatu, u zapisima);
- dokument ili popis upita poslan pogrešnoj osobi, ili javno dostupna datoteka (npr. bucket postavljen kao javan; trenutno `public = false` [KOD]);
- gubitak ili krađa uređaja s prijavljenim adminom ili preuzetim dokumentima;
- greška koda koja korisniku prikazuje tuđe podatke;
- kompromitiran vanjski skript (CDN) koji čita obrazac [KOD: skripte se učitavaju bez SRI];
- nesretno brisanje bez sigurnosne kopije.

## 2. Prvih 60 minuta (zadrži štetu)

1. **Zabilježi vrijeme otkrivanja** i tko je otkrio. Od tog trenutka teče rok od 72 sata.
2. Zaustavi širenje: promijeni lozinku i odjavi sesije; **rotiraj ključ** koji je procurio (Supabase: novi service role ključ; Vercel: nova varijabla; **ključeve unosi vlasnik sam**, ne šalje ih nikome u chat); opozovi pristup suradniku; ako treba, privremeno isključi unos (npr. pauziranje projekta) – po odluci vlasnika.
3. **Ne briši dokaze.** Ne diraj `audit_log` (nepromjenjiv je i služi kao dokaz); sačuvaj zapise (Vercel logs, Supabase logs, e-pošta pružatelja).
4. Obavijesti osobu koja može pomoći tehnički (Claude/Igorov tehnički kontakt) i, po potrebi, odvjetnika.

## 3. Procjena rizika (unutar 24 sata)

Zapiši u evidenciju povreda (točka 6):

- koji podaci (e-mail, ime, telefon, dokument, posebne kategorije – zdravlje, boravak);
- koliko osoba i koje (djeca? ranjive osobe?);
- je li podatak bio šifriran/nečitljiv; je li pristup stvarno ostvaren ili samo mogućnost;
- posljedice (krađa identiteta, diskriminacija, financijska šteta, ugrožavanje boravka);
- jesu li zahvaćeni i podaci koje obrađuje izvršitelj (Supabase, Vercel, Resend) – zatraži njihovo izvješće.

Ishodi:

| Rizik | Obaveza |
|---|---|
| Malo vjerojatno da dovodi do rizika za osobe | Samo interna evidencija (čl. 33(5)) |
| Rizik | **Prijava nadzornom tijelu** (ÚOOÚ) bez nepotrebnog odgađanja, ako je moguće **u roku od 72 sata** od saznanja; ako kasnije, uz obrazloženje kašnjenja |
| Visok rizik | Prijava ÚOOÚ **i obavijest ispitanicima** bez nepotrebnog odgađanja (čl. 34) |

Prijava se podnosi preko ÚOOÚ (usluga „Ohlášení porušení zabezpečení osobních údajů“ na portal.gov.cz; ÚOOÚ preporučuje upoznati se s uputama EDPB-a o primjerima prijava). **Konkretan obrazac i kanal potvrditi na uoou.gov.cz prije prvog slučaja** [NEPROVJ.]. [STRUČNJAK] odlučuje ako je ocjena rizika sporna.

## 4. Sadržaj prijave ÚOOÚ-u (čl. 33(3))

Opis povrede (kategorije i približan broj osoba i zapisa) · kontakt voditelja (ili osobe za podatke) · vjerojatne posljedice · poduzete i predložene mjere. Podaci se mogu dostavljati u fazama.

## 5. Obavijest korisnicima (čl. 34)

Jednostavnim jezikom (hr/ro/en ili jezik korisnika): što se dogodilo, koji su podaci zahvaćeni, što je poduzeto, što korisnik treba učiniti (npr. promijeniti lozinku, paziti na poruke), kontakt. Ne obećavati što se ne zna.

Predložak (skraćen):

> Predmet: Obavijest o povredi zaštite podataka
> Dana [datum] otkrili smo da [kratki opis]. Zahvaćeno je: [podaci]. Podaci [su/nisu] bili izloženi trećima. Poduzeli smo: [mjere]. Preporučujemo: [koraci]. Za pitanja: [e-mail]. Možete podnijeti pritužbu češkom Úřadu pro ochranu osobních údajů (ÚOOÚ).

## 6. Evidencija povreda (čl. 33(5)) – obrazac

| Polje | Sadržaj |
|---|---|
| Br., datum/vrijeme saznanja | |
| Tko je otkrio / kako | |
| Opis i uzrok | |
| Zahvaćeni podaci i broj osoba | |
| Procjena rizika (nizak / rizik / visok) i obrazloženje | |
| Mjere zadržavanja | |
| Prijava ÚOOÚ (da/ne, datum, razlog kašnjenja) | |
| Obavijest ispitanicima (da/ne, datum) | |
| Mjere da se ne ponovi | |

Čuvati s evidencijama obrade; preporuka roka čuvanja: 3 godine (prijedlog).

## 7. Obaveze prema izvršiteljima i suradnicima

- Izvršitelji (Supabase, Vercel, Resend) moraju bez nepotrebnog odgađanja prijaviti povredu voditelju (čl. 33(2)); provjeriti da DPA to sadrži [NEPROVJ.].
- Suradnik koji posumnja na povredu javlja vlasniku **odmah** i u roku najviše 24 sata, čak i ako nije siguran (`collaborator-confidentiality.md`).

## 8. Kontakti (upisati)

| Uloga | Kontakt |
|---|---|
| Voditelj obrade (vlasnik) | [ODLUKA] |
| Tehnička podrška | [ODLUKA] |
| Odvjetnik za zaštitu podataka | [ODLUKA] |
| ÚOOÚ | uoou.gov.cz (kanal za prijavu potvrditi) |

## 9. Prijedlozi koji nisu provedeni

- Upozorenje o neobičnoj aktivnosti (npr. više uzastopnih neuspjelih prijava admina) – zahtijeva izmjenu; čeka odobrenje.
- Zapis radnji admina u `audit_log` (otvaranje dokumenta, pregled upita) – bez njega teško je dokazati što je bilo dostupno pri povredi (`gdpr-audit.md`, R7).
