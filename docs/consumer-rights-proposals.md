# Balkanis – potrošačka prava: analiza i prijedlozi (prije uključivanja naplate)

Datum: 15. 12. 2026. · **PRIJEDLOZI. Ništa nije provedeno na stranici, u uvjetima ni u kodu.** Nije pravno mišljenje; sve točke s oznakom [STRUČNJAK] mora potvrditi češki odvjetnik. Oznake: **[KOD]** · **[ODLUKA]** · **[STRUČNJAK]** · **[NEPROVJ.]**.

**Dopune 15. 12. 2026. (prema primjedbama vlasnika):** (1) dodan zákon 159/2026 Sb. i novi § 1830a OZ (elektronički odustanak, od 1. 1. 2027.), (2) ispravljena analiza reklamacija – 30 dana je zakonski rok po § 19 odst. 3 zákona 634/1992 Sb., (3) odredbe § 1826a, 1829, 1832, 1834, 1836, 1837 ponovno provjerene (sekundarni izvori; službena zbirka nije bila dostupna → [STRUČNJAK]), (4) klijent se razlikuje po **stvarnoj svrsi narudžbe**, ne po IČO-u. Službene poveznice: https://e-sbirka.gov.cz/sb/2026/159 (tekst se u ovom okruženju nije učitao) i https://coi.gov.cz/pro-podnikatele/informace-pro-prodejce-zbozi-a-sluzeb/reklamace-zbozi-a-sluzeb/ (potvrđuje 30 dana i pisanu potvrdu). Tehnička razrada: `payment-compliance-specification.md`.

Izvori: odredbe češkog Občanského zákoníku (zákon 89/2012 Sb.) čitane preko podnikatel.cz i epravo.cz (točno znanje članka 1829–1837 provjereno u tim izvorima; zakonyprolidi.cz nije bio dostupan), zákon 563/1991 Sb. i 235/2004 Sb. za računovodstvo. Tekst zakona nisam čitao u službenoj zbirci (e-Sbírka vraća praznu stranicu u ovom okruženju); za § 1830a i § 19 ZoOS vidjeti `payment-compliance-specification.md`, odjeljak 1.1.

## 1. Kako klasificirati naše usluge

**Ne klasificiram ih automatski kao digitalni sadržaj.** Digitalni sadržaj je podatak izrađen i isporučen u digitalnom obliku (npr. preuzeta datoteka). Naše usluge u pravilu izvršavaju **ljudi** (tumačenje dopisa, objašnjenje ugovora, pomoć s obrascem, rezervacija termina, pratnja), a ishod se isporučuje elektronički. To je **usluga** s elektroničkom isporukom. Posljedica: izuzeće za digitalni sadržaj (§ 1837 písm. l) ne vrijedi; vrijedi pravilo za usluge (§ 1837 písm. a). **[STRUČNJAK]** treba potvrditi za mješovite slučajeve (npr. prijevod dokumenta kao datoteka).

| Skupina usluga | Primjeri | Priroda | Napomena |
|---|---|---|---|
| **A. Elektronički isporučeno objašnjenje** | Objašnjenje platne liste, ugovora o radu (postoje u kodu) | Usluga koju izvrši osoba; rezultat tekst | Plaćanje isključeno; cijene fiktivne [KOD] |
| **B. Administrativna usluga s koracima** | Popunjavanje obrasca, rezervacija termina, slaganje paketa | Usluga kroz vrijeme (djelomično izvršenje moguće) | Izračun razmjernog dijela cijene |
| **C. Usluga vezana uz datum** | Pratnja u OAMP-u, terenska asistencija | Usluga s točno određenim terminom | Otkaz blizu termina; troškovi putovanja |
| **D. B2B (poslodavci)** | Evidencija, koordinacija, onboarding | Poduzetnik prema poduzetniku | Potrošačka pravila ne vrijede ako klijent naručuje za svoju djelatnost; **određuje se prema stvarnoj svrsi narudžbe, ne prema IČO-u** (OSVČ koji naručuje privatno je potrošač) – izjava o svrsi u narudžbi, vidi specifikaciju 1.2 [STRUČNJAK] |

Napomena: OSVČ koji naručuje za svoju djelatnost može se po novijim pravilima u nekim slučajevima štititi slično potrošaču – odvjetnik treba potvrditi pravilo za našu skupinu klijenata [STRUČNJAK, NEPROVJ.].

## 2. Prijedlozi po temama

### 2.1 Odustajanje od ugovora

- **Pravilo [provjereno u izvorima]:** potrošač može odstupiti od ugovora sklopljenog na daljinu u roku od **14 dana**, bez navođenja razloga; za usluge rok počinje sklapanjem ugovora (§ 1829 odst. 1). Ako potrošač nije poučen, rok se produžuje (do jedne godine i 14 dana).
- **Prijedlog:** u svakoj ponudi i potvrdi narudžbe jasno (jednostavnim jezikom, 8 jezika) navesti: pravo na odustanak 14 dana; kako odustati (bilo kakva jasna izjava, npr. e-mail; obrazac nije obavezan); kome; što se vraća i kada. Priložiti vlastiti predložak obrasca (neobavezno).
- **Od 1. 1. 2027. (zákon 159/2026 Sb., novi § 1830a OZ):** kod ugovora sklopljenih online obvezan je i **elektronički odustanak u dva koraka** – gumb „Odstoupit od smlouvy“ (ili jednako jasno), pa potvrda gumbom „Potvrdit odstoupení od smlouvy“; gumb istaknut i dostupan cijelo vrijeme roka; potrošač unosi ime, podatke o ugovoru i e-kontakt; trgovac bez odgode potvrđuje prijem u tekstualnom obliku sa sadržajem izjave te datumom i vremenom slanja; prije ugovora poučiti o gumbu. Odustanak e-poštom (§ 1830) i dalje vrijedi. Izvor: sekundarni (pravano.cz, radapartner.cz), [NEPROVJ.] doslovni tekst, [STRUČNJAK]. **Naplata se ne smije uključiti bez ove funkcije.**
- **Rok povrata novca:** nakon odustanka vratiti uplatu istim načinom plaćanja u zakonskom roku (14 dana od obavijesti o odustanku – vrijednost [STRUČNJAK] potvrditi iz § 1832).

### 2.2 Početak pružanja usluge prije isteka roka za odustajanje

Većina naših usluga je hitna (rok iz dopisa), pa će korisnik htjeti početak odmah. Ključno **[provjereno u izvorima]**:

- Poduzetnik smije početi s uslugom unutar 14 dana **samo na temelju izričite zahtjeva potrošača u tekstualnom obliku**.
- Ako potrošač nakon početka odstupi, **plaća razmjerni dio cijene** za dotad pruženo (§ 1834); mora biti obaviješten o toj obvezi prije sklapanja ugovora.
- Pravo na odustanak **prestaje tek kad je usluga u potpunosti pružena**, i to samo ako je potrošač prije toga dao izričit pristanak da se počne unutar roka i ako je poduzetnik prije ugovora **poučio** da tim izvršenjem pravo prestaje (§ 1837 písm. a).
- Ako nema pristanka i poduke, ne počinjati prije isteka 14 dana (osim ako klijent prihvati čekanje).

**Prijedlog tehničkog rješenja (zahtijeva izmjenu koda, nije provedeno):** u koraku narudžbe dva odvojena okvira, zapisana u bazu s verzijom teksta i vremenom (`consents`, vrsta npr. `service_start`):

> ☐ Izričito zahtijevam da Balkanis počne s uslugom odmah, prije isteka roka za odustajanje od 14 dana.
> ☐ Znam da, ako usluga bude u potpunosti pružena, gubim pravo na odustanak; a ako odustanem prije završetka, platit ću razmjerni dio cijene za ono što je do tada učinjeno.

Okviri nisu unaprijed označeni, a bez prvog okvira narudžba ne počinje izvršenje.

### 2.3 Potvrda narudžbe

- Nakon narudžbe odmah poslati e-poštom (trajni medij) potvrdu: usluga, opseg, ukupna cijena (s PDV-om ili oznaka da pružatelj nije obveznik PDV-a), datum, kako odustati, kontakt, način reklamacije. Ako je dan zahtjev za rani početak i pristanak, i to potvrditi.
- Gumb za narudžbu mora jasno upućivati na obvezu plaćanja (npr. „Naručujem uz obvezu plaćanja“) – zahtjev za ugovor na daljinu [STRUČNJAK: točan § i formulacija].
- Danas: e-pošta potvrde upita ima samo referentni broj, a aplikacijski Resend je isključen u produkciji [KOD]. Za potvrdu narudžbe treba uključiti aplikacijsku e-poštu (izmjena konfiguracije i upis u registar izvršitelja) [ODLUKA].

### 2.4 Transparentnost cijena

- Katalog prikazuje cijene „od …“ za 120 usluga i stoji da konačna cijena ovisi o složenosti [KOD: `catalog.js`]. To je informacija, a ne ponuda. **Prijedlog:** prije plaćanja klijent prima **pisanu ponudu s konačnom cijenom**, opsegom (što je uključeno i što nije), rokom isporuke, trajanjem, PDV-om i mogućim dodatnim troškovima (prijevodi, ovjere, putni troškovi).
- Cijena u CZK; ništa se ne naplaćuje što nije u ponudi (zabrana dodatnih plaćanja bez izričitog pristanka potrošača).
- Dok su cijene fiktivne, to ostaje jasno označeno („Fiktivna cijena za prikaz“) i naplata ostaje isključena [KOD].
- Besplatno prvo objašnjenje: izričito navesti što uključuje i da ne vodi automatski u plaćenu uslugu.

### 2.5 Reklamacije i pritužbe

- **Ispravak:** 30 dana nije interni standard nego **zakonski rok** (§ 19 odst. 3 zákona 634/1992 Sb.): reklamacija, uključujući otklanjanje nedostatka, mora biti riješena i potrošač obaviješten najkasnije u 30 dana od podnošenja, osim ako se potrošač i trgovac ne dogovore o duljem roku (dogovor mora biti zapisan). Po isteku roka potrošač ima prava kao kod neotklonjivog nedostatka (odustanak ili razumno sniženje). Trgovac mora izdati **pisanu potvrdu** o podnošenju (datum, sadržaj, traženi način rješenja, kontakt). Izvor: podnikatel.cz (verzija od 20. 8. 2025.), [STRUČNJAK] primjena na naše usluge.
- **Prijedlog postupka:** potvrda prijema odmah pri podnošenju (ne tek u 3 radna dana), pisani ishod, nadzor roka u sustavu (`complaints.due_at`), odgovorna osoba, pisani zapis.
- Navesti: kome (e-mail), što priložiti (broj narudžbe, opis), što se događa (ispravak, ponovno izvršenje, djelomičan ili puni povrat).
- Izvansudsko rješavanje potrošačkih sporova: navesti **Českou obchodní inspekci (ČOI)** – već stoji u Uvjetima, točka 10 [KOD]; provjeriti točne podatke i poveznicu pri pregledu [NEPROVJ.].
- Evidencija reklamacija (datum, predmet, rješenje) 3 godine (prijedlog).

### 2.6 Povrat novca

- **Razlog:** odustanak (2.1), reklamacija (2.5), neizvršenje, dvostruka naplata.
- **Pravila:** isti način plaćanja; razmjerni iznos pri odustanku nakon početka; puni iznos ako nije započeto; rok [STRUČNJAK]; bilježiti u `refunds` (tablica i auditirani tok već postoje [KOD], pružatelj plaćanja nije odabran).
- **Usluge tipa C:** definirati prag (npr. otkaz ≥ 48 sati prije termina besplatan; kasnije naknada za stvarno nastale troškove) [ODLUKA] [STRUČNJAK].

### 2.7 Izdavanje računa

- Za svaku plaćenu narudžbu izdati račun/dokument s podacima pružatelja (ime, IČO, adresa), opisom usluge, datumom, iznosom, PDV statusom [ODLUKA: je li pružatelj obveznik PDV-a – A1.3].
- Slanje e-poštom (zahtijeva aplikacijsku e-poštu). Računi se čuvaju prema zakonu (5 ili 10 godina; vidi `data-retention-policy.md`). Danas izdavanje računa **nije riješeno** [KOD: nema modula; `B1.6`].
- Pitanje za računovođu: oblik dokumenta, numeriranje, izdavanje kad plaćanje ide preko pružatelja i obračun 50/50 sa suradnicima (tko je izdavatelj prema klijentu).

## 3. Tekst Uvjeta i obrazaca: što bi trebalo promijeniti prije naplate (prijedlozi)

| Mjesto | Danas | Prijedlog | Razina |
|---|---|---|---|
| Uvjeti, točka 6 | „Naplata nije uključena.“ [KOD] | Cjelovit tekst: poduka o odustanku, rani početak i razmjerni dio, povrat, pružatelj plaćanja, račun | **P0 za naplatu** |
| Uvjeti, točka 10 | E-mail i ČOI | Dodati postupak reklamacije i rokove | **P0 za naplatu** |
| Narudžba (`index.html`, usluge) | Gumb „Naruči objašnjenje“, demo | Dva okvira iz 2.2, potvrda narudžbe, oznaka obveze plaćanja | **P0 za naplatu** |
| Katalog | „od“ cijene | Rečenica da konačnu cijenu potvrđuje pisana ponuda (djelomično postoji) | P1 |
| E-pošta potvrde | Samo referenca | Potvrda narudžbe s uputom o odustanku | **P0 za naplatu** |

## 4. Otvorena pitanja za odvjetnika

1. Je li usluga s ishodom u obliku elektroničkog teksta „usluga“ ili „digitalni sadržaj“ prema § 1837? (Mi predlažemo: usluga.)
2. Točan tekst poduke o odustanku i pristanka na rani početak; dokazivanje pristanka okvirom u obrascu.
3. Primjena § 19 ZoOS (30 dana, pisana potvrda) na naše usluge i posebnosti reklamacije usluge čiji je ishod tekst.
4. Kvalifikacija klijenta po stvarnoj svrsi narudžbe (OSVČ, poslodavac plaća) i postupak kod dvojbe.
5. Oznaka gumba za narudžbu (§ 1826a) i gumba za odustanak (§ 1830a, od 1. 1. 2027.), uključujući jezik oznake.
6. Račun/PDV: tko izdaje račun klijentu kad suradnik izvršava uslugu (model 50/50).

## 5. Povezano

`launch-checklist.md` (B), `gdpr-audit.md` (R4 – privole), `data-retention-policy.md` (računovodstveni rokovi).
