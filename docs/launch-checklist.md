# Balkanis – kontrolna lista: javno pokretanje (23. 12. 2026.) i aktivacija naplate

Verzija: 15. 12. 2026. · Ovo je radna lista obveza, ne pravno mišljenje. Stupac „Stanje“ kaže što sam stvarno provjerio u kodu ili konfiguraciji; „nije provjereno“ znači da nemam podatak. Oznake: **[T]** radi Igor, **[C]** radi Claude nakon tvog „da“, **[O]** treba odvjetnik/računovođa.

Pravilo: naplata, AI asistent i posredovanje pri zapošljavanju ostaju isključeni dok ovdje ne piše drukčije i dok ti ne odobriš.

## A. Prije javnog pokretanja

### A1. Identifikacija pružatelja i živnost

| Br. | Stavka | Tko | Stanje | Gotovo |
|---|---|---|---|---|
| A1.1 | Ime/naziv, IČO, sjedište/adresa pružatelja upisani u `site.config.js` (polja `name`, `ico`, `city`, `address`) | [T] podaci, [C] upis | **Prazno** u kodu; Uvjeti točka 1 prikazuju `{provider}`, Privatnost kontrolora | ☐ |
| A1.2 | Živnostenské oprávnění izdano i obor potvrđen (obor 70, 69 prema pitanju 1 za odvjetnika) | [T], [O] | **Nije provjereno** | ☐ |
| A1.3 | Je li pružatelj obveznik PDV-a; kako se prikazuju cijene (s PDV-om ili bez) | [O] računovođa | Nije provjereno | ☐ |
| A1.4 | Kontakt e-mail na stranici je pravi (sada demo adresa), po mogućnosti `info@balkanis.eu`; telefon/WhatsApp samo ako ih netko stvarno prati | [T], [C] | `site.config.js`: `email` je demo adresa; preusmjeravanje na `info@` nije postavljeno | ☐ |
| A1.5 | Prije bilo kakve promjene DNS-a u WEDOS-u javiti mi (zbog Resend zapisa) | [T] | — | ☐ |

### A2. Tekstovi i pravni pregled

| Br. | Stavka | Tko | Stanje | Gotovo |
|---|---|---|---|---|
| A2.1 | Pregled češkog odvjetnika: Uvjeti, Privatnost, katalog (opći uvjeti cjenika), pravilnik, opisi opsega | [O] | Dokument za odvjetnika spreman (`docs/podklad-pro-advokata.cs.md`) | ☐ |
| A2.2 | Odobrene P1 izmjene teksta (rječnik „objašnjenje“) objavljene u svih 8 jezika | [C] nakon tvog „da“ | Implementirano na grani `faza9-pravni-audit`, **nije u main** | ☐ |
| A2.3 | Rumunjski Uvjeti usklađeni (točke 11–13, 2, 4, 6, 8) | [C] | Implementirano na grani; nije u main | ☐ |
| A2.4 | Izvorni govornici pregledaju prijevode uvjeta (sr, bs, mk, uk, ro, cs, en) | [T] | Prijevode je radio Claude; nisu provjereni | ☐ |
| A2.5 | Uklanjanje `noindex` (zaglavlje u `vercel.json` i `robots.txt`) tek na dan pokretanja | [C] po tvom „da“ | `noindex` je uključen (`vercel.json`) | ☐ |
| A2.6 | Kratki opisi opsega po kategoriji u katalogu (neobavezno) | [C] po odobrenju | Samo interni dokument (`docs/legal-service-scopes.md`) | ☐ |

### A3. GDPR

| Br. | Stavka | Tko | Stanje | Gotovo |
|---|---|---|---|---|
| A3.1 | Rok čuvanja dokumenata odlučen i upisan (`retention`, po želji `retentionDays`) | [T] odluka, [O], [C] upis | **Prazno**; Privatnost sadrži `{retention}` | ☐ |
| A3.2 | Privatnost kaže da se e-mail adresa šalje Resendu pri potvrdi računa (Resend se koristi u produkciji za Supabase Auth); sada piše „ako su uključeni“ | [C] po odobrenju | Resend je **stvarno aktivan** (domena balkanis.eu verificirana, EU regija) | ☐ |
| A3.3 | Ugovori o obradi podataka s obrađivačima (Supabase, Vercel, Resend) prihvaćeni u njihovim računima | [T] | Nije provjereno | ☐ |
| A3.4 | Evidencija aktivnosti obrade (čl. 30 GDPR-a): jednostavna tablica (što, zašto, tko, koliko dugo) | [C] priprema, [T] potvrda | Ne postoji | ☐ |
| A3.5 | Postupak za zahtjeve ispitanika (pristup, brisanje) i za incident s podacima (obavijest nadzornom tijelu ÚOOÚ) | [C] priprema, [O] | Brisanje računa postoji u sustavu (`api/_erase.js`); pisani postupak ne postoji | ☐ |
| A3.6 | Posebne kategorije (npr. zdravlje u dokumentima): izričiti pristup u obrascu | [C] | Postoji u obrascu i Privatnosti (čl. 9 st. 2 t. a) | ☑ |
| A3.7 | Spremanje podataka u pregledniku (jezik u `localStorage`): ocijeniti treba li obavijest | [O] | Samo postavka jezika; nema analitike (provjereno pretragom koda) | ☐ |
| A3.8 | Povjerljivost i pristup: pristup dokumentima samo dodijeljenim suradnicima, MFA za admina | [C] | Postoje uloge (RBAC), dnevnik pristupa i MFA za admina | ☑ |

### A4. Suradnici

| Br. | Stavka | Tko | Stanje | Gotovo |
|---|---|---|---|---|
| A4.1 | Pisani ugovor sa svakim suradnikom: opseg (opisi usluga), zabrana zastupanja/pravnog savjeta, povjerljivost i obrada podataka, pravila evidencije | [T] uz [O] | Ugovori ne postoje; pravilnik je spreman | ☐ |
| A4.2 | Status suradnika (OSVČ/zaposlenik) i podjela prihoda 50/50: porezni i ugovorni okvir | [O] računovođa/odvjetnik | Nije provjereno | ☐ |
| A4.3 | Suradnici pročitali pravilnik (`docs/legal-service-boundaries.md`) i potvrdili | [T] | Pravilnik nije još poslan | ☐ |
| A4.4 | Nema „partnera“ koji nude pravnu procjenu osim upisanog advokata | [C] | `partners` i `experts` su prazni | ☑ |

### A5. Tehnika i hosting

| Br. | Stavka | Tko | Stanje | Gotovo |
|---|---|---|---|---|
| A5.1 | Vercel plan: Hobby je namijenjen nekomercijalnoj upotrebi; prije komercijalnog pokretanja potreban je plan koji to dopušta (Pro) ili druga platforma | [T] odluka | Hobby, 12 funkcija (granica) | ☐ |
| A5.2 | Brisanje probnih računa (`misterflik@…`, `nemamposla+probni1@…`); tuđe račune ne diramo | [T] „ok“ za brisanje | Postoje | ☐ |
| A5.3 | `node tests/ui-check.js` pokrenuo Igor | [T] | Nije pokrenuto | ☐ |
| A5.4 | Pravi kontakt za podršku i pregled upita (tko odgovara, koliko brzo) | [T] | Nije definirano | ☐ |
| A5.5 | **Mapa `docs/` se poslužuje javno** (provjereno 15. 12.: `balkanis.eu/docs/PRAVNIK_UVJETI.md` vraća sadržaj; `.vercelignore` isključuje samo `tests`, `supabase`, `NASTAVAK.md`). Prije spajanja grane odlučiti: dodati `docs` u `.vercelignore` ili pravne dokumente (audit, pravilnik, opseg, dokument za odvjetnika) držati izvan javno dostupne mape. Inače bi interna pravna analiza bila dostupna svakome tko zna adresu | [T] odluka, [C] izmjena | **Otvoreno; nije mijenjano** (zabranjena promjena konfiguracije bez odobrenja) | ☐ |

## B. Prije aktivacije naplate

Naplata se ne aktivira bez tvog izričitog „da“. Sve dolje mora biti gotovo prije prvog stvarnog plaćanja klijenta.

### B1. Pravni uvjeti za potrošače

| Br. | Stavka | Tko | Stanje | Gotovo |
|---|---|---|---|---|
| B1.1 | Uvjeti točka 6 dovršeni: pružatelj plaćanja, rok isporuke, izdavanje računa | [C] tekst, [O] | Piše „naplata nije uključena“ | ☐ |
| B1.2 | **Pravo na odustanak (14 dana)** i digitalni sadržaj koji se isporučuje odmah: prije plaćanja klijent izričito pristaje i potvrđuje gubitak prava na odustanak ako je usluga isporučena | [O], [C] tekst | Otvoreno pitanje u uvjetima i dokumentu za odvjetnika | ☐ |
| B1.3 | **Reklamacije i pritužbe**: pisani postupak (kome, kojim kanalom, u kojem roku odgovaramo, što se dogodi), vidljiv klijentu | [O], [C] tekst | Uvjeti točka 10 spominje samo e-mail i ČOI | ☐ |
| B1.4 | Izvansudsko rješavanje potrošačkih sporova (ČOI) navedeno | [C] | Postoji u točki 10 | ☑ |
| B1.5 | Cijena prikazana prije narudžbe s PDV-om/bez PDV-a, ukupan iznos, što je uključeno | [C] | Prikazuje se opseg i cijena; fiktivne cijene označene | ☐ |
| B1.6 | Potvrda narudžbe i račun e-poštom; čuvanje računa prema računovodstvenim propisima | [C] tehnički, [O] | Računovodstveni podaci spomenuti u Privatnosti; izdavanje računa nije riješeno | ☐ |
| B1.7 | Prestanak oznake „fiktivne cijene“ tek kada su stvarne cijene (`price`) upisane i potvrđene | [T] cijene, [C] upis | `price: null`, koristi se `demoPrice` | ☐ |

### B2. Plaćanje

| Br. | Stavka | Tko | Stanje | Gotovo |
|---|---|---|---|---|
| B2.1 | Račun kod pružatelja plaćanja otvoren i verificiran; IBAN i API ključevi unose se samo ti, u servis | [T] | Plaćanja u produkciji isključena | ☐ |
| B2.2 | Test s probnim plaćanjem; zatim jedno stvarno malo plaćanje i povrat | [T] i [C] | Testovi u test načinu rada | ☐ |
| B2.3 | Pravila povrata i prigovora na uplatu | [O] | Nisu napisana | ☐ |
| B2.4 | Obračun sa suradnicima (50/50): način, rokovi, dokumentacija, porezi | [O] računovođa | Tablice obračuna postoje u bazi; poslovni i porezni okvir nije provjeren | ☐ |
| B2.5 | Evidencija stvarno izvršenih usluga uz svaku naplatu (pravilnik, točka 8) | [T] suradnici | Pravilnik opisuje; nije uvedeno u praksu | ☐ |

### B3. Granice koje se ne mijenjaju bez odobrenja

- AI asistent ostaje isključen (`features.chat: false`).
- Nema posredovanja pri zapošljavanju ni povezivanja radnika i poslodavaca.
- Nema zastupanja ni sastavljanja podnesaka s argumentacijom.
- Cijene se ne mijenjaju bez tvoje odluke.

## C. Redoslijed koji preporučujem

1. Ti: podaci pružatelja, živnost, kontakt e-mail (A1).
2. Ja: nakon tvog „da“ spojiti odobrene tekstove (A2.2, A2.3) i dopuniti Privatnost (A3.2).
3. Odvjetnik: pregled paketa (A2.1); ja unosim njegove izmjene.
4. Ti: odluka o hostingu (A5.1), ugovori sa suradnicima (A4), rok čuvanja (A3.1).
5. Pokretanje 23. 12. samo ako su A1, A2.1, A3.1 i A5.1 završeni.
6. Naplata nakon B1 i B2.

## D. Faza 10 – završna lista po prioritetu (GDPR, zaštita dokumentacije, potrošači)

Ažurirano 15. 12. 2026. Izvori: `gdpr-audit.md`, `consumer-rights-proposals.md`. Stupac „Tko“: [T] vlasnik, [C] Claude (nakon odobrenja), [O] odvjetnik/računovođa.

### P0 – prije javnog pokretanja 23. 12. (blokade)

| Br. | Stavka | Tko | Stanje |
|---|---|---|---|
| P0-1 | Objaviti hotfix `.vercelignore` (grana `hotfix-vercelignore-docs`) i potvrditi da `balkanis.eu/docs/...` vraća 404 | [T] odobrenje, [C] provjera | Pripremljeno, **nije objavljeno** |
| P0-2 | Repozitorij `balkancz-demo` učiniti privatnim (prije slanja ijedne od novih grana); `MAKE_SETUP.md` arhivirati | [T] | Javan |
| P0-3 | Podaci pružatelja (ime, IČO, adresa), živnost i obor, radni `info@balkanis.eu` kao kanal za prava ispitanika | [T] | Prazno |
| P0-4 | Rok čuvanja odlučen i upisan (`retention`, `retentionDays`) | [T], [O] | Prazno |
| P0-5 | Tekst obrasca: izričita privola za osjetljive podatke u dokumentu + zapis privole s verzijom (zahtijeva izmjenu koda, prijedlog) | [C] po odobrenju, [O] | Nije provedeno |
| P0-6 | DPA-ovi prihvaćeni (Supabase, Vercel, Resend), mehanizam prijenosa zapisan u `processor-register.md` | [T], [O] | Neprovjereno |
| P0-7 | Privatnost: Resend kao aktivan, CDN/fontovi, podaci trećih osoba, djeca, identitet voditelja | [C] tekst, [O] pregled | Nije provedeno |
| P0-8 | Pravni pregled Uvjeta/Privatnosti i paketa za odvjetnika (A2.1) | [O] | Dokument spreman |
| P0-9 | Odluka o hostingu (Vercel Hobby je nekomercijalan) | [T] | Otvoreno |

### P1 – prije pristupa suradnika ili uskoro nakon pokretanja

| Br. | Stavka | Tko |
|---|---|---|
| P1-1 | Zapis radnji admina u `audit_log` (pregled upita, otvaranje dokumenta, brisanje, izvršenje brisanja) | [C] po odobrenju |
| P1-2 | Ugovori/izjave o povjerljivosti, status suradnika, MFA sučelje za partnere (`collaborator-confidentiality.md`) | [T], [O], [C] |
| P1-3 | DPIA screening (1 stranica) i potvrda da DPO nije obavezan | [O] |
| P1-4 | Vlastiti hosting fontova i biblioteka ili SRI umjesto CDN-ova | [C] po odobrenju |
| P1-5 | Sigurnosne kopije: provjera plana/roka, popis obrisanih korisnika za obnovu | [T], [C] |
| P1-6 | Brisanje testnih računa i podataka (9 upita, 7 narudžbi, 6 računa, 13 datoteka) | [T] „ok“ |
| P1-7 | Odluka što ulazi u izvoz (bilješke, poruke); preimenovati `balkancz-data.json` | [T], [O] |
| P1-8 | Plan Vercel/Supabase prema komercijalnoj upotrebi; brisanje starih deploymenta | [T] |
| P1-9 | `node tests/ui-check.js` | [T] |

### P2 – poboljšanja

| Br. | Stavka |
|---|---|
| P2-1 | Zakazani **izvještaj** o isteku rokova čuvanja (bez brisanja), zatim po odobrenju brisanje |
| P2-2 | Migracija za savjetnik Supabasea: `search_path`, EXECUTE na trigger funkcijama, zaštita od procurjelih lozinki (ovisno o planu) |
| P2-3 | Trajno rješenje za `rate_limits` (pohrana umjesto memorije procesa) |
| P2-4 | Rok čuvanja za `audit_log` i arhiviranje s novim početnim hashom |
| P2-5 | Ispravak podataka i ograničenje obrade u računu |
| P2-6 | Pregled prijevoda uvjeta i privatnosti od izvornih govornika |

### Prije aktivacije naplate (dodatno uz P0–P1)

| Br. | Stavka | Tko |
|---|---|---|
| N-1 | Pravo na odustanak, rani početak i razmjerni dio, povrat: tekstovi i okviri u narudžbi (`consumer-rights-proposals.md`) | [C], [O] |
| N-2 | Postupak reklamacija i potvrda narudžbe e-poštom (uključiti aplikacijsku e-poštu uz upis u registar izvršitelja) | [T], [C] |
| N-3 | Pisana ponuda s konačnom cijenom prije plaćanja; stvarne cijene umjesto fiktivnih | [T], [C] |
| N-4 | Račun i PDV status, način obračuna 50/50 | [O] |
| N-6 | Gumb za odustanak (§ 1830a OZ, zákon 159/2026 Sb., od 1. 1. 2027.), zakonski rok reklamacija 30 dana (§ 19 ZoOS), klasifikacija po svrsi narudžbe, sprječavanje dvostrukog povrata/naplate/isplate – tehnička specifikacija `payment-compliance-specification.md` | [T], [C], [O] |
| N-5 | Pružatelj plaćanja, IBAN i ključevi (unosi vlasnik); naplata ostaje isključena do izričitog „da“ | [T] |
