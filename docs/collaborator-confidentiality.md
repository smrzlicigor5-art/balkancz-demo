# Balkanis – povjerljivost i pravila za suradnike, partnere i stručnjake

Datum: 15. 12. 2026. · **NACRT.** Nije pravno mišljenje; ugovor mora pregledati odvjetnik. Dopunjuje `legal-service-boundaries.md` (što suradnik smije reći) ovim dokumentom (što smije raditi s podacima). Oznake: **[KOD]** · **[ODLUKA]** · **[STRUČNJAK]** · **[NEPROVJ.]**.

## 1. Stanje danas

- U sustavu postoje uloge `super_admin`, `partner`, `collaborator`, `external_expert`, `client`; dodjela je samo preko super admina uz MFA i zapis u dnevnik; vanjski stručnjak ima obavezan rok isteka [KOD: `rbac_roles.sql`].
- Suradnik u „Moj rad“ vidi **samo dodijeljene predmete bez imena, e-maila, telefona i dokumenata** (`api/work.js`) [KOD].
- Pristup administraciji (`?view=admin`) imaju samo računi u `ADMIN_EMAILS` (trenutno dva računa; pretpostavljam da oba pripadaju vlasniku) uz obavezni MFA u produkciji [KOD].
- **Nema ugovora sa suradnicima, nema potpisanih izjava o povjerljivosti, MFA sučelja za partnere** (upis postoji, sučelje ne) [KOD/dokumentacija].

Zaključak: dok suradnici ne dobiju pristup osobnim podacima, rizik je nizak. **Prije prve dodjele pristupa podacima moraju biti ispunjeni uvjeti iz točke 3.**

## 2. Status suradnika (odluka, utječe na GDPR)

| Status | Uloga prema GDPR-u | Što treba |
|---|---|---|
| Zaposlenik/osoba pod uputama voditelja | Postupa po uputama voditelja (čl. 29) | Izjava o povjerljivosti + upute |
| Samostalni suradnik (OSVČ) koji radi samo po uputama | Obično izvršitelj (čl. 28) | Ugovor o obradi (DPA) + povjerljivost |
| Partner koji sam određuje svrhe (npr. vlastiti klijenti) | Moguće zajednički voditelj (čl. 26) ili samostalni voditelj | Pravni dogovor [STRUČNJAK] |

Odluku o statusu i podjeli prihoda 50/50 daje vlasnik uz računovođu/odvjetnika [ODLUKA] [STRUČNJAK].

## 3. Preduvjeti prije pristupa osobnim podacima

1. Potpisan ugovor/izjava iz točke 5 (povjerljivost, upute, sankcije).
2. **MFA aktivan** za sve s pristupom osobnim podacima (matrica dozvola to traži; sučelje za partnere ne postoji [KOD]) – dok ga nema, bez pristupa podacima.
3. **Pristup po predmetu**, ne općenito: dodjela predmeta, vremenski ograničeno za vanjske stručnjake [KOD].
4. Individualni račun (zajednički računi nisu dopušteni) [KOD: matrica dozvola].
5. Pročitan `legal-service-boundaries.md` i potvrđeno.
6. Upućeni u postupak povrede (`data-breach-response.md`).
7. Evidencija pristupa admina: danas pregled upita i otvaranje dokumenta **nisu zapisani** u dnevnik [KOD]; prije proširenja pristupa predložiti i, po odobrenju, uvesti zapis (`gdpr-audit.md`, R7).

## 4. Pravila rada (za sve s pristupom)

**Smije:** otvarati samo dodijeljene predmete i dokumente; raditi iz sustava; koristiti podatke samo za dodijeljeni zadatak; bilježiti napomene bez nepotrebnih podataka.

**Ne smije:**

- preuzimati dokumente na privatne uređaje, e-poštu ili oblake, snimati zaslon ili ih fotografirati;
- slati dokumente ili podatke preko WhatsAppa, Telegrama, privatne e-pošte, alata umjetne inteligencije ili prevoditelja na webu (**ne lijepiti podatke klijenata u vanjske AI/prevoditeljske alate**);
- dijeliti pristup ili zaporku; koristiti javni Wi-Fi bez zaštite; ostaviti prijavljen uređaj bez nadzora;
- razgovarati o predmetima izvan tima; kontaktirati klijenta izvan dogovorenog kanala;
- otvarati predmete radi znatiželje, poznanika ili članova obitelji;
- zadržati podatke nakon završetka suradnje.

**Obaveze:** prijaviti vlasniku odmah (najviše 24 h) svaku sumnju na povredu, izgubljeni uređaj, pogrešno poslanu poruku ili tuđi pristup; prijaviti sukob interesa; zaštititi uređaj (zaključavanje, ažuriranja, šifriranje diska).

## 5. Izjava o povjerljivosti (predložak za odvjetnika)

> **Izjava o povjerljivosti i zaštiti osobnih podataka**
>
> Ja, [ime i prezime], u svojstvu [suradnik / partner / vanjski stručnjak] za [naziv pružatelja, IČO], izjavljujem:
>
> 1. Podatke klijenata (identitet, kontakt, dokumenti, sadržaj predmeta) koristit ću isključivo za zadatke koje mi je dodijelio voditelj.
> 2. Podatke neću otkrivati, kopirati, prenositi ni čuvati izvan sustava koji mi je odobren, osim uz pisani nalog voditelja.
> 3. Pridržavat ću se pravila o povjerljivosti, sigurnosti i postupanja u slučaju povrede (dokumenti [naziv]).
> 4. O sumnji na povredu obavijestit ću voditelja bez odgađanja, najkasnije u roku od 24 sata.
> 5. Obveza povjerljivosti traje i nakon prestanka suradnje [bez vremenskog ograničenja / do …]. Pri prestanku vratit ću ili izbrisati sve podatke i pristupe.
> 6. Znam da kršenje može imati ugovorne i zakonske posljedice (naknada štete, odgovornost prema propisima o zaštiti osobnih podataka).
> 7. Ne pružam pravne usluge niti zastupam klijente izvan opsega koji je izričito opisan u pravilniku [naziv].
>
> Datum, mjesto, potpis.

Za status izvršitelja potreban je zaseban ugovor o obradi (čl. 28(3)) koji sadrži: predmet i trajanje, vrstu podataka, upute voditelja, povjerljivost, mjere sigurnosti, podizvršitelje, pomoć voditelju, brisanje/vraćanje, reviziju. [STRUČNJAK]

## 6. Prekid suradnje (offboarding)

1. Opozvati ulogu u sustavu istog dana (dnevnik bilježi opoziv) [KOD].
2. Provjeriti da nema preuzetih datoteka; potvrda brisanja potpisom.
3. Promijeniti zajedničke tajne ako ih je ikad bilo.
4. Zapisati datum i osobu.

## 7. Što još treba odlučiti

1. Status svakog suradnika i podjela prihoda (50/50) [ODLUKA] [STRUČNJAK].
2. Tko je odgovoran za odobravanje pristupa (danas: vlasnik).
3. Je li potrebna zasebna polica osiguranja odgovornosti [STRUČNJAK].
