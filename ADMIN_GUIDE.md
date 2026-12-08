# BalkanCZ – upute za administratora

Ove upute su za osobu bez programerskog iskustva. Sve što ovdje piše radi se u pregledniku, bez programiranja i bez novog objavljivanja stranice.

## 1. Kako ući u administraciju

1. Otvori adresu portala i dodaj `/admin` na kraj (npr. `https://…vercel.app/admin`, kasnije `https://balkancz.eu/admin`).
2. Prijavi se e-mailom i lozinkom svog BalkanCZ računa. Račun mora imati potvrđen e-mail i administratorsku ulogu.
3. **Dvofaktorska prijava (obavezna):**
   - Prvi put: pokazat će se QR kod. Na mobitelu otvori aplikaciju za autentifikaciju (Google Authenticator, Microsoft Authenticator ili 2FAS), skeniraj kod i upiši 6 znamenki koje aplikacija prikazuje.
   - Svaki sljedeći put: nakon lozinke upiši 6 znamenki iz aplikacije.
   - Ako izgubiš mobitel: drugi administrator ti u Supabaseu (Authentication → Users → tvoj račun → MFA factors) može obrisati faktor, pa ponovno skeniraš novi QR kod.
4. Odjava: gumb **Odjava** gore desno.

Tko je administrator? Račun čiji je e-mail upisan u Vercel varijablu `ADMIN_EMAILS` **ili** kojem je u kartici **Korisnici** postavljena uloga *administrator*.

## 2. Kartice

| Kartica | Čemu služi |
|---|---|
| Pregled | Broj novih i otvorenih upita i narudžbi (stvarni brojevi iz baze). |
| Upiti | Čitanje upita, otvaranje dokumenata, odgovor korisniku, promjena statusa, traženje dodatnih dokumenata, interne bilješke. |
| Narudžbe | Demo narudžbe objašnjenja (platna lista, ugovor). Stvarna naplata nije povezana. |
| Korisnici | Popis računa, uloga (korisnik/administrator), zahtjevi za brisanje, brisanje računa. |
| Sadržaj | Članci za Aktualno, Posao, Dokumenti, Porezi i Oglasi. |
| Obrasci | Dodavanje službenih obrazaca (poveznica na stranicu institucije). |
| Početna | Tekstovi početne stranice na svih 7 jezika. |
| Prijevodi | Svi tekstovi portala na svih 7 jezika. |
| Postavke | Kontakt podaci, cijene, cjenik, uključivanje dijelova portala. |
| GDPR | Zahtjevi korisnika za pristup ili brisanje podataka. |
| E-mail | Stanje slanja e-mailova, testna poruka, popis poslanih obavijesti. |
| Čuvanje podataka | Brisanje starih dokumenata iz zatvorenih upita. |
| Audit log | Zapis svih administratorskih radnji (tko, što, kada). |

## 3. Odgovaranje na upite

1. **Upiti** → klikni na upit da se otvori.
2. Pročitaj opis. **Otvori dokument** otvara dokument na 10 minuta (poveznica zatim istječe).
3. Upiši **Odgovor korisniku**. Korisnik ga čita u svom računu (*Moj račun → Moji upiti*). E-mailom dobiva samo obavijest da je stigao odgovor, ne i sam tekst.
4. Po potrebi promijeni **Status**: Novo → U obradi → Zatvoreno. Korisnik dobiva e-mail o promjeni statusa na svom jeziku.
5. **Interna bilješka** je samo za tim; korisnik je nikad ne vidi.
6. **Zatraži dodatne dokumente**: korisnik dobiva obavijest i u svom računu vidi poruku s gumbom za prilaganje dokumenta.
7. Kad korisnik doda dokument ili poruku, dobit ćeš e-mail obavijest, a poruka se vidi u upitu.

## 4. Objavljivanje aktualnosti i članaka

1. **Sadržaj** → odaberi rubriku (Aktualno, Posao, Dokumenti, Porezi, Oglasi) → **+ Novi zapis**.
2. Ispuni polja na **hrvatskom** (obavezno), zatim po želji klikni ostale jezike i upiši prijevod. Prazni jezici prikazuju hrvatski tekst.
3. **Pravni status** (važno kod zakona):
   - *Na snazi*: zakon već vrijedi.
   - *Usvojeno, primjena kasnije*: usvojeno, ali vrijedi od budućeg datuma.
   - *Prijedlog*: još nije usvojeno; tako se i prikazuje.
   - *Informacija*: opći savjet.
4. **Službeni izvor**: poveznica na službenu stranicu (mora počinjati s `https://`). Ne objavljuj neprovjerene vijesti.
5. **Status**: *Skica* (nije javno), *Objavljeno* (vidljivo na portalu za oko minutu) ili *Arhivirano* (skriveno, ali sačuvano).
6. **Ugrađeni članci** (oni koji su već bili na portalu) su ispod popisa. Tekst im mijenjaš gumbom **Uredi tekst**, a gumbom **Sakrij** ih skidaš s portala.

## 5. Dodavanje obrazaca

**Obrasci** → **+ Novi zapis** → upiši naziv, čemu služi, kome je namijenjen, gdje se predaje, češki naziv, skupinu i **poveznicu na službeni obrazac**. Spremi kao *Objavljeno*. Obrazac se pojavljuje na stranici Obrasci; poveznicu vide prijavljeni korisnici.

Neslužbeni predlošci (izjave, kupoprodajni ugovori, punomoći) dio su koda (`templates.js`). Nisu pravno provjereni i tako su označeni na portalu.

## 6. Mijenjanje prijevoda i početne stranice

- **Početna**: svi tekstovi početne stranice. Gore odaberi jezik, promijeni tekst i klikni **Spremi**. Za hrvatski mijenjaš izvorni tekst.
- **Prijevodi**: isto, za cijeli portal. Pretraži po riječi (npr. „Kontakt”).
- **Vrati izvorno** briše tvoju izmjenu i vraća tekst iz koda.
- Izmjene se na portalu vide za oko minutu (osvježi stranicu).

## 7. Postavke portala

- **Kontakt podaci**: e-mail, telefon, WhatsApp i adresa za sekciju „Trebaš konkretnu pomoć” i podnožje. Prazno polje se ne prikazuje.
- **Cijene objašnjenja**: stvarna cijena u Kč. Dok je prazno, prikazuje se fiktivna demo cijena s oznakom.
- **Cjenik ostale pomoći**: stavke cjenika na početnoj. Dok je prazan, prikazuju se fiktivne cijene s oznakom.
- **Funkcionalnosti**: uključivanje i isključivanje prikaza plaćenih objašnjenja. AI chat, stvarna naplata, pretplate i javni oglasi korisnika isključeni su u kodu i ne mogu se uključiti odavde dok ne budu dovršeni i pravno provjereni.

## 8. Korisnici i GDPR

- **Korisnici**: vidiš e-mail, ime, jezik, je li e-mail potvrđen, ima li 2FA, broj upita i zahtjeve.
- **Uloga**: korisnik ili administrator. Sebi ne možeš ukloniti ulogu.
- **Obriši**: briše račun, sve njegove upite, poruke i dokumente. Za potvrdu treba upisati `OBRIŠI`. Plaćene narudžbe se zadržavaju zbog računovodstvenih propisa; tada se račun ne briše, a to piše u poruci.
- **GDPR**: zahtjevi za brisanje stižu ovdje i e-mailom. Rok za odgovor je **najviše mjesec dana**. Brisanje izvrši u kartici Korisnici, a ovdje označi *Riješeno*. Izvoz podataka korisnik radi sam u svom računu (*Preuzmi moje podatke*) i to se bilježi automatski.

## 9. Čuvanje podataka

**Čuvanje podataka** → upiši broj dana (npr. 365) → **Provjeri** → **Obriši**. Brišu se samo dokumenti iz **zatvorenih** upita starijih od zadanog broja dana. Upiti i odgovori ostaju. Rok čuvanja određuje vlasnik i mora ga upisati u politiku privatnosti.

## 10. Aktiviranje budućih funkcionalnosti

| Funkcionalnost | Kako |
|---|---|
| Stvarno slanje e-mailova korisnicima | Verificiraj domenu u Resendu i postavi varijable (DEPLOYMENT_GUIDE.md, odjeljak 4). |
| Stvarna naplata | Zahtijeva programiranje (pružatelj plaćanja, webhook) i pravnu provjeru uvjeta. Za sada ostaje isključena. |
| AI chat | Zahtijeva promjenu koda (`site.config.js`, `features.chat`), API ključ i provjeru privatnosti. |
| CV / biografija | Stranica „Uskoro” već postoji; sam alat tek treba izraditi. |

## 11. Povezivanje domene balkancz.eu

Postupak je u `DEPLOYMENT_GUIDE.md`, odjeljak 6. Ukratko: kupi domenu (ne radi se automatski) → Vercel → Project → Settings → Domains → dodaj `balkancz.eu` → kod registrara domene upiši DNS zapise koje Vercel prikaže → u Supabaseu postavi Site URL → u Resendu verificiraj domenu.
