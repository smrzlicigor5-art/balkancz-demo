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
