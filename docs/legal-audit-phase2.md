# Balkanis.eu – pravni audit, 2. faza (provjera i izvješće o provedenim izmjenama)

Datum: 15. 12. 2026. (ažurirano nakon tvojih korekcija) · Status: **preliminarni nacrt za tvoj pregled i pregled češkog odvjetnika** · Nije pravno mišljenje; klasifikacija je prijedlog, ne konačan pravni stav.

**Ažuriranje (nakon tvojih korekcija):** ispravljene su dvije činjenične pogreške (br. 5 i br. 23 službeno postoje, vidi točku 0.1), odobrene P1 izmjene teksta su **implementirane na grani `faza9-pravni-audit`** u svih 8 jezika (nisu u main ni u produkciji), a opseg svih 120 usluga je u `docs/legal-service-scopes.md`. Cijene, dizajn, funkcije, baza, prijava i sustav upita nisu mijenjani. AI asistent i naplata ostaju isključeni. Nema spajanja grana, pusha ni deploymenta. Dopunjuje `docs/legal-compliance-audit.md` (1. faza).

> **Kako čitati vremenski slijed.** Nalazi u točkama 0–2 i stupci „Postojeće/Staro“ u točkama 3–5 opisuju stanje **prije implementacije** (produkcija i `main`). Retci „Status“, stupci „Novo“ i napomene „implementirano“ opisuju **sadašnje stanje na grani** `faza9-pravni-audit` (nije u `main`, nije objavljeno). Klasifikacija (24 GREEN / 89 YELLOW / 7 ORANGE / 0 RED) je preliminarna. Zbroj ORANGE se razlikuje od prvog audita (27) jer je 20 usluga prešlo u YELLOW nakon definiranja opsega (K1–K4).

## 0. Sažetak i ispravak prvog audita

Nova provjera 8 jezika dala je tri nalaza koje prvi audit nije dovoljno istaknuo:

1. **Rumunjski tekst Uvjeta je zastario.** Ima samo 10 točaka; **nedostaju točke 11, 12 i 13** (tko vidi dokumente, **ograničenje odgovornosti**, mjerodavno pravo i prava potrošača), a točke 2, 6 i 8 su kraće nego na ostalim jezicima. To je jedini jezik u kojem „ne zamjenjuju savjet odvjetnika“ i klauzula o odgovornosti ne postoje. Ovo je P1.
2. **Riječ „procjena“ (posouzení, оцінка, evaluare, assessment) nije samo problem „analize“.** Pojavljuje se na ~15 mjesta po jeziku (gumb na naslovnoj, obrazac, privatnost, Uvjeti, katalog), dok Uvjeti točka 3 uslugu definiraju kao *objašnjenje* koje nije pravni savjet. Oznaka na gumbu i ugovorni tekst se ne poklapaju. **Najjači je češki** („posouzení“ je uobičajena riječ za pravno posuđivanje), a to je jezik koji čitaju institucije i pravnici. Engleski je blaži („review“), ali katalog na engleskom kaže „assessment“.
3. **Uvjeti korištenja ne pokrivaju usluge iz kataloga viza i boravka.** Katalog ima vlastitih 8 točaka („Opći uvjeti cjenika“); u njima je besplatna „prva informativna procjena“, a Uvjeti točka 3 besplatnom definiraju samo prvo objašnjenje dopisa. Dvije različite besplatne usluge, nepovezane.

Ispravak: prvi audit je među P1 izmjenama navodio samo hrvatski izvornik. Točna lista po jezicima je u točki 3 i 4 ovog dokumenta.

**ORANGE usluge:** 27. Uz jasnu definiciju stvarnog sadržaja **20** može u YELLOW (br. 5 samo uvjetno), **7** ostaje ORANGE (23, 44, 50, 51, 103, 105, 120). Prijelaz se ne temelji na promjeni naziva nego na četiri kriterija (točka 2). Zbroj preliminarne klasifikacije: 24 GREEN, 89 YELLOW, 7 ORANGE, 0 RED.

### 0.1 Ispravak: usluge 5 i 23

Prvi audit je pretpostavljao da naziv br. 5 možda ne odgovara službenom postupku, a br. 23 je opisivao kao nejasan. **To je bila pogreška:** oba su službeni oblici.

- **Br. 5:** MZV vodi schengensko vízum „Zaměstnání“ (žádost o schengenské vízum za účelem jiné/zaměstnání). Kao dokaz svrhe traži se povolení k zaměstnání ÚP ČR osim kad vrijedi iznimka (§ 98, 98a zákona 435/2004; NV 215/2017), uz ugovor o radu/predugovor/obrtnički list ili izvadak. Ažurirano 27. 9. 2024.; pročitano preko pohranjene kopije stranice.
- **Br. 23:** „Dlouhodobé mimořádné pracovní vízum“ (stranica MV, pročitana preko frs.gov.cz; tvoj ipc.gov.cz link nije se mogao otvoriti zbog robots.txt). Samo za državljane BiH, Gruzije, Moldavije, Sjeverne Makedonije i Ukrajine ako su podnositelj i poslodavac u vladinom programu Ministarstva poljoprivrede; poslodavac ne smije biti agencija rada; najviše 1 godina bez produženja; ne računa se u 5 godina boravka; za vrijeme vize ne može se podnijeti drugi zahtjev. Nova uredba o kvotama (Sb. 2026/212, u sažetku pretrage) nije potvrđena na službenoj stranici.
- **Ponovna ocjena rizika:** postojanje vize ne znači da je svaki oblik pomoći dopušten. Br. 5: uvjetno **YELLOW** samo za varijantu u kojoj klijent već ima dokaz svrhe; procjena treba li dozvola ili vrijedi iznimka ostaje izvan opsega. Br. 23: ostaje **ORANGE** (program, zabrana posredovanja, savjet o posljedicama). Službeni nazivi u katalogu („Viza za kratkotrajno zaposlenje“, „Izvanredna radna viza“) razlikuju se od službenih; preimenovanje predlažem kao P2 (nije napravljeno jer mijenja naziv usluge).

## 1. Svih 27 ORANGE usluga

Brojevi odgovaraju tablici 4.4 u `legal-compliance-audit.md`. „Klasa“ je prijedlog nakon definicije opsega (točka 2), ne trenutno stanje.

| # | Usluga | Cijena | Konkretan pravni rizik | Dopušteni administrativni opseg | Predloženo rješenje | Nova klasa |
|---|---|---|---|---|---|---|
| 5 | Viza za kratkotrajno zaposlenje | od 1.990 Kč | Službeno postoji kao schengensko vízum „Zaměstnání“ (MZV). Dokaz svrhe je povolení k zaměstnání ÚP ČR osim ako vrijedi iznimka (§ 98, 98a zákona 435/2004; NV 215/2017); procjena treba li dozvola ili vrijedi iznimka je pravna; povezivanje radnika i poslodavca je zabranjeno posredovanje. | Samo varijanta u kojoj klijent već ima dokaz svrhe (dozvola ili potvrda treće strane): obrazac i paket dokumenata prema popisu MZV-a, termin, prijevodi. | Definicija opsega + izjava klijenta (K2); svako pitanje o potrebi dozvole ili iznimci → ovlašteni stručnjak; nikakvo traženje ili povezivanje s poslodavcem. Naziv u katalogu uskladiti sa službenim (prijedlog). | **YELLOW (uvjetno, samo definirana varijanta)** |
| 14 | Poslovna viza za poduzetnike | od 3.490 Kč | Poduzetnička viza vezana uz živnost; klijent može očekivati da procjenjujemo je li poslovni plan dovoljan (procjena uvjeta). | Slaganje paketa dokumenata prema službenom popisu; popunjavanje obrasca prema podacima klijenta. Poslovni plan i živnost donosi klijent. | Definicija opsega + izjava klijenta (K2). Isključeno: procjena dostatnosti plana, savjet o obliku poslovanja. | **YELLOW (uz definiciju)** |
| 23 | Izvanredna radna viza | od 2.990 Kč | Službeno „Dlouhodobé mimořádné pracovní vízum“: samo za državljane BiH, Gruzije, Moldavije, Sj. Makedonije i Ukrajine i samo ako su podnositelj i poslodavac u vladinom programu Ministarstva poljoprivrede; poslodavac ne smije biti agencija rada; najviše 1 godina bez produženja; ne računa se u 5 godina; za vrijeme vize nema drugog zahtjeva za boravak. Rizik: posredovanje pri zapošljavanju, procjena kriterija programa i savjet o posljedicama. | Samo klijent koji već ima potvrdu o uključenosti u program i povolení k zaměstnání: paket dokumenata prema popisu zastupništva, obrazac, termin. | Ostaje ORANGE; ne povezujemo radnike i poslodavce, ne prijavljujemo poslodavce u program i ne savjetujemo o posljedicama; prije ponude provjeriti službenu stranicu. Naziv u katalogu uskladiti sa službenim (prijedlog). | **ORANGE (ostaje)** |
| 27 | Spajanje obitelji – sloučení rodiny | od 3.490 Kč | Uvjeti spajanja (srodstvo, smještaj, prihod) su pravna procjena; klijent može tražiti odgovor „imam li pravo“. | Popis dokumenata prema OAMP-u; popunjavanje obrasca; organizacija ovjerenih prijevoda i apostillea. Srodstvo dokazuje klijent svojim dokumentima. | Definicija opsega + izjava klijenta. Isključeno: procjena ispunjenosti uvjeta (smještaj, prihod, srodstvo). | **YELLOW (uz definiciju)** |
| 30 | Boravak radi poduzetništva | od 3.490 Kč | Veza s živnošću/poduzetništvom: klijent može tražiti savjet o obliku poslovanja i porezima (porezno/pravno savjetovanje). | Paket dokumenata i obrazac za boravak prema službenom popisu. Registracija živnosti nije dio usluge. | Definicija opsega; izričito isključiti savjet o obliku poslovanja i porezima. | **YELLOW (uz definiciju)** |
| 31 | Boravak radi traženja zaposlenja nakon studija | od 2.490 Kč | Procjena ispunjava li klijent uvjete nakon studija. | Obrazac i dokumenti prema službenom popisu; termin; organizacija prijevoda. | Definicija opsega + izjava klijenta. Isključeno: procjena uvjeta. | **YELLOW (uz definiciju)** |
| 32 | Boravak radi pokretanja poslovne djelatnosti nakon studija ili istraživanja | od 2.490 Kč | Prijelaz studij → poslovanje; procjena ispunjenosti uvjeta. | Obrazac i dokumenti prema službenom popisu; termin. | Definicija opsega + izjava klijenta. | **YELLOW (uz definiciju)** |
| 33 | Boravak rezidenta druge članice EU | od 3.490 Kč | Složeni uvjeti i odnos prema statusu u drugoj državi EU; klijent traži „imam li pravo“. | Paket dokumenata prema službenom popisu; obrazac; prijevodi. | Definicija opsega + izjava klijenta; svako pitanje o uvjetima → upućivanje (pravilnik, točka 7). | **YELLOW (uz definiciju)** |
| 34 | Boravak radi znanstvenog istraživanja | od 3.490 Kč | Specifični uvjeti (ugovor s institucijom); procjena uvjeta. | Obrazac, dokumenti prema popisu, termin. | Definicija opsega. Dokumente institucije osigurava klijent/institucija. | **YELLOW (uz definiciju)** |
| 35 | Boravak radi investiranja | od 4.990 Kč | Visoka vrijednost; pitanje je li ulaganje dovoljno (procjena uvjeta), moguće porezno/financijsko savjetovanje. | Organizacija dokumentacije koju klijent/banka/revizor izda; obrazac; termin. | Definicija opsega; isključiti procjenu dostatnosti ulaganja i svaki financijski/porezni savjet. | **YELLOW (uz definiciju)** |
| 39 | ICT kartica – premještaj zaposlenika unutar kompanije | od 4.490 Kč | Premještaj unutar kompanije: pitanja radnog odnosa i uvjeta premještaja su pravna. | Obrazac i dokumenti prema popisu; podaci i dokumenti dolaze od poslodavca. | Definicija opsega; isključiti savjet o radnom odnosu i uvjetima premještaja. | **YELLOW (uz definiciju)** |
| 40 | ICT kartica za nositelja iz druge države EU | od 4.490 Kč | Isto kao ICT kartica; dodatno odnos prema statusu u drugoj državi EU. | Isto kao ICT kartica (paket + obrazac + termin). | Definicija opsega kao pod 39. | **YELLOW (uz definiciju)** |
| 43 | Privremeni boravak člana obitelji građanina EU | od 2.490 Kč | Status člana obitelji temelji se na pravu EU; procjena srodstva i statusa je pravna. | Dokumenti prema popisu; obrazac; prijevodi i ovjere. | Definicija opsega; sumnja u srodstvo/status → upućivanje. | **YELLOW (uz definiciju)** |
| 44 | Trajni boravak građanina EU | od 1.990 Kč | Središnje pitanje je „ispunjavam li uvjet razdoblja boravka“ – računanje razdoblja i prekida je pravna procjena koja se javlja u gotovo svakoj narudžbi. | Organizacija dokaza koje klijent donese; obrazac; termin. Bez računanja razdoblja. | Ostaje ORANGE; ponovna procjena nakon odgovora odvjetnika (pitanje 2) i uz pisani obrazac s datumima koje daje klijent iz službenih dokumenata. | **ORANGE (ostaje)** |
| 45 | Trajni boravak člana obitelji građanina EU | od 2.990 Kč | Isto kao privremeni boravak člana obitelji. | Dokumenti prema popisu; obrazac; prijevodi. | Definicija opsega kao pod 43. | **YELLOW (uz definiciju)** |
| 50 | Trajni boravak nakon pet godina | od 3.490 Kč | Računanje pet godina i prekida je pravna procjena (isto kao 44). | Organizacija dokaza; obrazac; termin. Bez računanja. | Ostaje ORANGE; ponovna procjena kao pod 44. | **ORANGE (ostaje)** |
| 51 | Trajni boravak bliskog člana obitelji građanina EU nakon dvije godine | od 2.990 Kč | Rok od dvije godine i srodstvo traže procjenu uvjeta i računanje razdoblja. | Dokumenti prema popisu; obrazac. | Ostaje ORANGE; ponovna procjena kao pod 44. | **ORANGE (ostaje)** |
| 54 | Dokumentacija za status dugoročnog rezidenta EU | od 1.990 Kč | Uvjeti dugoročnog rezidenta EU su složeni; pitanje „ispunjavam li uvjete“. | Paket dokumenata prema službenom popisu; obrazac; prijevodi. | Definicija opsega + izjava klijenta. | **YELLOW (uz definiciju)** |
| 64 | Promjena poslodavca | od 1.490 Kč | Promjena poslodavca ima uvjete i rokove; klijent može pitati smije li promijeniti posao (procjena uvjeta). | Popunjavanje obrasca prijave promjene prema podacima iz novog ugovora koje daje klijent; slanje; rok samo ako je izričito naveden u službenoj uputi. | Definicija opsega; izričito isključiti provjeru je li promjena dopuštena (to provjerava klijent/poslodavac s OAMP-om). | **YELLOW (uz definiciju)** |
| 65 | Promjena radne pozicije | od 990 Kč | Isto kao promjena poslodavca. | Obrazac prijave prema podacima klijenta; slanje. | Kao pod 64. | **YELLOW (uz definiciju)** |
| 66 | Prijava dodatnog zaposlenja | od 990 Kč | Klijent pita smije li raditi dodatno (procjena uvjeta). | Obrazac prijave prema podacima klijenta; slanje. | Kao pod 64. | **YELLOW (uz definiciju)** |
| 67 | Prijava prestanka zaposlenja za nositelje plave karte | od 590 Kč | Savjetovanje o posljedicama prestanka rada za status je pravno. | Samo obrazac prijave prestanka i slanje; bez savjeta o posljedicama. | Definicija opsega; pitanja o posljedicama → upućivanje. | **YELLOW (uz definiciju)** |
| 68 | Dokumentacija za promjenu svrhe boravka | od 1.990 Kč | Odabir nove svrhe boravka je pravna strategija. | Paket dokumenata za svrhu koju je klijent već odabrao; prema popisu OAMP-a. | Preimenovanje u „Priprema dokumentacije za promjenu svrhe boravka (prema popisu OAMP-a)“ + definicija + izjava klijenta o odabranoj svrsi. | **YELLOW (uz preimenovanje i definiciju)** |
| 82 | Priprema činjenične dopune dokumentacije | od 590 Kč | Odgovor na „výzvu k doplnění“ je podnesak pred institucijom; objašnjenje ili obrazloženje bi bilo sastavljanje isprave. | Samo prikupljanje i slanje dokumenata koje ured izričito traži u pozivu. Bez propratnog teksta s obrazloženjem; ako ured traži izjavu, piše je klijent. | Preimenovanje u „Prikupljanje dokumenata za dopunu na poziv ureda“ + definicija. | **YELLOW (uz preimenovanje i definiciju)** |
| 103 | Online informativna konzultacija – 60 minuta | od 890 Kč | Razgovor uživo: najveći rizik prelaska u individualni pravni savjet („što da radim / imam li pravo“); sadržaj se ne može unaprijed kontrolirati. | Informacije o javnim službenim postupcima i činjenično objašnjenje dokumenata koje klijent donese. | Ostaje ORANGE do potvrde odvjetnika (pitanje 7) + pisani scenarij razgovora i bilješka po razgovoru. | **ORANGE (ostaje)** |
| 105 | Ostala individualna administrativna pomoć | Prema dogovoru | Neodređen opseg („prema dogovoru“) – ne može se unaprijed ocijeniti. | Što se dogovori pisano i što pripada u točku 1 pravilnika. | Svaki zahtjev se razvrsta prije ponude; svaka ponuda dobiva svoju klasu (GREEN/YELLOW). Ne prodaje se bez pisanog opisa. | **ORANGE (po zahtjevu)** |
| 120 | Dugoročna suradnja s poslodavcima | Individualna ponuda | Ugovor o dugoročnoj suradnji obuhvaća više usluga; rizik posredovanja pri zapošljavanju i ustupanja radnika; obrada osobnih podataka zaposlenika. | Evidencija, podsjetnici na istek, koordinacija termina, prijevodi, priprema dokumenata po popisu. | Predložak ugovora s prilogom opsega, izričitim isključenjem posredovanja i ugovorom o obradi podataka; razmotriti nakon odgovora odvjetnika (pitanje 9). | **ORANGE (ostaje do predloška ugovora)** |

Kratica: „izjava klijenta“ znači kriterij K2 iz točke 2 (klijent sam odabrao vrstu usluge/svrhu prije narudžbe).

## 2. Koje ORANGE usluge mogu u YELLOW – po sadržaju, ne po nazivu

Usluga je YELLOW kad je njezin stvarni sadržaj tehnički i kad odluku donosi klijent, ne mi. Ispunjena moraju biti sva četiri kriterija:

- **K1 – službeni izvor sadržaja:** postoji službeni obrazac ili popis dokumenata (OAMP, MZV, VZP, portal) i samo se on koristi kao mjerilo.
- **K2 – odluku donosi klijent:** vrstu usluge, status ili svrhu boravka klijent je odabrao prije narudžbe. Mi ga ne biramo i ne preporučujemo. Dokaz: pisana potvrda u narudžbi ili u poruci (npr. „Sam sam odabrao ovu vrstu boravka; Balkanis mi ne savjetuje što podnijeti“). Ne zahtijeva izmjenu obrasca na stranici; može biti rečenica u ponudi koju klijent prihvati.
- **K3 – tehnički ishod:** rezultat je obrazac, paket dokumenata, termin ili slanje. Nikad tekst s argumentacijom ili obrazloženjem.
- **K4 – bez računanja i procjene uvjeta:** za izvođenje usluge nije potrebno procjenjivati ispunjava li klijent uvjete niti računati razdoblja boravka. Rokovi se koriste samo ako su izričito navedeni u dokumentu ili službenoj uputi.

**Rezultat:**

- **YELLOW uz definiciju (20):** 5, 14, 27, 30, 31, 32, 33, 34, 35, 39, 40, 43, 45, 54, 64, 65, 66, 67, 68, 82. Br. 5 je YELLOW samo uvjetno (varijanta s već postojećim dokazom svrhe). Dvije od njih (68, 82) traže i preimenovanje, ali je ključna definicija opsega; naziv sam ne bi ništa promijenio.
- **Ostaje ORANGE (7):** 105 jer opseg nije definiran, pa kriterij K1 nije ispunjen; 23 jer ovisi o vladinom programu i graniči s posredovanjem pri zapošljavanju (K3/K4); 44, 50 i 51 jer kriterij K4 pada (računanje razdoblja boravka je i sama usluga); 103 jer se razgovor uživo ne može unaprijed ograničiti; 120 jer je ugovor, ne usluga, i traži predložak s opsegom i ugovorom o obradi podataka.
- Ponovna ocjena ostalih 7 nakon odgovora odvjetnika na pitanja 2, 6, 7 i 9.

Da bi ovo funkcioniralo, treba **za svaku YELLOW uslugu napisati „opisnicu opsega“** (3–5 rečenica: što radimo, što klijent donosi, što ne radimo, kad upućujemo). Predlažem predložak u pravilniku. To je dokument, ne izmjena stranice.

## 3. Sve P1 izmjene teksta (postojeći → novi → razlog)

Tekstovi su hrvatski izvornik. Mijenja se samo ono što bi se moglo čitati kao pravna procjena ili savjet; ton ostaje prirodan i komercijalan. Za druge jezike vidi točku 4 (pojmovnik).

| Br. | Gdje | Postojeći tekst | Novi tekst | Razlog |
|---|---|---|---|---|
| P1-01 | Meta opis stranice (`index.html`, red 8) | „…besplatna procjena dokumenata za ljude s Balkana…“ | „…besplatno objašnjenje dopisa za ljude s Balkana…“ | Opis se prikazuje u tražilicama; „procjena dokumenata“ sugerira pravnu ocjenu, a usluga je objašnjenje dopisa. |
| P1-02 | Naslovna, uvodni tekst (`home.sub`) | „…te odlučiti koji je sljedeći korak.“ | „…te shvatiti što se od tebe traži i koji je sljedeći korak prema službenim uputama.“ | „Odlučiti koji korak“ je pomoć pri odluci/strategiji. „Sljedeći korak“ ostaje, ali vezan uz službene upute (tvoja korekcija 4). |
| P1-03 | Naslovna, gumb (`home.primary`) | „Pošalji dopis na procjenu“ | „Pošalji dopis na objašnjenje“ | Poklapa oznaku s definicijom u Uvjetima 3 („objašnjenje“). |
| P1-04 | Besplatna usluga u 6 tekstova (`home.trust.0`, `home.how.2.text`, `home.pricesNote`, `home.finalText`, `services.otherNote`, `form.trust`) | „Prva procjena dopisa (je) besplatna“ | „Prvo objašnjenje dopisa (je) besplatno“ | Isti razlog; jedna besplatna usluga, jedno ime. |
| P1-05 | Prikaz primjera (`home.phone.reviewed`) | „Primjer procjene“ | „Primjer objašnjenja“ | Isto. |
| P1-06 | Stranica pisma (`hero.sub`) | „…do kada imaš rok i koji je sljedeći korak. Prva procjena je besplatna.“ | „…do kada imaš rok i koji je sljedeći korak prema dopisu. Prvo objašnjenje je besplatno.“ | Korak je vezan uz dopis, ne uz strategiju. |
| P1-07 | Pretraga bez rezultata (`hero.noResults`) | „…dobit ćeš početnu procjenu.“ | „…dobit ćeš prvo objašnjenje.“ | Isto. |
| P1-08 | Situacije, poziv (`problems.cta`) | „Ne nalaziš svoj problem? Zatraži besplatnu analizu.“ | „Ne nalaziš svoj problem? Pošalji upit, prvo objašnjenje je besplatno.“ | „Analiza“ je izričito pravni pojam (pravni rozbor, § 1 odst. 2 zákona o advokacii). |
| P1-09 | Situacije, gumb (`problems.action`, `problems.N\|action`) | „Besplatna procjena slučaja“ | „Pošalji upit (prvo objašnjenje besplatno)“ | „Procjena slučaja“ = procjena konkretne pravne situacije. |
| P1-10 | Obrazac, naslov, gumb i pristanak (`form.title`, `form.submit`, `form.consent`) | „Besplatna procjena tvog slučaja“; „Pošalji na besplatnu procjenu“; „…dokument radi procjene“ | „Pošalji svoj upit“; „Pošalji upit (prvo objašnjenje besplatno)“; „…dokument radi objašnjenja“ | Naslov obrasca je prva stvar koju klijent vidi prije slanja dokumenata. |
| P1-11 | Privatnost, točke 3 i 4 (`privacy.sections.3`, `privacy.sections.4`) | „…besplatna procjena dopisa…“; „…potrebno za procjenu“ | „…besplatno objašnjenje dopisa…“; „…potrebno za objašnjenje“ | Privatnost i Uvjeti moraju opisivati istu uslugu. |
| P1-12 | Situacija „Pismo od úřada“ (`index.html` red 388) | „Pošalji nam pismo da zajedno pronađemo sljedeći korak.“ | „Pošalji nam pismo pa ćemo ti objasniti što se traži i koji je sljedeći korak prema dopisu.“ | „Zajedno pronaći korak“ je zajedničko odlučivanje o strategiji. |
| P1-13 | Situacija „Zdravstveno (VZP)“ (red 390) | „…za besplatnu provjeru.“ | „…za besplatno objašnjenje.“ | „Provjera“ se čita kao ocjena ispravnosti. |
| P1-14 | Situacija „Posao i neisplaćena plaća“ (red 391) | „Pošalji ugovor ili platnu listu na pregled.“ | „Pošalji ugovor ili platnu listu na objašnjenje.“ | „Pregled ugovora“ je klasična pravna usluga; Uvjeti 4 izričito isključuju pravnu procjenu ugovora. |
| P1-15 | Uvjeti, točka 3: naslov i tekst | „3. Besplatna prva procjena dopisa“; „…koji je rok ako je naveden i koji bi bio sljedeći korak. Procjena nije pravni savjet ni zastupanje…“ | „3. Besplatno prvo objašnjenje dopisa“; „…koji je rok ako je naveden i koji je sljedeći korak naveden u dopisu. Objašnjenje nije pravni savjet ni zastupanje…“ | **Najvažnija izmjena.** Uvjeti su ugovor; obećavaju „sljedeći korak“, a interni pravilnik dopušta samo ono što piše u dopisu. Tako se ugovor i praksa poklapaju. |
| P1-16 | Uvjeti, točka 5 | „Za pripremu odgovora na češkom, neovjereni prijevod, administrativnu pomoć ili pomoć pri pokretanju OSVČ prvo dobiješ opis posla i cijenu.“ | „Za prijevod tvog odgovora na češki, neovjereni prijevod, administrativnu pomoć ili tehničku pomoć pri prijavi OSVČ (popunjavanje obrasca prema tvojim podacima) prvo dobiješ opis posla i cijenu.“ | „Priprema odgovora“ može biti sastavljanje isprave; „pokretanje OSVČ“ može biti savjet o režimu. |
| P1-17 | Uvjeti, točka 5, dodatna rečenica | — | „Za usluge iz kataloga viza i boravka vrijede i Opći uvjeti cjenika na toj stranici.“ | Povezuje dva skupa uvjeta (točka 5 ovog dokumenta, nalaz K1). |
| P1-18 | Fiktivni cjenik (`site.config.js` → `demoPrices`) | „Priprema odgovora na češkom“; „Pomoć pri pokretanju OSVČ“ | „Prijevod tvog odgovora na češki“; „Administrativna pomoć pri prijavi OSVČ“ | Isto kao P1-16; cijene ostaju iste. |
| P1-19 | Katalog, „Opći uvjeti cjenika“ (nova točka na kraju) | — | „Ne procjenjujemo ispunjavate li zakonske uvjete niti biramo vrstu boravka umjesto vas; za to postoje ovlašteni stručnjaci.“ | Jedna rečenica koja nedostaje; vrijedi za sve 120 usluga i čini K2 vidljivim klijentu. |
| P1-20 | Katalog, `ctaFree` (gumb na stranici Vize) | „Zatražite besplatnu procjenu“ | „Zatražite besplatno informativno objašnjenje“ | Gumb obećava procjenu; ono što je u katalogu stvarno besplatno je usluga br. 92 (opseg isti kao Uvjeti 3). |
| P1-21 | Katalog, usluga br. 92 (`i-free`) i opći uvjeti točka 2 | Naziv: „Prva informativna procjena“; uvjeti: „Prva informativna procjena je besplatna.“ | Naziv: „Prvo informativno objašnjenje“; uvjeti: „Prvo informativno objašnjenje je besplatno (od koga je dopis, što se traži, rok ako je naveden).“ | Naziv je promjena imena usluge, ne njezina sadržaja ni cijene (besplatno). Definira što je besplatno i poklapa se s Uvjetima 3. **Komercijalna odluka za tebe.** |
| P1-22 | **Rumunjski** Uvjeti | 10 točaka; točke 2, 6, 8 kraće; točka 4 bez roka od 7 dana | Dodati točke 11, 12, 13 i uskladiti 2, 4, 6, 8 s hrvatskim tekstom | Jedini jezik bez ograničenja odgovornosti i prava potrošača (točka 4). |
| P1-23 | Sve ostale jezike (cs, uk, en, ro, sr, bs, mk) | Isti ključevi kao P1-02…P1-21 | Prema pojmovniku u točki 4 | Isti sadržaj, ista jačina izraza u svim jezicima. |

**Status:** P1-01 do P1-22 su implementirane na grani `faza9-pravni-audit` u svih 8 jezika (hr i ro u `index.html`, ostali u `i18n/*.js`, `catalog.js`, `site.config.js`); P1-23 je tako izvedeno. Ništa nije u main ni u produkciji.

Izričito **ne mijenjam**: cijene, nazive usluga koji nisu navedeni, dizajn, strukturu, Uvjete 4, 9, 12 (već dobri), katalog 6 i 7 (ne jamči ishod, regulirano savjetovanje ostaje odvjetnicima), `b2bDisclaimer`, podnožje.

**P2 (nakon pokretanja ili po odgovoru odvjetnika):** vodič „To olakšava daljnju procjenu“ i „preciznu početnu procjenu“ u člancima (hr red 422, 428); poruka „ne potpisuj nejasan dokument na brzinu“ (red 391, savjet za konkretnu situaciju, prebaciti u neutralno „Što je poželjno provjeriti u dokumentu“); `partnerServices` „Pravna procjena ugovora o radu“ (smije se prikazati samo ako je partner upisani advokat); kratki opis opsega po kategoriji u katalogu.

## 4. Provjera svih osam jezika

Metoda: pročitani i uspoređeni ključni pravni tekstovi (Uvjeti 3, 4, 5, 9, 12; podnožje; izjava o odgovornosti; „nije uključeno“ za platnu listu i ugovor; katalog 6, 7 i b2bDisclaimer) u hr, sr, bs, mk, ro, uk, cs, en. Za hr i ro čitano iz `index.html`, za ostale iz `i18n/*.js` i `catalog.js`. Rečenice su prebrojane po ključu radi usporedbe strukture. Izvorni jezici sastavljeni su prijevodom hrvatskog teksta; **nisam ih prošao kao izvorni govornik** (osim što sam provjerio sadržaj).

### 4.1 Matrica pravnih ograničenja

| Ograničenje | hr | sr | bs | mk | ro | uk | cs | en |
|---|---|---|---|---|---|---|---|---|
| Besplatno objašnjenje nije pravni savjet ni zastupanje; ne jamči ishod (točka 3) | da | da | da | da | da | da | da | da |
| Ne uključuje pisanje odgovora, prijevod ni komunikaciju s uredom (točka 3) | da | da | da | da | da | da | da | da |
| Platna lista/ugovor: bez provjere obračuna i bez pravne procjene (točka 4 + „nije uključeno“) | da | da | da | da | da | da | da | da |
| Naknadno pojašnjenje u roku 7 dana (točka 4) | da | da | da | da | **ne** | da | da | da |
| Hitni slučajevi: obrati se instituciji ili odvjetniku (točka 9) | da | da | da | da | da | da | da | da |
| **Ograničenje odgovornosti, ne zamjenjuje odvjetnika/poreznog savjetnika (točka 12)** | da | da | da | da | **ne** | da | da | da |
| Mjerodavno pravo i prava potrošača (točka 13) | da | da | da | da | **ne** | da | da | da |
| Tko vidi dokumente (točka 11) | da | da | da | da | **ne** | da | da | da |
| Pravila računa (18+, zlouporaba; točka 2) i digitalni sadržaj (točka 6) | da | da | da | da | **starija verzija** | da | da | da |
| Podnožje: nismo odvjetnički ured ni porezni savjetnici | da | da | da | da | da | da | da | da |
| Izjava „bez zastupanja, ne odlučujemo umjesto institucija“ | da | da | da | da | da | da | da | da |
| Katalog: ne izdajemo vize, ne jamčimo ishod; regulirano savjetovanje odvjetnicima | da | da | da | da | da | da | da | da |
| Katalog: B2B bez posredovanja pri zapošljavanju i ustupanja radnika | da | da | da | da | da | da | da | da |

**Nakon implementacije (grana `faza9-pravni-audit`):** rumunjski Uvjeti sada imaju svih 13 točaka, točke 2, 4 (7 dana), 6 i 8 su usklađene s hrvatskim tekstom, a verzija je datirana 15. 12. 2026. Time su sva polja u matrici „da“.

Strukturalna provjera: broj rečenica po ključu (Uvjeti 3, 4, 5, 9, 12, podnožje, izjava) jednak je u sr, bs, mk, uk, cs i en. hr i ro provjereni čitanjem. **Jedini sadržajni nedostatak je rumunjski.**

### 4.2 Jačina izraza nije ista u svim jezicima

Sadržaj ograničenja je isti, ali riječ za samu uslugu je različito jaka:

| Jezik | Riječ za „procjenu dopisa“ | Katalog „besplatna procjena“ | Ocjena |
|---|---|---|---|
| hr | procjena | procjena | srednje; mijenjati |
| sr, bs | procena / procjena | procena / procjena | srednje; mijenjati |
| mk | проценка | проценка | srednje; mijenjati |
| ro | evaluare | evaluare | srednje; mijenjati |
| uk | оцінка | оцінка | srednje; mijenjati |
| **cs** | **posouzení** (i „právní posouzení smlouvy“ u partnera) | **posouzení** | **najjače** – u češkom pravnom izražavanju „posouzení“ je tipično pravno ocjenjivanje; prioritet |
| en | review | assessment | „review“ blago, katalog „assessment“ jače; uskladiti |

### 4.3 Pojmovnik za implementaciju (bez promjene smisla ograničenja)

| Pojam | hr | sr | bs | mk | ro | uk | cs | en |
|---|---|---|---|---|---|---|---|---|
| procjena dopisa → objašnjenje | objašnjenje | objašnjenje | objašnjenje | објаснување | explicație | пояснення | vysvětlení | explanation |
| sljedeći korak → što se traži | što se od tebe traži | šta se od tebe traži | šta se od tebe traži | што се бара од тебе | ce ți se cere | чого від тебе вимагають | co se po vás požaduje | what is being asked of you |
| analiza/procjena slučaja → upit | upit | upit | upit | прашање | cerere | запит | dotaz | request |
| pregled ugovora → objašnjenje ugovora | objašnjenje ugovora | objašnjenje ugovora | objašnjenje ugovora | објаснување на договорот | explicarea contractului | пояснення договору | vysvětlení smlouvy | explanation of the contract |
| besplatna procjena (katalog) → informativno objašnjenje | informativno objašnjenje | informativno objašnjenje | informativno objašnjenje | информативно објаснување | explicație informativă | інформаційне пояснення | informativní vysvětlení | informational explanation |

Pravilo: ostaje riječ „informativna“ gdje je već uz uslugu. U češkoj verziji zamijeniti „posouzení“ svugdje gdje se odnosi na našu uslugu, uključujući „Právní posouzení pracovní smlouvy“ u `partnerServices` (P2) čim se partner prikaže.

## 5. Usklađenost Uvjeta, kataloga i internog pravilnika

| Br. | Nalaz | Gdje | Ocjena | Prijedlog |
|---|---|---|---|---|
| K1 | Uvjeti (13 točaka) ne spominju usluge iz kataloga viza i boravka; katalog ima vlastite 8 točaka. Dva skupa uvjeta ne upućuju jedan na drugi. | `index.html` terms, `catalog.js` ui.terms | Nedostatak | P1-17: jedna rečenica unakrsne reference u točki 5. |
| K2 | Besplatna usluga je različito imenovana: Uvjeti 3 – objašnjenje dopisa; katalog (usluga br. 92 i opći uvjeti) – „prva informativna procjena“; gumb – „besplatna procjena“. | Uvjeti 3, katalog `i-free`, terms[1], `ctaFree` | Nedostatak | P1-20, P1-21: jedan pojam („objašnjenje“) i jedan opis. |
| K3 | **Uvjeti 3 obećavaju više nego što pravilnik dopušta.** Uvjeti: „koji bi bio sljedeći korak“. Pravilnik: samo činjenice iz dopisa, bez preporuke. | Uvjeti 3, pravilnik točka 1 i 3 | Nedostatak (najvažniji) | P1-15. Pravilnik se ne mijenja. |
| K4 | Katalog: „Konačna ponuda se dogovara prije početka naplatne usluge“; Uvjeti 5: opis posla i cijena prije početka; pravilnik, postupak korak 3: potvrda opsega i cijene. | katalog terms[4], Uvjeti 5, pravilnik 4 | Usklađeno | — |
| K5 | Katalog: „Balkanis ne izdaje vize … niti jamči ishod“ i Uvjeti 3: „ne jamči ishod postupka“; pravilnik točka 3: nikad ne obećavaj ishod. | katalog terms[6], Uvjeti 3 | Usklađeno | — |
| K6 | Katalog: „Regulirano pravno savjetovanje i zastupanje prepušta se ovlaštenim odvjetnicima“; Uvjeti 9, 12; pravilnik točke 2 i 7. | katalog terms[7], Uvjeti 9 i 12, pravilnik | Usklađeno | — |
| K7 | Pravilnik ne navodi plaćena objašnjenja platne liste i ugovora (Uvjeti 4) među dopuštenim aktivnostima, a prikazuje ih u primjeru. | pravilnik točka 1 | Nedostatak | Dodati u točku 1: „činjenično objašnjenje platne liste i ugovora (prijevod, sažetak, objašnjenje stavki), bez provjere obračuna i bez pravne procjene“. |
| K8 | Pravilnik ne sadrži „opisnicu opsega“ za usluge koje prelaze u YELLOW ni izjavu klijenta (K2). | pravilnik | Nedostatak | Dodati prilog s predloškom opisnice i obrascem izjave (nakon tvog odobrenja). |
| K9 | Rumunjski Uvjeti nemaju točke 11–13, uključujući ograničenje odgovornosti. | `index.html` ro terms | **Nedostatak (P1)** | P1-22. |
| K10 | Uvjeti 4: „potvrđeni partner“ za stručnu provjeru plaće i pravnu procjenu ugovora; pravilnik ne zahtijeva da partner bude ovlašten (advokat / mzdový účetní). | Uvjeti 4, pravilnik | Rupa | Dodati u pravilnik: partner za „pravnu procjenu“ mora biti upisan advokat (provjera na cak.cz). Zasad nema partnera. |
| K11 | Uvjeti 11: dokumente vide samo ovlašteni suradnici; pravilnik koristi pojam „suradnici/partneri/vanjski stručnjaci“ bez uvjeta povjerljivosti. | Uvjeti 11, pravilnik | Rupa | P2: obveza povjerljivosti i obrade podataka u ugovoru sa suradnicima. |
| K12 | Podaci o pružatelju (`{provider}`) i živnost nisu upisani. | `site.config.js` | Nedostatak (tvoja radnja) | Upisati prije pokretanja 23. 12. |
| K13 | Uvjeti 6: naplata isključena, cijene fiktivne. Katalog prikazuje „od“ cijene. Nema sukoba, ali katalog ne kaže da naplata još nije uključena. | Uvjeti 6, katalog | Uočeno | Doplňující téma za odvjetnika (češki dokument, dio 8). |

Nijedno pravilo pravilnika ne protivi se Uvjetima ili katalogu **osim K3, gdje je pravilnik stroži od ugovora**; ispravlja se u ugovoru jer je stroža praksa sigurnija.

## 6. Razlikovanje: zakonski zahtjevi, preporučene mjere, vlastite pretpostavke

### A. Zakonski zahtjevi (izvori navedeni; provjereno samo sekundarnim izvorima, osim ako piše drugačije)

| Br. | Zahtjev | Izvor | Status provjere |
|---|---|---|---|
| A1 | Pravne usluge (zastupanje pred sudovima i drugim tijelima, davanje pravnih savjeta, sastavljanje isprava, pravni rozbory i druge oblike pravne pomoći) rezervirane su za ovlaštene osobe ako se obavljaju sustavno i uz naknadu. | Zákon č. 85/1996 Sb., § 1 odst. 2 | Potvrđeno preko ČAK-a i stručnih izvora; tekst zakona na zakonyprolidi.cz nije bio dohvatljiv |
| A2 | Zabranjeno je nuditi pravne usluge bez ovlaštenja i posredovati u pružanju takve usluge od neovlaštene osobe. | Zákon č. 85/1996 Sb., § 2 odst. 3 | Isto |
| A3 | Neovlašteno poduzimanje (§ 251 tr. zák.) može biti kazneno djelo; usnesení NS 5 Tdo 409/2024 odnosi se na pružanje pravnih usluga i zastupanje pred upravnim tijelima bez upisa u imenik odvjetnika. | Trestní zákoník § 251; NS 5 Tdo 409/2024 | Pročitano preko sekundarnih sažetaka, ne u punom tekstu |
| A4 | Za obavljanje djelatnosti potreban je živnostenský list/oprávnění; sadržaj oboru određuje uredba. Obor 70 = „Služby v oblasti administrativní správy, zejména sekretářské a podobné služby“; obor 69 = prijevodi za turizam, međunarodni promet, poslovanje (isključena sudska i upravna tumačenja). | Zákon č. 455/1991 Sb.; NV č. 278/2008 Sb., příloha 4 | Potvrđeno preko službenih i stručnih stranica; **primjenjivost na naš slučaj nije provjerena** |
| A5 | Ako obrađujemo osobne podatke u ime poslodavca (B2B), potreban je ugovor o obradi. | GDPR, čl. 28 | Opće pravilo; ovim auditom nije provjereno za naš slučaj |

### B. Preporučene mjere opreza (naša odluka, ne zakon)

| Br. | Mjera |
|---|---|
| B1 | Jedna riječ za besplatnu uslugu u svim jezicima: „objašnjenje“ (točka 4.3). |
| B2 | Opisnica opsega za svaku YELLOW uslugu, izjava klijenta (K2), kriteriji K1–K4. |
| B3 | Zabranjeno pisati tekst s argumentacijom; ako ured traži izjavu, piše je klijent. |
| B4 | Upućivanje odvjetniku po pravilniku, točka 7; evidencija što je učinjeno. |
| B5 | Rumunjski Uvjeti uskladiti s hrvatskim prije pokretanja. |
| B6 | Pregled češkog odvjetnika prije prvog plaćanja klijenta (plaćanja su isključena). |
| B7 | Ugovor o obradi podataka za B2B i povjerljivost suradnika. |
| B8 | Pisani scenarij za online konzultaciju od 60 minuta. |

### C. Vlastite pretpostavke (nisu potvrđene)

| Br. | Pretpostavka | Tko potvrđuje |
|---|---|---|
| C1 | Obor 70 (ili druga volná živnost) pokriva popunjavanje obrazaca za strance i organizaciju dokumentacije. | odvjetnik |
| C2 | Popunjavanje obrasca prema podacima klijenta nije „sastavljanje isprava“. | odvjetnik |
| C3 | Činjenično objašnjenje sadržaja dopisa nije pravni savjet. | odvjetnik |
| C4 | Pratnja u uredu bez punomoći i bez govorenja u ime klijenta je dopuštena. | odvjetnik |
| C5 | Neovjereni prijevodi su dopušteni bez posebnog oprávnění. | odvjetnik |
| C6 | Klasifikacija GREEN/YELLOW/ORANGE temelji se na nazivu usluge, ne na stvarnom izvođenju. | ti i suradnici (opisnice) |
| C7 | Podjela prihoda 50/50 sa suradnicima za administrativni rad nije problem. | odvjetnik |
| C8 | Upućivanje klijenta na ČAK (neutralno) nije posredovanje pravne usluge. | odvjetnik |
| C9 | Klijentova izjava (K2) dovoljno dokazuje da izbor vrste usluge nije naš. | odvjetnik |
| C10 | Prijevodi uvjeta (sr, bs, mk, uk, cs, en, ro) odgovaraju hrvatskom izvorniku; nisu provjereni od izvornih govornika. | izvorni govornici |

## 7. Što još nisam provjerio

- Nisam provjerio zakone osim onih u A1–A4, ni zakon o pobytu cizinců, zákon o zaměstnanosti, zákon o daňovém poradenství ni propise o zaštiti potrošača.
- Nisam provjerio je li pružatelj usluge upisan u obrtni registar.
- Nisam provjerio nijedan prijevod kao izvorni govornik.
- Klasifikacija 120 usluga temelji se na nazivima; katalog nema opisa.
- Ovo nije pravno mišljenje.

## 8. Što dalje

Predlažem redoslijed: (1) ti pregledaš P1 tablicu i odlučiš o P1-20/21 (katalog, komercijalno); (2) ja implementiram odobrene izmjene u svih 8 jezika na zasebnoj grani; (3) odvjetnik prima češki dokument (`docs/podklad-pro-advokata.cs.md`/`.docx`); (4) pravilnik se dopuni nakon odgovora. Ništa se ne objavljuje bez tvog „da“.
