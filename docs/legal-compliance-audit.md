# Balkanis.eu – pravni audit administrativnih usluga

Datum: 15. 12. 2026. · Status: **nacrt za pregled vlasnika i češkog odvjetnika** · Ovo nije pravno mišljenje.

> **POVIJESNI DOKUMENT (stanje PRIJE implementacije, 15. 12. 2026.).** Ovo je prvi audit. Brojke, „staro → novo“ tablica i popis prioriteta opisuju stanje **prije** izmjena. Sadašnje stanje je u `docs/legal-audit-phase2.md` (ispravci i provedene izmjene), `docs/legal-service-scopes.md` (opseg 120 usluga), `docs/launch-checklist.md` (obaveze) i `docs/podklad-pro-advokata.cs.md` (pitanja za odvjetnika).
>
> | | Prvi audit (prije) | Sadašnje stanje (grana `faza9-pravni-audit`) |
> |---|---|---|
> | Klasifikacija 120 usluga | 24 GREEN, 69 YELLOW, 27 ORANGE, 0 RED | 24 GREEN, 89 YELLOW, 7 ORANGE (23, 44, 50, 51, 103, 105, 120), 0 RED; **preliminarno** |
> | Usluge 5 i 23 | tretirane kao „nejasne“ | postoje na službenim stranicama (MZV; MUP/IPC); br. 5 YELLOW uvjetno, br. 23 ORANGE (vidi phase2, točka 0.1) |
> | Tekstovi (riječi „procjena/analiza/pregled“) | prijedlog | **provedeno na grani**, ne na produkciji (`main`/balkanis.eu nepromijenjeni) |
> | Rumunjski Uvjeti | 10 točaka (nedostaju 11–13) | 13 točaka (na grani) |
> | Opis opsega usluga | ne postoji | `docs/legal-service-scopes.md` (interno) |
> | Podaci o pružatelju, živnost, obor | nepoznato | **i dalje otvoreno** (obaveza vlasnika) |

U ovoj fazi (prvi audit) nije mijenjano ništa na stranici. Prijedlozi iz točaka 6 i 8 su kasnije provedeni na grani nakon odobrenja vlasnika; tamo gdje se razlikuju od ovog teksta, vrijedi phase2.

## 0. Sažetak

- Stranica je pravno već dobro postavljena: jasno kaže da nije odvjetnički ured, da ne zastupa, da ne jamči ishod, a AI savjetnik je isključen. Većina rizika nije u strukturi, nego u **nekoliko riječi** i u **nekoliko usluga čiji opseg treba zapisati**.
- Od 120 usluga (**stanje prvog audita, zastarjelo; sadašnje je 24 / 89 / 7 / 0 – vidi tablicu na vrhu**): **24 GREEN, 69 YELLOW, 27 ORANGE, 0 RED**. Nijednu uslugu nije trebalo brisati. RED nema po nazivu, ali postaje RED čim se izvede izvan opsega (npr. zastupanje, pisanje argumentacije, procjena uvjeta).
- Najvažnije: (1) provjeriti živnost i oboru; (2) zamijeniti nekoliko riječi koje sugeriraju savjet („analiza“, „procjena slučaja“, „pregled ugovora“, „sljedeći korak“, „priprema odgovora“); (3) zapisati opseg usluga u interni pravilnik (`docs/legal-service-boundaries.md`).
- Izvori koje si naveo **ne znače sve što bi se moglo pročitati**: Pl. ÚS 30/21 se ne odnosi na obor 70, a obor 70 ima uži sadržaj od „administrativne pomoći strancima“. Detalji u točki 2.

## 1. Stanje produkcijske stranice prije implementacije

Pregledano: repozitorij (`main`, objavljeno na https://balkanis.eu), hrvatski izvornik svih tekstova, katalog usluga, uvjeti, privatnost, obrazac za upit. Na živoj stranici posebno provjereno: uvjeti i stranica Vize na srpskom, te uvjeti na engleskom. Ostali jezici su prijevodi hrvatskog izvornika; značenje je isto, ali riječ po riječ nisam ih sve ručno prošao (vidi točku 10, „Što nisam provjerio“).

- Katalog „Vize i boravak“: 120 usluga u 10 kategorija s cijenama „od …“. Katalog sadrži samo **nazive i cijene**, nema opisa po usluzi. Opseg usluga u to vrijeme nije bio zapisan; sada je zapisan interno u `docs/legal-service-scopes.md` (klijentu nije vidljiv).
- Besplatno: prvo objašnjenje dopisa ureda; službeni obrasci se samo povezuju.
- Plaćeno (fiktivne cijene, naplata isključena): objašnjenje platne liste i ugovora o radu; dodatna pomoć.
- AI savjetnik („Digitalni Znalac“): isključen (`features.chat: false`), tekstovi postoje u kodu ali se ne prikazuju.
- Podaci o pružatelju usluge (ime, IČO, adresa) nisu upisani. Partneri i stručnjaci: nema ih (`partners: []`, `experts: []`).

## 2. Provjera pravnih izvora iz tvog zadatka

Provjereno na javnim izvorima (ČAK, Ústavní soud, Nejvyšší soud, businessinfo.cz, epravo.cz). Tekst zakona nije dohvaćen s jednog izvora (zakonyprolidi.cz), pa su citati iz drugih službenih ili stručnih stranica.

| Izvor | Što je stvarno | Primjenjivost na Balkanis |
|---|---|---|
| Zákon č. 85/1996 Sb., o advokacii | § 1 odst. 2: pravne usluge su zastupanje pred sudovima i drugim tijelima, obrana, davanje pravnih savjeta, sastavljanje isprava, pravne analize i druge oblike pravne pomoći, ako se obavljaju sustavno i uz naknadu. § 2: nuđenje ili pružanje pravnih usluga bez ovlaštenja je zabranjeno; zabranjeno je i nuđenje ili posredovanje usluge koju bi pružala osoba bez ovlaštenja. | **Glavna granica.** Posebno „davanje pravnih savjeta“, „sastavljanje isprava“ i „pravne analize“ moraju se čuvati izvan našeg opsega. |
| Zákon č. 455/1991 Sb., živnostenský zákon | Osnova za volnu živnost; sadržaj oboru uređuje NV 278/2008. | Potrebno je imati stvarno ohlašenu živnost i obor koji pokriva naše usluge. **Ne znam imaš li je.** |
| NV č. 278/2008 Sb., příloha 4, obor 70 | Obor 70: „Služby v oblasti administrativní správy, zejména sekretářské a podobné služby“ te organizacijsko-gospodarske usluge (ne uključuje potrošački kredit i građevinski nadzor). | Obor 70 **ne spominje strance ni boravišne postupke**. Pokriva li opisane usluge (npr. popunjavanje obrazaca za OAMP) je pitanje tumačenja – pravno pitanje za odvjetnika. |
| NV 278/2008, obor 69 (prijevodi) | „Překlady … pro účely cestovního ruchu, mezinárodního styku, obchodního jednání“. Iz oboru su izuzeta sudska i upravna tumačenja. | Neovjereni prijevodi su moguće pod obor 69, ali sadržaj oboru je uzak. Ovjereni prijevod radi sudski prevoditelj; mi ga samo organiziramo. |
| Nález Ústavního soudu Pl. ÚS 30/21 | Odnosi se na **obor 80** „Poskytování služeb pro právnické osoby a svěřenské fondy“, ne na obor 70. Sud je odbio prijedlog ombudsmana za ukidanje, uz obrazloženje da definirane djelatnosti nisu pravne usluge. Prema vijestima o odluci, sud je upozorio da se poduzetnik ipak može „otklizati“ u pravne usluge. | **Posredno.** Potvrđuje da obsah volne živnosti ne daje pravo na pravne usluge. Ne potvrđuje izravno naš model. Nemoj ga navoditi kao dokaz da je naš model dopušten. |
| Usnesení Nejvyššího soudu 5 Tdo 409/2024 (30. 5. 2024.) | Kazneni predmet o neovlaštenom poslovanju (§ 251 tr. zák.) zbog pružanja pravnih usluga: zastupanja članova zadruge pred upravnim tijelima, bez upisa u imenik odvjetnika. | **Važno za RED granicu.** Pokazuje da neovlašteno zastupanje pred tijelima može biti kazneno djelo, a ne samo prekršaj. Čvrst argument za pravilo „ne zastupamo“. |

Zaključak: izvori **podupiru** granicu koju si postavio (administrativna pomoć da, pravno savjetovanje i zastupanje ne). Ne dokazuju da je svaka naša usluga u dopuštenom opsegu: to ovisi o obliku živnosti i o tome kako se usluge stvarno izvode.

## 3. Postojeće pravne zaštite

Što već postoji na stranici i funkcionira:

- **Uvjeti, točka 3:** besplatno objašnjenje dopisa nije pravni savjet ni zastupanje, ne jamči ishod, ne uključuje pisanje odgovora, prijevod ni komunikaciju s uredom umjesto klijenta.
- **Uvjeti, točka 4 i obrasci po uslugama:** platna lista i ugovor o radu: izričito „nije uključeno“ provjera obračuna i individualna pravna procjena ugovora.
- **Uvjeti, točka 9:** hitni slučajevi se upućuju instituciji ili ovlaštenom odvjetniku.
- **Uvjeti, točka 12 (nova):** ograničenje odgovornosti i „ne zamjenjuju savjet odvjetnika ni poreznog savjetnika“.
- **Podnožje svake stranice:** „Nismo odvjetnički ured ni porezni savjetnici.“
- **Stranica Vize:** „Balkanis ne izdaje vize … niti jamči pozitivan ishod“, „regulirano pravno savjetovanje i zastupanje prepušta se ovlaštenim advokatima“, „pratnja bez pravnog zastupanja“, „usluge ne uključuju posredovanje pri zapošljavanju, ustupanje radnika ili regulirano pravno zastupanje“.
- **Bez jamstava ishoda** i bez obećanja uspjeha.
- AI savjetnik isključen.

To je dovoljno dobra osnova. **Ne preporučujem dodavanje novih upozorenja po stranici.**

## 4. Klasifikacija svih 120 usluga

Kako je razvrstano:

- **GREEN:** organizacija, termini, skeniranje, prijava na tečaj, provjera statusa, organizacija prijevoda i ovjere, B2B evidencija i koordinacija. Nema doticaja s pravnom procjenom.
- **YELLOW:** popunjavanje službenih obrazaca i priprema paketa dokumenata prema službenom popisu; informacije o javnim postupcima; pratnja. Dopušteno uz jasan opseg (vidi pravilnik).
- **ORANGE:** usluge čija je jezgra u pravnoj procjeni (je li klijent ispunio uvjete, koji status odabrati, smije li promijeniti posao, odgovor na poziv ureda) ili neodređenog opsega. Dopuštene samo kao tehnička priprema, uz dodatnu provjeru odvjetnika.
- **RED:** nijedna usluga **po nazivu**. U dijelu 4.2 su aktivnosti koje bi bile RED.

Za kategorije i za svaku uslugu u tablici je definirano što uključuje (opseg po kategoriji), što izričito ne uključuje i kada se klijent upućuje stručnjaku. Opseg po kategoriji vrijedi za sve usluge u njoj; stupac „Napomena“ prepisuje poseban slučaj.

### 4.1 Opseg po kategoriji

| Kategorija | Uključuje | Ne uključuje | Upućuje se odvjetniku kada |
|---|---|---|---|
| Kratkoročne vize | priprema paketa i popisa dokumenata prema uputama konzulata/MV; rezervacija; organizacija prijevoda | procjena hoće li viza biti odobrena; izbor vrste vize | klijent pita „imam li pravo“, ili je ranije odbijen |
| Dugoročne vize | priprema zahtjeva i dokumenata po službenom popisu | procjena uvjeta; izbor svrhe | uvjeti nisu jasni iz službenog popisa |
| Boravišne dozvole | tehničko popunjavanje obrasca prema podacima klijenta; paket dokumenata; praćenje rokova koje klijent donese | procjena ispunjenosti uvjeta; strategija zahtjeva; argumentacija | klijent traži procjenu uvjeta ili postoji prethodno odbijanje |
| Boravak građana EU | registracija i prijave po službenom popisu | tumačenje prava EU, statusa člana obitelji | sumnja u srodstvo/status |
| Trajni boravak | organizacija dokaza i dokumenata | izračun razdoblja boravka, prekida i uvjeta | izračun rokova |
| Promjene i prijave u OAMP-u | standardne prijave i obrasci | savjetovanje o posljedicama za status | klijent pita što prijava znači za boravak |
| Potvrde, dokumenti i komunikacija | termini, skeniranje, datová schránka (tehnički), organizacija prijevoda/ovjere/apostillea | sastavljanje podnesaka, argumentacija, punomoć | ured traži izjavu ili obrazloženje |
| Informativne konzultacije | opće informacije o službenim postupcima; činjenično objašnjenje dopisa | savjet što klijent treba učiniti u svom slučaju | pitanja „što da radim / imam li pravo“ |
| Ostala pomoć | opseg dogovoren unaprijed i zapisan | sve što je zastupanje ili pravna analiza | neodređen zahtjev |
| B2B poslodavci | evidencija, praćenje isteka, koordinacija, višejezična komunikacija, organizacija termina | posredovanje pri zapošljavanju, ustupanje radnika, pravna mišljenja | pitanja o radnom pravu |

### 4.2 Što bi bilo RED (izvan opsega)

Aktivnosti koje se **ne smiju** obavljati ni pod kojim nazivom usluge:

- zastupanje pred OAMP-om ili drugim tijelom na temelju punomoći;
- sastavljanje žalbe, odvolání, prigovora ili drugog podneska s argumentacijom;
- procjena ispunjava li klijent zakonske uvjete (za boravak, vizu, trajni boravak, spajanje obitelji);
- odabir vrste vize/boravka/svrhe umjesto klijenta;
- tumačenje posljedica odluke ureda;
- pravna procjena valjanosti ugovora ili dokumenta;
- porezno savjetovanje (npr. koji oblik OSVČ-a se isplati).

### 4.3 Usluge i nazivi izvan kataloga s posebnim rizikom

| Gdje | Tekst | Klasa | Napomena |
|---|---|---|---|
| Fiktivni cjenik dodatne pomoći | „Priprema odgovora na češkom“ | ORANGE | Sastavljanje odgovora instituciji može biti „sastavljanje isprava“ (§ 1 odst. 2 zákona o advokacii). Prijedlog: „Prijevod tvog odgovora na češki“. |
| Fiktivni cjenik | „Pomoć pri pokretanju OSVČ“ | ORANGE | Izbor vrste živnosti i poreznog režima je savjetovanje. Prijedlog: „Administrativna pomoć pri prijavi OSVČ“ (prijepis podataka u obrazac). |
| Uvjeti, točka 5 | „pripremu odgovora na češkom … pomoć pri pokretanju OSVČ“ | ORANGE | Ista dva izraza. |
| Postavke: `partnerServices` | „Pravna procjena ugovora o radu“ | RED za Balkanis | Smije se nuditi samo ako je pružatelj upisani advokat; inače je to upravo ono što zabranjuje § 2 odst. 3. Trenutno nema partnera, pa se ne prikazuje. Prije prvog partnera provjeriti da je advokat u imeniku ČAK. |
| Postavke: `partnerServices` | „Stručna provjera obračuna plaće“ | YELLOW | Smije je raditi mzdová účetní/računovođa, nije pravna usluga. Partner mora biti stručno kvalificiran. |
| Stranica `experts` | „Stručnjaci za ovu situaciju“ | — | Prazno, ne prikazuje se. Kad se popuni, upisani stručnjaci moraju imati odgovarajuće ovlaštenje. |

### 4.4 Tablica svih 120 usluga

Napomena: stupac „Klasa“ vrijedi za uslugu u opsegu iz tablice 4.1. Ako se usluga izvede izvan tog opsega, svaka je RED.

| # | Usluga | Cijena | Klasa | Napomena (rizik i granica) | Kad uputiti stručnjaku |
|---|---|---|---|---|---|
| 1 | Turistička viza | od 1.490 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 2 | Viza za posjet obitelji | od 1.490 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 3 | Viza za posjet prijateljima | od 1.490 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 4 | Poslovna viza | od 1.990 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 5 | Viza za kratkotrajno zaposlenje | od 1.990 Kč | ORANGE | **Ispravak (2. faza):** službeno postoji kao schengensko vízum „Zaměstnání“ (MZV); traži se dokaz svrhe (povolení k zaměstnání ÚP ČR osim iznimki). Preliminarno YELLOW samo za varijantu u kojoj klijent već ima dokaz svrhe; procjena potrebe dozvole je izvan opsega. Vidi `legal-audit-phase2.md`, točka 0.1. | Pitanje o dozvoli/iznimci; traženje poslodavca |
| 6 | Viza za liječenje | od 1.990 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 7 | Viza za sportska događanja | od 1.490 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 8 | Viza za kulturna događanja | od 1.490 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 9 | Viza za kratkotrajno obrazovanje | od 1.490 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 10 | Aerodromska tranzitna viza | od 990 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 11 | Administrativna pomoć za višekratnu vizu | od 1.990 Kč | YELLOW | Priprema zahtjeva i popisa dokumenata prema službenim uputama konzulata/MV. Ne procjenjujemo hoće li viza biti odobrena. | — |
| 12 | Priprema dokumentacije za poziv stranca | od 790 Kč | YELLOW | Samo priprema dokumenata pozivatelja prema službenom obrascu. | — |
| 13 | Obiteljska viza | od 2.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 14 | Poslovna viza za poduzetnike | od 3.490 Kč | ORANGE | Uvjeti za poduzetništvo (živnost) su pravno složeni; mi samo slažemo dokumente. | Kad klijent pita je li poslovni plan/živnost dovoljan |
| 15 | Studentska viza | od 2.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 16 | Viza za sezonski rad | od 2.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 17 | Viza za stručnu obuku | od 2.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 18 | Viza za kulturne aktivnosti | od 2.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 19 | Viza za sportske aktivnosti | od 2.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 20 | Viza za liječenje | od 2.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 21 | Working Holiday viza | od 2.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 22 | Viza za dodatno obrazovanje | od 2.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 23 | Izvanredna radna viza | od 2.990 Kč | ORANGE | **Ispravak (2. faza):** službeno „Dlouhodobé mimořádné pracovní vízum“, samo za sudionike vladinog programa (BiH, Gruzija, Moldavija, Sj. Makedonija, Ukrajina); poslodavac ne smije biti agencija rada. Ostaje ORANGE (program, zabrana posredovanja). Vidi `legal-audit-phase2.md`, točka 0.1. | Klijent bez potvrde o programu; poslodavac je agencija |
| 24 | Produženje dugoročne vize | od 1.490 Kč | YELLOW | Priprema zahtjeva prema službenom popisu dokumenata. Ne biramo vrstu vize umjesto klijenta. | — |
| 25 | Zaměstnanecká karta – zaposlenička kartica | od 2.990 Kč | YELLOW | Priprema paketa dokumenata i popunjavanje obrasca prema podacima klijenta. Ne procjenjujemo ispunjava li klijent zakonske uvjete. | — |
| 26 | Modrá karta – plava karta | od 3.490 Kč | YELLOW | Priprema paketa dokumenata i popunjavanje obrasca prema podacima klijenta. Ne procjenjujemo ispunjava li klijent zakonske uvjete. | — |
| 27 | Spajanje obitelji – sloučení rodiny | od 3.490 Kč | ORANGE | Uvjeti spajanja (srodstvo, smještaj, prihod) su pravna procjena; mi samo popis dokumenata. | Kad se pita „imam li pravo na spajanje“ |
| 28 | Boravak u obiteljske svrhe | od 2.990 Kč | YELLOW | Priprema paketa dokumenata i popunjavanje obrasca prema podacima klijenta. Ne procjenjujemo ispunjava li klijent zakonske uvjete. | — |
| 29 | Boravak radi studiranja | od 2.490 Kč | YELLOW | Priprema paketa dokumenata i popunjavanje obrasca prema podacima klijenta. Ne procjenjujemo ispunjava li klijent zakonske uvjete. | — |
| 30 | Boravak radi poduzetništva | od 3.490 Kč | ORANGE | Povezano s živnošću/poduzetništvom; porezne i pravne posljedice nisu naš posao. | Kad se pita o obliku poslovanja ili porezima |
| 31 | Boravak radi traženja zaposlenja nakon studija | od 2.490 Kč | ORANGE | Ne procjenjujemo ispunjava li klijent uvjete nakon studija. | — |
| 32 | Boravak radi pokretanja poslovne djelatnosti nakon studija ili istraživanja | od 2.490 Kč | ORANGE | Prijelaz studij→poslovanje; ne procjenjujemo ispunjenost uvjeta. | — |
| 33 | Boravak rezidenta druge članice EU | od 3.490 Kč | ORANGE | Složeni uvjeti i odnos prema statusu u drugoj državi EU. | Svako pitanje o uvjetima |
| 34 | Boravak radi znanstvenog istraživanja | od 3.490 Kč | ORANGE | Specifični uvjeti (ugovor s institucijom); samo dokumenti. | — |
| 35 | Boravak radi investiranja | od 4.990 Kč | ORANGE | Visoka vrijednost i složeni uvjeti; samo organizacija dokumenata. | Svako pitanje o uvjetima ulaganja |
| 36 | Boravak radi sporta | od 2.490 Kč | YELLOW | Priprema paketa dokumenata i popunjavanje obrasca prema podacima klijenta. Ne procjenjujemo ispunjava li klijent zakonske uvjete. | — |
| 37 | Boravak radi kulture | od 2.490 Kč | YELLOW | Priprema paketa dokumenata i popunjavanje obrasca prema podacima klijenta. Ne procjenjujemo ispunjava li klijent zakonske uvjete. | — |
| 38 | Boravak radi liječenja | od 2.490 Kč | YELLOW | Priprema paketa dokumenata i popunjavanje obrasca prema podacima klijenta. Ne procjenjujemo ispunjava li klijent zakonske uvjete. | — |
| 39 | ICT kartica – premještaj zaposlenika unutar kompanije | od 4.490 Kč | ORANGE | Premještaj unutar kompanije: pravna pitanja radnog odnosa ostaju izvan opsega. | — |
| 40 | ICT kartica za nositelja iz druge države EU | od 4.490 Kč | ORANGE | Isto kao ICT kartica. | — |
| 41 | Boravak radi dodatnog obrazovanja | od 2.490 Kč | YELLOW | Priprema paketa dokumenata i popunjavanje obrasca prema podacima klijenta. Ne procjenjujemo ispunjava li klijent zakonske uvjete. | — |
| 42 | Registracija građanina EU – Osvědčení o registraci | od 990 Kč | YELLOW | Tehnička priprema prijave/zahtjeva prema službenom popisu. Ne tumačimo pravo EU ni status člana obitelji. | — |
| 43 | Privremeni boravak člana obitelji građanina EU | od 2.490 Kč | ORANGE | Status člana obitelji temelji se na pravu EU; ne procjenjujemo ga. | Kad se sumnja u srodstvo ili status |
| 44 | Trajni boravak građanina EU | od 1.990 Kč | ORANGE | Ne računamo razdoblje boravka umjesto klijenta; koristimo dokaze koje klijent donese. | Kad se pita „ispunjavam li uvjete“ |
| 45 | Trajni boravak člana obitelji građanina EU | od 2.990 Kč | ORANGE | Isto kao privremeni boravak člana obitelji. | — |
| 46 | Produženje boravišne kartice | od 1.490 Kč | YELLOW | Tehnička priprema prijave/zahtjeva prema službenom popisu. Ne tumačimo pravo EU ni status člana obitelji. | — |
| 47 | Zamjena stare boravišne kartice | od 690 Kč | YELLOW | Tehnička priprema prijave/zahtjeva prema službenom popisu. Ne tumačimo pravo EU ni status člana obitelji. | — |
| 48 | Registracija boravka novorođenog djeteta | od 990 Kč | YELLOW | Tehnička priprema prijave/zahtjeva prema službenom popisu. Ne tumačimo pravo EU ni status člana obitelji. | — |
| 49 | Prijava boravka nakon dolaska u Češku | od 490 Kč | GREEN | Tehnička priprema prijave/zahtjeva prema službenom popisu. Ne tumačimo pravo EU ni status člana obitelji. | — |
| 50 | Trajni boravak nakon pet godina | od 3.490 Kč | ORANGE | Računanje pet godina i prekida je pravna procjena; mi samo organiziramo dokaze. | Svako pitanje o izračunu razdoblja |
| 51 | Trajni boravak bliskog člana obitelji građanina EU nakon dvije godine | od 2.990 Kč | ORANGE | Ne procjenjujemo rok od dvije godine ni srodstvo. | — |
| 52 | Trajni boravak maloljetnog djeteta | od 1.990 Kč | YELLOW | Organizacija dokumenata za zahtjev. Ne računamo je li klijent ispunio uvjete (godine, prekidi, jezik). | — |
| 53 | Trajni boravak novorođenog djeteta | od 1.990 Kč | YELLOW | Organizacija dokumenata za zahtjev. Ne računamo je li klijent ispunio uvjete (godine, prekidi, jezik). | — |
| 54 | Dokumentacija za status dugoročnog rezidenta EU | od 1.990 Kč | ORANGE | Uvjeti dugoročnog rezidenta EU su složeni; samo dokumentacija. | — |
| 55 | Organizacija dokaza o prethodnom boravku | od 790 Kč | GREEN | Organizacija dokumenata za zahtjev. Ne računamo je li klijent ispunio uvjete (godine, prekidi, jezik). | — |
| 56 | Pomoć pri prijavi za ispit češkog jezika | od 490 Kč | GREEN | Organizacija dokumenata za zahtjev. Ne računamo je li klijent ispunio uvjete (godine, prekidi, jezik). | — |
| 57 | Produženje valjanosti boravišne kartice | od 990 Kč | YELLOW | Organizacija dokumenata za zahtjev. Ne računamo je li klijent ispunio uvjete (godine, prekidi, jezik). | — |
| 58 | Promjena adrese boravka | od 390 Kč | YELLOW | Popunjavanje službene prijave/obrasca prema podacima klijenta. Ne savjetujemo o posljedicama za status. | — |
| 59 | Prijava sklapanja braka OAMP-u | od 490 Kč | YELLOW | Standardna prijava; ne objašnjavamo posljedice braka za status. | — |
| 60 | Prijava razvoda OAMP-u | od 490 Kč | YELLOW | Standardna prijava; ne objašnjavamo posljedice razvoda za status. | Kad klijent pita što razvod znači za boravak |
| 61 | Prijava gubitka boravišne kartice | od 590 Kč | YELLOW | Popunjavanje službene prijave/obrasca prema podacima klijenta. Ne savjetujemo o posljedicama za status. | — |
| 62 | Prijava krađe boravišne kartice | od 590 Kč | YELLOW | Popunjavanje službene prijave/obrasca prema podacima klijenta. Ne savjetujemo o posljedicama za status. | — |
| 63 | Zamjena oštećene boravišne kartice | od 590 Kč | YELLOW | Popunjavanje službene prijave/obrasca prema podacima klijenta. Ne savjetujemo o posljedicama za status. | — |
| 64 | Promjena poslodavca | od 1.490 Kč | ORANGE | Promjena poslodavca ima uvjete i rokove; ne procjenjujemo smije li klijent promijeniti posao. | Kad klijent pita smije li promijeniti posao |
| 65 | Promjena radne pozicije | od 990 Kč | ORANGE | Isto kao promjena poslodavca; ne procjenjujemo je li promjena dopuštena. | — |
| 66 | Prijava dodatnog zaposlenja | od 990 Kč | ORANGE | Ne procjenjujemo smije li klijent raditi dodatno. | — |
| 67 | Prijava prestanka zaposlenja za nositelje plave karte | od 590 Kč | ORANGE | Prijava prestanka rada; ne savjetujemo o posljedicama za status. | — |
| 68 | Dokumentacija za promjenu svrhe boravka | od 1.990 Kč | ORANGE | Odabir nove svrhe boravka je pravna strategija. Preporuka: preimenovati u „Priprema dokumentacije za promjenu svrhe boravka (prema popisu OAMP-a)“. | Uvijek kad klijent pita koju svrhu odabrati |
| 69 | Produženje zaposleničke kartice | od 1.990 Kč | YELLOW | Popunjavanje službene prijave/obrasca prema podacima klijenta. Ne savjetujemo o posljedicama za status. | — |
| 70 | Produženje plave karte | od 1.990 Kč | YELLOW | Popunjavanje službene prijave/obrasca prema podacima klijenta. Ne savjetujemo o posljedicama za status. | — |
| 71 | Produženje dugoročnog boravka | od 1.490 Kč | YELLOW | Popunjavanje službene prijave/obrasca prema podacima klijenta. Ne savjetujemo o posljedicama za status. | — |
| 72 | Prijava prestanka boravka u Češkoj | od 490 Kč | YELLOW | Standardna prijava; posljedice nisu naš posao. | — |
| 73 | Rezervacija termina u OAMP-u | od 290 Kč | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 74 | Promjena rezerviranog termina | od 190 Kč | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 75 | Zahtjev za potvrdu o trenutnom boravku | od 390 Kč | YELLOW | Standardni zahtjev po službenom obrascu. | — |
| 76 | Zahtjev za pregled prethodnih razdoblja boravka | od 490 Kč | YELLOW | Standardni zahtjev po službenom obrascu. | — |
| 77 | Pomoć pri traženju broja predmeta | od 290 Kč | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 78 | Provjera statusa zahtjeva | od 190 Kč | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 79 | Administrativna pomoć za překlenovací štítek | od 590 Kč | YELLOW | Samo organizacijska pomoć oko potvrde (překlenovací štítek); ne procjenjujemo pravo na nju. | — |
| 80 | Organizacija termina za biometriju | od 290 Kč | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 81 | Organizacija termina za preuzimanje boravišne kartice | od 290 Kč | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 82 | Priprema činjenične dopune dokumentacije | od 590 Kč | ORANGE | Odgovor na „výzvu k doplnění“ je podnesak pred institucijom. Samo prikupljanje i slanje dokumenata koje ured traži, bez obrazloženja. Preporuka: „Prikupljanje dokumenata za dopunu na poziv ureda“. | Kad se traži objašnjenje, žalba ili argument |
| 83 | Skeniranje i digitalizacija dokumentacije | od 190 Kč | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 84 | Popunjavanje službenog obrasca | od 390 Kč | YELLOW | Samo prijepis podataka klijenta u službeni obrazac; klijent provjerava i potpisuje. | — |
| 85 | Provjera potpunosti dokumentacije | od 590 Kč | YELLOW | Samo potpunost prema službenom popisu, ne valjanost ni dostatnost. | Kad se pita „je li ovo dovoljno za odobrenje“ |
| 86 | Tehnička pomoć pri slanju preko datové schránke | od 390 Kč | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 87 | Organizacija ovjerenog prijevoda | od 290 Kč + prijevod | GREEN | Samo organizacija: ovjereni prijevod radi ovlašteni sudski prevoditelj. | — |
| 88 | Organizacija ovjere dokumenata | od 290 Kč + ovjera | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 89 | Organizacija apostille ili superlegalizacije | od 790 Kč + pristojbe | GREEN | Samo organizacija postupka kod nadležnih tijela. | — |
| 90 | Pomoć pri registraciji na integracijski tečaj | od 390 Kč | GREEN | Organizacija, termini, digitalizacija i tehnička pomoć. Bez sastavljanja podnesaka. | — |
| 91 | Pratnja klijenta u OAMP-u, bez pravnog zastupanja | od 690 Kč/sat | YELLOW | Pratnja bez govora u ime klijenta i bez punomoći; prevodi klijentu što ured kaže. | Kad ured traži pravnu izjavu ili punomoć |
| 92 | Prva informativna procjena | Besplatno | YELLOW | Opseg isti kao točka 3 Uvjeta: od koga je dopis, što se traži, rok ako je naveden, postupovni korak naveden u dopisu. | — |
| 93 | Konzultacije prije dolaska u Češku | od 490 Kč | YELLOW | Javno dostupne informacije o službenim postupcima i činjenično objašnjenje dokumenta. Bez savjeta za konkretni slučaj. | — |
| 94 | Informacije o vrstama viza | od 490 Kč | YELLOW | Javno dostupne informacije o službenim postupcima i činjenično objašnjenje dokumenta. Bez savjeta za konkretni slučaj. | — |
| 95 | Informacije o boravišnim dozvolama | od 490 Kč | YELLOW | Javno dostupne informacije o službenim postupcima i činjenično objašnjenje dokumenta. Bez savjeta za konkretni slučaj. | — |
| 96 | Informacije o zapošljavanju stranaca | od 590 Kč | YELLOW | Javne informacije o pravilima za strance; bez procjene konkretnog slučaja. | — |
| 97 | Informacije o postupku promjene poslodavca | od 590 Kč | YELLOW | Javno dostupne informacije o službenim postupcima i činjenično objašnjenje dokumenta. Bez savjeta za konkretni slučaj. | — |
| 98 | Informacije o postupku spajanja obitelji | od 590 Kč | YELLOW | Javne informacije o postupku; ne procjenjujemo je li klijent ispunio uvjete. | — |
| 99 | Informacije o postupku dobivanja trajnog boravka | od 590 Kč | YELLOW | Javne informacije o postupku; ne računamo rokove za klijenta. | — |
| 100 | Izrada administrativnog popisa potrebnih dokumenata | od 490 Kč | GREEN | Javno dostupne informacije o službenim postupcima i činjenično objašnjenje dokumenta. Bez savjeta za konkretni slučaj. | — |
| 101 | Organizacija rokova prema službenim uputama | od 490 Kč | YELLOW | Samo rokovi izričito napisani u dokumentu ili službenoj uputi; ne računamo zakonske rokove. | Kad rok nije naveden u dokumentu |
| 102 | Objašnjenje administrativnog sadržaja dopisa OAMP-a | od 490 Kč | YELLOW | Činjenično objašnjenje sadržaja; ne objašnjavamo pravne posljedice ni strategiju odgovora. | Kad klijent pita što učiniti osim navedenog u dopisu |
| 103 | Online informativna konzultacija – 60 minuta | od 890 Kč | ORANGE | Razgovor uživo ima najveći rizik da prijeđe u individualni pravni savjet. Preporuka: interni scenarij i izričit opis „informativna konzultacija“ (već je u nazivu). | Pitanja „što da radim / imam li pravo“ |
| 104 | Osobna asistencija u OAMP-u na području cijele Češke | od 1.500 Kč + putni troškovi | YELLOW | Isto kao pratnja u OAMP-u (bez zastupanja); putni troškovi izričito navedeni. | — |
| 105 | Ostala individualna administrativna pomoć | Prema dogovoru | ORANGE | Neodređen opseg („prema dogovoru“). Svaki zahtjev se prije ponude razvrsta prema pravilniku; ako je pravna priroda, odbija se ili upućuje. | Prije ponude |
| 106 | Administrativna evidencija stranih zaposlenika | od 199 Kč/zaposlenik mjesečno | GREEN | Evidencija stranih zaposlenika uključuje osobne podatke: potreban ugovor o obradi podataka s poslodavcem. | — |
| 107 | Praćenje isteka boravišnih dozvola | od 149 Kč/zaposlenik mjesečno | GREEN | Podsjetnik poslodavcu, ne pravno jamstvo da su dozvole valjane; poslodavac ostaje odgovoran. | — |
| 108 | Organizacija dokumentacije novog zaposlenika | od 990 Kč | GREEN | Administrativna i organizacijska podrška poslodavcu. Bez posredovanja pri zapošljavanju i bez pravnih mišljenja. | — |
| 109 | Administrativna priprema zaposleničke kartice | od 2.490 Kč | YELLOW | Administrativna i organizacijska podrška poslodavcu. Bez posredovanja pri zapošljavanju i bez pravnih mišljenja. | — |
| 110 | Organizacija produženja boravišnih dozvola | od 1.490 Kč | YELLOW | Administrativna i organizacijska podrška poslodavcu. Bez posredovanja pri zapošljavanju i bez pravnih mišljenja. | — |
| 111 | Administrativna koordinacija dolaska stranaca | od 1.990 Kč | GREEN | Organizacijska koordinacija; ne smije prerasti u posredovanje pri zapošljavanju. | — |
| 112 | Višejezična komunikacija sa zaposlenicima | od 590 Kč/sat | GREEN | Administrativna i organizacijska podrška poslodavcu. Bez posredovanja pri zapošljavanju i bez pravnih mišljenja. | — |
| 113 | Vanjska administrativna podrška HR odjelu | od 4.990 Kč/mjesečno | YELLOW | Vanjska administrativna podrška; bez pravnih mišljenja o radnom pravu. | — |
| 114 | Administrativna pomoć pri onboardingu stranih zaposlenika | od 990 Kč/zaposlenik | GREEN | Administrativna i organizacijska podrška poslodavcu. Bez posredovanja pri zapošljavanju i bez pravnih mišljenja. | — |
| 115 | Organizacija termina u OAMP-u za zaposlenike | od 290 Kč | GREEN | Administrativna i organizacijska podrška poslodavcu. Bez posredovanja pri zapošljavanju i bez pravnih mišljenja. | — |
| 116 | Terenska asistencija diljem Češke | od 1.500 Kč + putni troškovi | YELLOW | Administrativna i organizacijska podrška poslodavcu. Bez posredovanja pri zapošljavanju i bez pravnih mišljenja. | — |
| 117 | Kontrola potpunosti dokumentacije za zaposlenje | od 590 Kč | YELLOW | Samo potpunost prema popisu; ne valjanost ugovora ni uvjeta zaposlenja. | — |
| 118 | Administrativna koordinacija stranih zaposlenika | od 590 Kč/sat | GREEN | Administrativna i organizacijska podrška poslodavcu. Bez posredovanja pri zapošljavanju i bez pravnih mišljenja. | — |
| 119 | Grupna administrativna obrada zahtjeva | Individualna ponuda | YELLOW | Grupna administrativna obrada: isti opseg kao pojedinačno; svaki podnesak provjerava odgovorna osoba. | — |
| 120 | Dugoročna suradnja s poslodavcima | Individualna ponuda | ORANGE | Ugovorom definirati opseg; ne uključuje posredovanje pri zapošljavanju ni ustupanje radnika. | Prije potpisa ugovora |

## 5. Utvrđeni nedostaci

Samo ono što sam stvarno vidio u kodu ili na stranici.

1. **Nema opisa opsega po usluzi.** Katalog ima samo naziv i cijenu. Klijent i suradnik nigdje ne vide što usluga uključuje. Rješenje: interni pravilnik (izrađen) i, kasnije, kratak opis po kategoriji.
2. **Riječi koje sugeriraju savjet** (točka 6): „analiza“, „procjena slučaja“, „pregled ugovora“, „sljedeći korak“, „priprema odgovora“. Pojedinačno nisu pogrešne, a Uvjeti ih ograničavaju, ali se pojavljuju na mjestima gdje Uvjeti nisu vidljivi (gumbi i naslovi).
3. **Nigdje ne piše izričito** da Balkanis ne procjenjuje ispunjava li klijent uvjete za vizu/boravak. Postoji „ne jamči ishod“ i „bez pravnog zastupanja“, ali ne i „ne procjenjujemo ispunjenost uvjeta“. To je najvažnija jedna rečenica koja nedostaje.
4. **Uvjeti, točka 5 i fiktivni cjenik** spominju „pripremu odgovora na češkom“ i „pomoć pri pokretanju OSVČ“: dvije ORANGE formulacije.
5. **Podaci o pružatelju** (ime, IČO, adresa) nisu upisani. Potrebni su i za dokazivanje da pružatelj ima živnost.
6. **Pitanje oboru živnosti** nije riješeno (obor 70 uži od naših usluga; za prijevode obor 69; za porezno savjetovanje nema oboru).
7. **Suradnici nemaju pisana pravila** što smiju reći klijentu. Rješenje: `docs/legal-service-boundaries.md`.
8. **B2B usluge obrađuju osobne podatke zaposlenika** (evidencija, praćenje isteka) bez ugovora o obradi podataka (poslodavac–Balkanis). Nije pravno savjetovanje, ali je pravno pitanje.

## 6. Predložene izmjene teksta (staro → novo) – provedene na grani, ne na produkciji

Princip: zadržati prirodan, razumljiv i komercijalno privlačan jezik. Mijenja se samo ono što bi moglo zvučati kao pravna procjena. Hrvatski tekst; svaki prijedlog vrijedi i za druge jezike. **Status:** P1 redovi provedeni su u svih 8 jezika na grani `faza9-pravni-audit`; konačni izrazi mogu se razlikovati od ovdje predloženih (npr. „sljedeći korak“ je zadržan uz vezu na dopis/službene upute). Vrijedi stvarni tekst u `index.html`, `i18n/*.js`, `catalog.js`.

| Gdje | Staro | Novo | Prioritet |
|---|---|---|---|
| Naslovna, uvodni tekst | „… te odlučiti koji je sljedeći korak.“ | „… te razumjeti što se od tebe traži i do kada.“ | P1 |
| Naslovna, gumb | „Pošalji dopis na procjenu“ | „Pošalji dopis na objašnjenje“ | P2 |
| Naslovna, „Prva procjena dopisa besplatna“ (više mjesta) | „Prva procjena dopisa“ | „Prvo objašnjenje dopisa“ | P2 |
| Situacije, poziv | „Ne nalaziš svoj problem? Zatraži besplatnu analizu.“ | „Ne nalaziš svoj problem? Pošalji upit, prvo objašnjenje je besplatno.“ | **P1** („analiza“ je izričito pravni izraz) |
| Situacije, gumb | „Besplatna procjena slučaja“ | „Pošalji upit (prvo objašnjenje besplatno)“ | P1 |
| Situacija „Pismo od úřada“, gumb | „Pošalji nam pismo da zajedno pronađemo sljedeći korak.“ | „Pošalji nam pismo pa ćemo ti objasniti što se od tebe traži.“ | P1 |
| Situacija „Posao i neisplaćena plaća“, gumb | „Pošalji ugovor ili platnu listu na pregled.“ | „Pošalji ugovor ili platnu listu na objašnjenje.“ | **P1** („pregled ugovora“ sugerira pravnu procjenu) |
| Situacija „Zdravstveno (VZP)“, gumb | „… za besplatnu provjeru.“ | „… za besplatno objašnjenje.“ | P2 |
| Uvjeti, točka 5 | „Za pripremu odgovora na češkom, neovjereni prijevod, administrativnu pomoć ili pomoć pri pokretanju OSVČ …“ | „Za prijevod tvog odgovora na češki, neovjereni prijevod, administrativnu pomoć ili tehničku pomoć pri prijavi OSVČ (popunjavanje obrasca prema tvojim podacima) …“ | **P1** |
| Fiktivni cjenik | „Priprema odgovora na češkom“ | „Prijevod tvog odgovora na češki“ | **P1** |
| Fiktivni cjenik | „Pomoć pri pokretanju OSVČ“ | „Administrativna pomoć pri prijavi OSVČ“ | P1 |
| Katalog, „Opći uvjeti cjenika“ (nova jedna rečenica) | — | „Ne procjenjujemo ispunjavaš li zakonske uvjete niti biramo vrstu boravka umjesto tebe; za to postoje ovlašteni stručnjaci.“ | **P1** (nedostaje) |
| Katalog, naziv usluge `c-purpose` | „Dokumentacija za promjenu svrhe boravka“ | „Priprema dokumentacije za promjenu svrhe boravka (prema popisu OAMP-a)“ | P2 |
| Katalog, naziv usluge `d-supplement` | „Priprema činjenične dopune dokumentacije“ | „Prikupljanje dokumenata za dopunu na poziv ureda“ | P2 |
| Katalog, naziv usluge `s-short-work` | „Viza za kratkotrajno zaposlenje“ | **ne mijenjati dok odvjetnik ne potvrdi** što usluga smije značiti | — |

Ne mijenja se: dizajn, cijene, kategorije, struktura, naslov Balkanis, ni Uvjeti točke 3, 4, 9, 12 (već su dobre). Riječ „procjena“ ostaje tamo gdje je već opisana kao „informativna procjena“ (naziv usluge u katalogu).

## 7. Pitanja za češkog odvjetnika (prvi popis; mjerodavna je konačna lista od 12 pitanja u `docs/podklad-pro-advokata.cs.md`)

Ne odgovaram na njih; to su pravna pitanja.

1. Pokriva li **obor 70** (administrativní správa) naše usluge uz strance i OAMP? Treba li dodatni obor?
2. Je li **popunjavanje službenog obrasca** prema podacima klijenta „sastavljanje isprava“ (§ 1 odst. 2 zákona o advokacii)? Gdje je granica između prijepisa podataka i sastavljanja?
3. Smije li netko bez licence biti **zmocněnec u upravnom postupku** uz naknadu? Pod kojim uvjetima? (Zbog 5 Tdo 409/2024.)
4. Je li **činjenično objašnjenje sadržaja dopisa** ureda pravni savjet? Kako ga formulirati?
5. Je li **pratnja** u OAMP-u bez punomoći dopuštena i smije li pratitelj govoriti?
6. Što smije obuhvaćati naziv „**Viza za kratkotrajno zaposlenje**“ (kratkoročna viza i rad)?
7. Je li „**informativna konzultacija**“ uživo o vrstama viza/dozvola pravni savjet? Kako je opisati?
8. Mogu li **neovjereni prijevodi** službenih dopisa pod obor 69 (obor je uži: turizam, međunarodni promet, poslovanje)?
9. **B2B:** granica prema posredovanju pri zapošljavanju (zákon o zaměstnanosti) i ugovor o obradi podataka za evidenciju zaposlenika.
10. Postoji li **praksa ČAK-a ili inspekcije** protiv sličnih pružatelja (strane agencije)? Što je ondje bio razlog?
11. Smije li se plaćena usluga zvati „pomoć pri dobivanju boravka“ (ne koristimo ju, ali nam se čini kao često traženi izraz)?
12. Porezno savjetovanje (OSVČ): što točno spada pod ovlaštene porezne savjetnike (ne provjereno u ovom auditu).

## 8. Prioriteti implementacije

**P1 (prije pokretanja 23. 12.) – status: točke 2–5 provedene na grani; točka 1 (podaci pružatelja, živnost, obor) ČEKA vlasnika; spajanje na `main` čeka odobrenje:**
1. Upisati podatke pružatelja i potvrditi živnost i obor (ti).
2. Jedna nova rečenica u Općim uvjetima cjenika (točka 6, red „Katalog“).
3. Zamijeniti „analiza“ i „pregled ugovora“ (točka 6: P1 redovi).
4. Prepraviti Uvjete točku 5 i fiktivni cjenik („odgovor“, „OSVČ“).
5. Primijeniti interni pravilnik (`docs/legal-service-boundaries.md`) i poslati ga suradnicima.

**P2 (nakon pokretanja ili ako stigne):** ostale zamjene riječi „procjena“, preimenovanje `c-purpose` i `d-supplement`, ugovor o obradi podataka za B2B.

**P3 (po odgovoru odvjetnika):** konačni nazivi i opisi po kategoriji; eventualni kratki opis opsega uz svaku kategoriju u katalogu.

## 9. Datoteke koje su trebale biti mijenjane (izmijenjene na grani; popis stvarno izmijenjenih datoteka je u završnom izvješću faze 9)

- `index.html`: hrvatski izvornik i rumunjski tekstovi (naslovna, situacije, Uvjeti točka 5, partneri).
- `i18n/sr.js`, `bs.js`, `mk.js`, `uk.js`, `cs.js`, `en.js`: prijevodi istih ključeva.
- `site.config.js`: fiktivni cjenik dodatne pomoći (8 jezika).
- `catalog.js`: nova rečenica u općim uvjetima cjenika i dva naziva (`c-purpose`, `d-supplement`), 8 jezika.
- `docs/`: ovaj audit i pravilnik (već su napisani).

## 10. Što nisam provjerio i ograničenja audita

- Nisam provjerio **ni jednu odredbu osim** onih citiranih u točki 2, i to preko ČAK-a i stručnih izvora, ne preko izvorne zbirke zakona. Nisam provjerio zakon o poreznom savjetovanju, zákon o zaměstnanosti ni zákon o pobytu cizinců.
- Nisam utvrdio ima li Balkanis **živnostenské oprávnění** i koje.
- Uvjete i vize sam prošao na živoj stranici na srpskom, uvjete na engleskom. Ostale jezične verzije nisam čitao tekst po tekst; temelje se na hrvatskom izvorniku.
- Klasifikacija je **moja prosudba**. U prvom auditu temeljila se samo na nazivima; u 2. fazi je preispitana prema opisu opsega i službenim stranicama (24 / 89 / 7 / 0) i i dalje je preliminarna.
- Ovo nije pravno mišljenje i ne zamjenjuje pregled češkog odvjetnika.
