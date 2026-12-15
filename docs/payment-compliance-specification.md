# Balkanis – tehnička specifikacija buduće naplate usklađene s potrošačkim pravom

Datum: 15. 12. 2026. · **Verzija 1.0 – ZAKLJUČENO kao radna osnova (vlasnik prihvatio 15. 12. 2026.).** Daljnje izmjene samo kao nova verzija s datumom; ništa se ne implementira, ne mijenja u bazi i ne otvara se razvojna faza za naplatu bez izričitog „da“. · Grana `faza10-gdpr` · **SPECIFIKACIJA / PRIJEDLOG. Ništa od ovoga nije implementirano.** Naplata je u produkciji isključena (`/api/config` → `payments: off`), AI asistent je isključen (`features.chat: false`). Ovaj dokument ne mijenja bazu, dizajn, cijene, katalog (120 usluga) ni poslovni model. Nije pravno mišljenje.

Oznake: **[KOD]** potvrđeno u kodu · **[BAZA]** potvrđeno čitanjem žive sheme (samo metapodaci, bez čitanja podataka) · **[ODLUKA]** odlučuje vlasnik · **[STRUČNJAK]** mora potvrditi češki odvjetnik/računovođa · **[NEPROVJ.]** nisam mogao pročitati u službenom izvoru.

---

## 0. Sažetak

1. Danas postoji **tehnička kostur naplate** (tablice `payments`, `payment_events`, `refunds`, `settlements`, `settlement_entries`, `payout_entries`, `settlement_rule_versions`, test-provider, webhook s potpisom, QR-uplata), ali **nema** pravnog sloja: ponude, prihvata ponude, zasebne izjave o ranom početku, evidencije verzije uvjeta, računa, izvršenog dijela usluge, elektroničkog odustanka ni reklamacija. To je glavni posao prije naplate.
2. Obračun 50/50 (`api/_settlement.js`) postoji kao **čista funkcija s testovima, ali ga nijedan API ne poziva** [KOD]. Dakle, isplata suradnicima još nije povezana s uplatama; to je dobro – povezat ćemo je tek s ispravnom zaštitom od povrata (odjeljak 6).
3. Pronašao sam **13 nalaza o postojećem kodu/shemi (S-1 … S-13, odjeljak 7.2)** koje treba riješiti prije prve stvarne uplate. Nijedan se ne očituje danas jer je naplata isključena. (Broj je u dokumentu provjeren skriptom nad tablicom 7.2.)
4. **Dva različita roka se ne smiju miješati:** zakonski rok za rješavanje reklamacije (30 dana, § 19 ZoOS, štiti potrošača) i **poslovno** razdoblje zadržavanja isplate suradnicima (naša odluka, štiti nas od isplate vraćenog novca) – odjeljak 6.5.
5. Zakonski okvir se mijenja **1. 1. 2027.** (gumb za odustanak, § 1830a OZ). Planirana naplata ne smije biti uključena bez tog gumba.

---

## 1. Pravni okvir (što je provjereno, a što nije)

### 1.1 Izvori i status provjere

Službene poveznice koje je odredio vlasnik: **zákon 159/2026 Sb.** – https://e-sbirka.gov.cz/sb/2026/159 (stranica se u ovom okruženju učitava bez teksta, dva pokušaja 15. 12. 2026., pa doslovni tekst nisam mogao pročitati; otvoriti u pregledniku i usporediti) i **ČOI, reklamacije zboží a služeb** – https://coi.gov.cz/pro-podnikatele/informace-pro-prodejce-zbozi-a-sluzeb/reklamace-zbozi-a-sluzeb/ (pročitana: potvrđuje 30 dana iz § 19 odst. 3 ZoOS uz dogovor o duljem roku, pisanu potvrdu pri podnošenju s datumom, predmetom, traženim rješenjem i kontaktom te pisanu potvrdu ishoda; „razumni rok“ spominje samo za digitalni sadržaj i digitalne usluge; stranica nema datum ažuriranja; navodi da rok teče uz suradnju potrošača). Ostali portal zakonyprolidi.cz nije bio dostupan. Zato su odredbe čitane preko sekundarnih čeških izvora (podnikatel.cz – tekst OZ „znění od 1. 1. 2026“ i zákon 634/1992; pravano.cz, radapartner.cz za novelu 159/2026). **Ništa niže nije pročitano doslovno u službenoj zbirci** – sve [STRUČNJAK] prije ugradnje u tekstove.

| Odredba | Što je utvrđeno (sažetak, ne doslovni tekst) | Izvor | Status |
|---|---|---|---|
| **§ 1826a OZ** | Prije plaćene elektroničke narudžbe trgovac mora jasno istaknuti bitne uvjete (glavna svojstva, ukupna cijena, trajanje) i potrošač mora izričito potvrditi obvezu plaćanja; gumb mora nositi oznaku „Objednávka zavazující k platbě“ ili jednakovrijednu; inače je ugovor ništav osim ako se potrošač na to pozove. | podnikatel.cz, OZ od 1. 1. 2026 | [STRUČNJAK] točan tekst gumba |
| **§ 1824a, § 1827 OZ** | Potvrda sklopljenog ugovora u tekstualnom obliku najkasnije do početka usluge; potvrda primitka narudžbe bez odgode; tekst ugovora i uvjeti u tekstualnom obliku. | isto | [STRUČNJAK] |
| **§ 1829 odst. 1 OZ** | Odustanak od ugovora na daljinu u roku **14 dana**; za usluge rok teče od sklapanja ugovora. Ako potrošač nije propisno poučen, rok se produžuje (do godinu dana i 14 dana, § 1829 odst. 4 – navodi pravano.cz). | podnikatel.cz, pravano.cz | [STRUČNJAK] |
| **§ 1830 OZ** | Odustanak bilo kojom jasnom izjavom; ako trgovac nudi vlastiti obrazac online, mora potvrditi prijem u tekstualnom obliku bez odgode. | podnikatel.cz | [STRUČNJAK] |
| **§ 1832 OZ** | Trgovac vraća sve primljene uplate **istim načinom plaćanja** u roku **14 dana** (rok i način: sažetak; za robu može zadržati povrat do povrata robe). | podnikatel.cz | [STRUČNJAK] |
| **§ 1834 OZ** | Ako je usluga počela na **izričit zahtjev potrošača** prije isteka roka, a potrošač odustane, plaća razmjerni dio cijene; ako je cijena nerazmjerno visoka, plaća uobičajenu cijenu. | podnikatel.cz | [STRUČNJAK] |
| **§ 1836 OZ** | Potrošač **ne snosi** troškove odustanka za usluge ako trgovac nije dao propisanu informaciju ili je počeo izvršenje bez izričitog zahtjeva potrošača. | podnikatel.cz | [STRUČNJAK] |
| **§ 1837 písm. a) OZ** | Nema odustanka za usluge koje su **u potpunosti izvršene**; za plaćene usluge samo ako je izvršenje počelo s prethodnim izričitim pristankom i nakon obavijesti da potpunim izvršenjem pravo prestaje. | podnikatel.cz | [STRUČNJAK] |
| § 1837 písm. l) | Digitalni sadržaj nepohranjen na nosaču – **ne primjenjujemo** jer usluge izvršavaju ljudi (usluga, ne digitalni sadržaj); pitanje za odvjetnika. | podnikatel.cz | [STRUČNJAK] |
| **§ 1830a OZ** (novo, zákon **159/2026 Sb.**, u primjeni od **1. 1. 2027.**, bez prijelaznih odredbi prema pravano.cz) | Gumb ili slična funkcija za odustanak kod ugovora na daljinu sklopljenih putem online sučelja uz pravo odustanka: istaknut, lako dostupan, dostupan **neprekinuto cijelo vrijeme roka za odustanak**; oznaka „Odstoupit od smlouvy“ ili jednako nedvosmislena; potrošač lako unese/potvrdi **ime, podatke o ugovoru, elektronički kontakt**; slanje drugim gumbom „Potvrdit odstoupení od smlouvy“ ili jednakovrijednim; trgovac **bez odgode** potvrdi prijem u tekstualnom obliku s **sadržajem izjave i datumom i vremenom slanja**. Prije sklapanja ugovora potrošača treba obavijestiti o gumbu i gdje je (§ 1820 odst. 1 písm. i). Ne stvara novo pravo, samo novi način. Prekršaj: do 5 000 000 CZK. Prenosi smjernicu (EU) 2023/2673. | pravano.cz, radapartner.cz, ranije: rowan.legal i dr. | **[NEPROVJ.]** doslovni tekst i sankcije; [STRUČNJAK] |
| **§ 19 zákona 634/1992 Sb.** (ZoOS) | **Zakonski** rok: reklamacija (uklj. otklanjanje nedostatka) mora biti riješena i potrošač obaviješten **najkasnije u 30 dana** od podnošenja, osim ako se trgovac sa potrošačem ne dogovori o duljem roku; po isteku roka potrošač ima prava kao kod neotklonjivog nedostatka (odustanak ili razumno sniženje, odst. 4). Trgovac mora izdati **pisanu potvrdu** o podnošenju (datum, sadržaj, traženi način rješenja, kontakt). Odnosi se i na usluge. Za digitalni sadržaj/usluge „razumni rok“. | podnikatel.cz (verzija od 20. 8. 2025.); **ČOI (službena stranica nadzornog tijela) potvrđuje 30 dana, potvrdu pri podnošenju i pisani ishod** | [STRUČNJAK] primjena na usluge (ČOI stranica ne kaže izričito da se 30 dana odnosi i na usluge, ali ne ograničava na robu) |

**Ispravak ranijeg stava:** u `consumer-rights-proposals.md` stajalo je da je 30 dana „interni standard“. To je bilo pogrešno: 30 dana je **zakonski rok** (§ 19 odst. 3 ZoOS), uz dopuštene iznimke i dogovor o duljem roku. Dokument je ispravljen u ovoj grani.

**Napomena o dvojbi:** za naše usluge (ljudski izvršena usluga s elektroničkim rezultatom) treba odvjetnik potvrditi (a) primjenjuje li se na usluge § 19 ZoOS u cijelosti ili se reklamacija usluge rješava po OZ (§ 2161 i dalje) – moj izvor kaže da se § 19 odnosi na „výrobky a služby“, i (b) je li gumb § 1830a potreban i kad pravo odustanka prestane potpunim izvršenjem (preporuka: gumb vidljiv dok god traje rok i dok usluga nije potpuno izvršena uz valjan pristanak; nakon toga prikazati poruku zašto odustanak više nije moguć).

### 1.2 Potrošač ili poslovni klijent: prema stvarnoj svrsi narudžbe

**Pravilo:** status klijenta se ne određuje prisutnošću IČO-a, nego **svrhom narudžbe** (privatna svrha = potrošač; svrha vezana uz vlastitu poslovnu/profesionalnu djelatnost = poduzetnik). OSVČ koji naručuje objašnjenje svoje stambene najamnine ili osobnog dopisa ÚP-a je **potrošač** unatoč IČO-u; posloprimac čiju narudžbu plaća poslodavac nije automatski potrošač, nego treba gledati tko je ugovorna strana. Konačna kvalifikacija: [STRUČNJAK].

Prijedlog toka:
1. U koraku narudžbe obavezno pitanje (2 opcije, prevedeno na 8 jezika): **„Naručujem za: ○ osobne/obiteljske potrebe ○ svoju djelatnost / tvrtku“** – zapisuje se uz narudžbu (`purpose`).
2. IČO se **ne** traži da bi se odredio status; traži se samo za račun kad je svrha „djelatnost“.
3. Ako je svrha „djelatnost“: ne prikazuje se potrošačko pravo odustanka, ne prikazuje se gumb za odustanak (nema obveze po § 1830a jer nema potrošača), primjenjuje se B2B ugovor. Ali: **sumnjive kombinacije** (npr. usluge 1–105 katalog „privatne potrebe“ s „svrha: djelatnost“) idu na ručni pregled; kod dvojbe se **primjenjuje strože, potrošačko pravilo** (rizik pogrešne klasifikacije snosi trgovac) [ODLUKA].
4. Usluge B2B skupine (katalog 106–120) po zadanom su „djelatnost“, ali izjava korisnika ostaje odlučujuća; ako je privatna osoba, vrijedi potrošački tok.
5. Zapis `purpose` i vrijeme izjave čuvaju se uz ponudu (dokaz).

### 1.3 Zahtjevi vlasnika za planirani model (preuzeto iz njegove tablice, 15. 12. 2026.)

Ovo je obvezujuća polazna točka za izgradnju. Stupac „Provjera“ pokazuje što sam sam mogao potvrditi u izvorima (sekundarni; službena zbirka nedostupna) – sve ostalo je vlasnikov zahtjev koji [STRUČNJAK] mora potvrditi.

| Izvor | Zahtjev za planirani model | Provjera / gdje se ugrađuje |
|---|---|---|
| OZ 89/2012, § 419 i § 420 | Kupca razvrstati prema svrsi konkretne narudžbe; IČO sam nije dovoljan; kod dvojbe primijeniti potrošačku zaštitu dok se klasifikacija ne razjasni. | Nisam čitao § 419/420 u izvoru. Ugrađeno u 1.2 (`purpose`, ručni pregled, strože pravilo). |
| § 1820, § 1824a, § 1826a | Prije ugovora: identitet pružatelja, opseg, ukupna cijena, rok, potrošačke informacije; mogućnost provjere podataka; završni gumb nedvosmisleno stvara obvezu plaćanja; potvrda ugovora na **trajnom mediju**. | § 1824a i § 1826a potvrđeni u sažetku (1.1). Ugrađeno: `offers` (4.1), `acceptances` (4.2), potvrda (G-5). Korak „provjera podataka“ = zaslon sažetka prije gumba. |
| § 1829 | 14 dana od sklapanja ugovora o običnoj usluzi; bez propisane poduke rok se može produžiti do dodatne godine; **naknadna poduka ima vlastiti učinak na rok**. | Produženje potvrđeno (1.1). Dio o učinku naknadne poduke nisam provjerio [STRUČNJAK]. Ugrađeno: `orders.withdrawal_deadline` mora se preračunati ako se poduka naknadno dostavi (zapis `instruction_sent_at`). |
| § 1830 | Nedvosmislena izjava, uključujući e-mail, ostaje valjana; ne tražiti razlog niti isključivo vlastiti obrazac. | Potvrđeno. Ugrađeno: `withdrawals.channel` (button/email/other), obrazac neobavezan (odjeljak 5). |
| § 1832 | Povrat bez nepotrebnog odgađanja, najkasnije 14 dana od odustanka; isti način plaćanja, osim ako potrošač prihvati drugi **bez dodatnog troška**. | 14 dana i isti način potvrđeni; iznimka (drugi način uz pristanak) nisam provjerio. Ugrađeno: `refunds.due_at`, `refunds.method` + zapis pristanka na drugi način. |
| § 1834 | Rad prije isteka roka na **izričit zahtjev i uz propisanu poduku**: razmjerna vrijednost do trenutka odustanka; kod prekomjerne ugovorene cijene mjerodavna je **tržišna vrijednost**. | Razmjerni dio potvrđen; poveznica s tržišnom vrijednošću donekle (uobičajena cijena). Ugrađeno: `work_log` s težinama (4.7) + ručno polje `market_value_minor` za dvojbene slučajeve. |
| § 1836(a) | Bez potrebne poduke ili izričitog zahtjeva za rani početak, **ne naplaćivati** djelomično izvršenje pri odustanku. | Potvrđeno. Ugrađeno kao tvrda kontrola: `proportional_minor = 0` ako ne postoji valjan `early_start_requests` red. |
| § 1837(a) | Gubitak prava kod naplatne usluge tek nakon **potpunog** izvršenja uz prethodni izričit pristanak i propisanu poduku/potvrdu; ne poistovjećivati s digitalnim sadržajem. | Potvrđeno. Ugrađeno: `orders.fully_performed_at` + uvjet valjanog zahtjeva; usluge se ne klasificiraju kao digitalni sadržaj (1.1, § 1837 l). |
| 634/1992, § 19 | Potvrda pri zaprimanju; rješenje i obavijest najkasnije 30 dana, osim dogovorenog duljeg roka; posebnosti za digitalni sadržaj **nisu automatski primjenjive** na naše ljudski izvršene usluge; evidentirati ishod; propušten rok može dati pravo na odustanak ili sniženje. | Potvrđeno (izvor navodi „razumni rok“ samo za digitalni sadržaj/usluge – mi ga ne primjenjujemo bez odluke odvjetnika). Ugrađeno: `complaints` (4.9). |
| 159/2026 Sb., novi § 1830a i izmjena § 1820 odst. 1 písm. i), od 1. 1. 2027. | Dvokoračna elektronička izjava, jednostavno dostupna cijelo vrijeme roka; odmah potvrditi sadržaj, datum i vrijeme slanja; prije ugovora objasniti postojanje i mjesto funkcije **i dati zakonski uzorak obrasca**. | Gumb, potvrda i obavijest o mjestu potvrđeni (odjeljak 5). **Obvezu davanja zakonskog uzorka obrasca nisam mogao potvrditi** – izvor navodi da ne kaže mijenja li se uzorak [NEPROVJ.]; zato u model stavljamo i uzorak obrasca u potvrdu i ponudu (nema štete ako se pokaže nepotrebnim). |

---

## 2. Postojeće stanje: što već imamo, a što treba nadograditi

Pregled živog Supabase projekta (samo `information_schema`/`pg_catalog`, bez čitanja redaka) i datoteka u repozitoriju.

### 2.1 Što već imamo (i smije se koristiti kao temelj)

| Komponenta | Što radi | Izvor |
|---|---|---|
| `orders` | Narudžba, `status` ∈ {ceka_placanje, placeno, u_obradi, isporuceno, otkazano}; `price_czk` cijeli CZK (0–100 000); `payment_mode` demo/live; `paid_at`; `anonymized_at`, `retain_until`; CHECK `orders_paid_has_payment` (plaćeno ⇒ `paid_at` i `payment_ref`), `orders_delivery_after_payment`, `orders_consent_check` (consent = true) | [BAZA] |
| `payments` | Iznos u haléřima (`amount_minor` > 0), valuta CZK, `provider` ∈ {test, qr_bank}, `provider_ref`, `variable_symbol` UNIQUE, `refunded_minor` ≤ `amount_minor` (CHECK), status ∈ {pending, paid, failed, mismatch, partially_refunded, refunded, disputed}; okidač `payments_lock` zabranjuje promjenu iznosa/valute/narudžbe/providera; jedna plaćena uplata po narudžbi (parcijalni unique indeks iz migracije) | [BAZA][KOD] |
| `payment_events` | Dnevnik događaja providera, `UNIQUE (provider, event_id)` → idempotentnost webhooka | [BAZA] |
| `refunds` | `payment_id`, `amount_minor` > 0, `reason`, `UNIQUE (payment_id, provider_ref)` | [BAZA] |
| `settlements` | Obračun po narudžbi: `gross`, `refunded`, `fee`, `direct_costs`, `base`, `rule_version`, `scenario`, `month`; `UNIQUE (order_id, rule_version)`; FK RESTRICT prema `orders` i `payments` | [BAZA] |
| `settlement_entries` | Knjiženja po korisniku, `kind` ∈ {accrual, correction}; **append-only** (okidač `ledger_append_only`) | [BAZA] |
| `payout_entries` | Zapisi isplata (`amount_minor` > 0), **append-only** | [BAZA] |
| `settlement_rule_versions` | Verzije pravila; odobrena verzija se ne može mijenjati (`rules_locked`); `approved_by/at` obvezni za status approved | [BAZA] |
| `audit_log` | Lanac hasheva, nepromjenjiv (`audit_log_chain`, `audit_log_immutable`, `verify_audit_chain()`) | [BAZA] |
| `consents` | Tablica postoji (`kind`, `version`, `granted`, `source`, `created_at`), ali je **prazna i nijedan kod u nju ne piše** | [BAZA][KOD] |
| `case_status_history` | Append-only povijest statusa slučajeva | [BAZA] |
| `api/_payments.js` | Provjera potpisa webhooka (HMAC, tolerancija 300 s), `decide()` (čista funkcija), `reconcile()` | [KOD] |
| `api/_payment_webhook.js` | Idempotentna obrada događaja; atomsko `pending → paid`; audit zapisi | [KOD] |
| `api/_payment_create.js` | Jedna otvorena uplata po narudžbi, cijena s poslužitelja (`servicePrice()`), rate limit | [KOD] |
| `api/_settlement.js` | `settle()` (integer, largest remainder), `correction()` (razlika kao novi zapis), `balances()`, CSV | [KOD] |
| `_money.js`, `_qr.js` | Cjelobrojni novac, QR uplata (SPAYD) | [KOD] |
| `paymentsMode()` | U produkciji uvijek `off` | [KOD] |
| `hit_rate_limit()` | DB rate limit | [BAZA] |

### 2.2 Što mora stvarno nadograditi / dodati (ne postoji)

| # | Potrebno | Zašto | Stanje |
|---|---|---|---|
| G-1 | **Ponuda (`offers`)** s konačnom cijenom, opisom, rokom valjanosti, verzijom | § 1826a, transparentnost cijene; danas cijena dolazi iz konfiguracije, a `orders.service` smije biti samo `payslip`/`contract` (CHECK) – 120 usluga iz kataloga ne mogu postati narudžbe | ne postoji |
| G-2 | **Prihvat ponude** s izjavom „naručujem s obvezom plaćanja“ | § 1826a | ne postoji (`orders.consent` je samo boolean) |
| G-3 | **Zahtjev za početak izvršenja prije isteka 14 dana** (zasebna izjava, tekstualni oblik) + potvrda da je potrošač obaviješten o razmjernom plaćanju i o gubitku prava nakon potpunog izvršenja | § 1834, § 1836, § 1837 písm. a) | ne postoji |
| G-4 | **Zapis verzije uvjeta i trenutka prihvata** | dokaz; `consents` je prazna i bez verzije dokumenta/hasha/IP-a | tablica postoji, ne koristi se |
| G-5a | **Potvrda sklapanja ugovora** na trajnom mediju (uvjeti, poduka o odustanku, uzorak obrasca, poveznica za odustanak) – šalje se pri sklapanju, **neovisno o plaćanju** | § 1824a, § 1827 | ne postoji; aplikacijska e-pošta (Resend ključ) nije postavljena |
| G-5b | **Potvrda uplate** – zasebna poruka nakon `paid`; ne zamjenjuje ni potvrdu ugovora ni račun | dobra praksa, dokaz | ne postoji |
| G-6 | **Račun** (broj, serija, datumi, PDV status), nepromjenjiv, storno/dobropis | računovodstvo, ZDPH | ne postoji |
| G-7 | **Evidencija izvršenog dijela usluge** (koraci, vrijeme, tko, postotak/iznos) | razmjerni iznos po § 1834; dokaz za reklamaciju | ne postoji (`case_status_history` bilježi samo status) |
| G-8 | **Elektronički odustanak** (dvostupanjski) s potvrdom primitka | § 1830a od 1. 1. 2027. | ne postoji |
| G-9 | **Reklamacije** s potvrdom, rokom 30 dana, pisanim ishodom | § 19 ZoOS | ne postoji (`gdpr_requests`/`data_requests` su za GDPR, ne za reklamacije) |
| G-10 | **Povrati kao proces** (zahtjev → odobrenje → izvršenje → knjiženje → korekcija obračuna) | § 1832 (14 dana) | postoji samo tablica `refunds` i webhook za događaj providera |
| G-11 | **Veza uplata → obračun → isplata** s odgodom i korekcijom | zaštita od isplate povrata | `_settlement.js` je izoliran, ne poziva ga nijedan API |
| G-12 | Proširenje `orders`/`payments.provider` za stvarnog providera i za 120 usluga | tehnički | CHECK ograničenja (vidi 7.2) |

---

## 3. Ciljni tok (stanja i dokazi)

```
ponuda (offers: draft → poslana → važeća | istekla | povučena)
  └─ klijent odabire svrhu (osobna / djelatnost)           [dokaz: purpose + vrijeme]
  └─ prikaz: bitni uvjeti, ukupna cijena, trajanje, pravo odustanka, gumb "Objednávka zavazující k platbě"
prihvat ponude (acceptances)                                 [dokaz: ponuda_id + verzija ponude + verzija uvjeta + hash teksta + vrijeme + kanal]
  └─ (neobavezno, odvojeno) zahtjev za početak prije isteka 14 dana (early_start_requests)
       [dokaz: tekst izjave, prihvaćena obavijest o razmjernom plaćanju i gubitku prava, vrijeme]
narudžba (orders: ceka_placanje)
POTVRDA SKLAPANJA UGOVORA (e-pošta + trajni medij)          [§ 1824a/1827: uvjeti, poduka, uzorak obrasca, mjesto gumba, poveznica za odustanak bez prijave; šalje se čim je ugovor sklopljen, a prije početka usluge; NE ovisi o uplati]
plaćanje (payments: pending → paid)                          [webhook/QR; idempotentno]
POTVRDA UPLATE (zasebna poruka)                              [uplata primljena, iznos, referenca; nije račun i nije potvrda ugovora]
račun (invoices)                                             [nepromjenjiv; broj iz serije; zasebni dokument]
izvršenje (work_log: koraci, vrijeme, izvršitelj)            [od najranije: nakon potvrde + early-start zahtjeva, ako je unutar 14 dana]
isporuka (delivered_at)
  ├─ odustanak (withdrawals) unutar roka  → razmjerni iznos → povrat → korekcija obračuna
  ├─ reklamacija (complaints) → potvrda → rješenje ≤ 30 dana → (popravak | popust | povrat)
  └─ obračun suradnicima (settlement) tek nakon isteka rokova i bez povratnih iznosa
```

**Pravila redoslijeda (tvrda, provjerava ih poslužitelj, ne sučelje):**
- Plaćanje se ne može otvoriti bez prihvaćene, još važeće ponude s iznosom jednakim iznosu uplate.
- Rad (`work_log`) za potrošača **ne smije početi** unutar 14 dana ako ne postoji valjan zahtjev za rani početak (inače § 1836 – korisnik ne snosi trošak). Iznimka: besplatno prvo objašnjenje bez obveze plaćanja.
- **Potvrda sklapanja ugovora šalje se prije početka usluge i ne čeka uplatu;** potvrda uplate i račun šalju se tek nakon `paid` i **ne smiju zamijeniti** potvrdu ugovora (različit sadržaj, različit pravni cilj, zasebni zapisi `documents_sent`: vrsta, vrijeme, id poruke).
- Račun se izdaje tek za `paid` uplatu.
- Obračun suradnicima ne postoji za narudžbu čiji rok odustanka teče ili je otvoren povrat/reklamacija (odjeljak 6).

---

## 4. Podatkovni model (prijedlog; ništa se ne primjenjuje bez „da“)

Sve nove tablice: RLS uključen, pristup samo preko poslužitelja (service role) i čitanje vlastitih redaka za korisnika; bez brisanja redaka koji su dokaz (append-only gdje je navedeno). Iznosi uvijek **cijeli brojevi u haléřima** (`_minor`), valuta CZK.

### 4.1 `offers` – pisana ponuda s konačnom cijenom [G-1]
`id`, `case_id` (FK), `user_id`, `service_code` (iz kataloga, 1–120), `description` (tekst ponude u jeziku korisnika) + `language`, `price_minor` (konačna cijena, s PDV-om ako je obveznik), `vat_minor`, `currency`, `valid_until`, `status` (draft, sent, accepted, expired, withdrawn), `terms_version`, `text_hash`, `created_by` (zaposlenik/suradnik), `sent_at`.
Pravila: nakon `sent` stupci `price_minor`, `description`, `service_code`, `terms_version` **nepromjenjivi** (okidač poput `payments_lock_amount`); promjena = nova ponuda s novim `id` (stara `withdrawn`). Nije moguće „naručiti“ nešto bez ponude.

### 4.2 `acceptances` – prihvat ponude i verzija uvjeta [G-2, G-4]
`id`, `offer_id` UNIQUE (jedan prihvat po ponudi), `user_id`, `accepted_at` (vrijeme poslužitelja), `terms_version`, `terms_hash`, `offer_hash`, `purpose` (personal | business), `confirmed_payment_obligation` boolean NOT NULL CHECK true, `ip_hash`/`user_agent_hash` (hash, ne izvorni podatak – GDPR minimizacija), `channel`.
Usklađeno s postojećom `consents`: **ne zamjenjujemo**, nego se `consents` koristi za privole (kolačići, marketing, privola za obradu dokumenata), a `acceptances` za ugovorni prihvat; nova tablica jer prihvat ima FK na ponudu i mora biti nepromjenjiv (append-only). [ODLUKA: jedna ili dvije tablice.]

### 4.3 `early_start_requests` – zahtjev za početak prije isteka 14 dana [G-3]
`id`, `acceptance_id` UNIQUE, `requested_at`, `statement_text_hash`, `statement_version`, `ack_proportional_payment` boolean CHECK true, `ack_loss_of_withdrawal_on_full_performance` boolean CHECK true, `text_form_copy_sent_at` (kada je potvrda poslana).
Pravila: **odvojen potvrdni okvir i odvojen zapis**, ne smije biti skriven u uvjetima; zahtjev se ne može predpopuniti; bez njega `work_log` za potrošača ne smije imati zapis unutar roka odustanka (kontrola na poslužitelju). Tekst izjave i poduke definira odvjetnik [STRUČNJAK].

### 4.4 `orders` – proširenje [G-12]
Dodati: `offer_id` (FK, UNIQUE), `purpose`, `withdrawal_deadline` (= prihvat + 14 dana ili produženi rok ako poduka nije dana), `performance_started_at`, `fully_performed_at`. Ukloniti ograničenje `orders_service_check` ili zamijeniti vezom na `service_code` iz ponude (katalog 120 usluga) – **migracija zahtijeva „da“**. `price_czk` ostaje samo za demo; stvarni iznos je `offers.price_minor`.

### 4.5 `payments` – proširenje
Dodati `idempotency_key` UNIQUE (po narudžbi), `offer_id`; proširiti `payments_provider_check` kad se odabere provider; dodati `refund_pending_minor` ili izračunavati iz `refunds` (vidi 6.3). Postojeće invarijante (iznos nepromjenjiv, jedna `paid` po narudžbi, `refunded_minor ≤ amount_minor`) ostaju.

### 4.6 `invoices` i `invoice_lines` [G-6]
`id`, `number` UNIQUE (serija godina/redni broj, bez rupa – generirati iz brojača u transakciji), `order_id`, `payment_id`, `issued_at`, `taxable_supply_date`, `seller_snapshot` jsonb (naziv, IČO, adresa, PDV status u trenutku izdavanja), `buyer_snapshot` jsonb (ime, adresa; IČO samo za svrhu „djelatnost“), `net_minor`, `vat_minor`, `gross_minor`, `kind` (invoice | credit_note), `credits_invoice_id` (za dobropis), `pdf_path`. **Nepromjenjivo (append-only)**; ispravak = dobropis + nova faktura. Rok čuvanja: 10 godina (pretpostavka iz `_erase.js`: `ACCOUNTING_RETENTION_YEARS = 10`; zakonski: računovodstveni dokumenti 5 g., godišnja izvješća 10 g. (§ 31 ZoÚ), porezni dokumenti 10 g. za obveznike PDV-a (§ 35 ZDPH) [STRUČNJAK]). Brisanje korisnika **anonimizira** račun samo koliko zakon dopušta; ne briše se.
**[ODLUKA / STRUČNJAK]:** je li Balkanis obveznik PDV-a i **tko izdaje račun** klijentu kad uslugu izvršava suradnik (model 50/50). Dok to nije riješeno, tablica se ne gradi.

### 4.7 `work_log` – evidencija izvršenog dijela [G-7]
`id`, `order_id`, `step_code`, `description`, `performed_by`, `performed_at`, `weight_bp` (težina koraka u baznim bodovima, ukupno ≤ 10000), `result_ref`. Append-only. Služi za izračun razmjernog dijela (§ 1834): **`proporcionalno = Σ weight_bp izvršenih koraka × cijena / 10000`**, zaokruženo cjelobrojno u haléřima (funkcija `allocate` iz `_settlement.js` već jamči zbroj bez gubitka). Težine koraka definira ponuda unaprijed (da razmjerni dio nije proizvoljan i da nije „nerazmjerno visok“). [STRUČNJAK: metoda razmjerne cijene.]

### 4.8 `withdrawals` – odustanak [G-8]
`id`, `order_id`, `submitted_at` (vrijeme poslužitelja – ono koje ide u potvrdu), `statement_text` (točan sadržaj izjave), `name`, `contract_ref`, `contact_email`, `channel` (button | email | other), `confirm_sent_at`, `confirm_message_id`, `status` (received, accepted, rejected_expired, rejected_fully_performed), `proportional_minor`, `refund_minor`, `decided_by`, `decided_at`.
Pravila: izjava se **uvijek bilježi** (i ako kasnije ocijenimo da je izvan roka ili da pravo ne postoji; odluku donosi čovjek, a potvrda primitka se šalje u svakom slučaju). Vidi odjeljak 5.

### 4.9 `complaints` – reklamacije [G-9]
`id`, `order_id`, `user_id`, `received_at`, `channel`, `content`, `requested_remedy`, `confirmation_sent_at`, `confirmation_ref`, `due_at` (= `received_at` + 30 dana; **računa baza**, ne aplikacija), `agreed_longer_until` (samo uz zapisan pristanak potrošača), `status` (received, in_progress, resolved, rejected, escalated), `outcome` (repair | rework | discount | refund | rejected), `outcome_text`, `outcome_sent_at`, `refund_id` (FK), `resolved_at`. Povijest statusa append-only. Dnevni nadzor: lista reklamacija s rokom ≤ 5 dana i upozorenje; po isteku roka bez rješenja sustav ih označava `overdue` (po zakonu se tretira kao neotklonjiv nedostatak – korisnik ima pravo na odustanak ili popust) [STRUČNJAK].

### 4.10 `refunds` – proširenje [G-10]
Dodati: `kind` (withdrawal | complaint | duplicate | goodwill | chargeback), `withdrawal_id`/`complaint_id`, `status` (requested, approved, executed, failed), `idempotency_key` UNIQUE, `requested_by`, `approved_by` (različita osoba od `requested_by` iznad praga [ODLUKA]), `due_at` (14 dana od odustanka), `executed_at`, `provider_ref` **NOT NULL kad je executed**.

---

## 5. Elektronički odustanak (§ 1830a) – funkcionalna specifikacija

- **Gdje:** na stranici narudžbe i u računu (stalno vidljiv) te u potvrdi narudžbe; ne samo u uvjetima. Dostupan **bez prekida** od sklapanja ugovora do isteka roka (14 dana ili produženog roka).
- **Korak 1:** gumb „**Odstoupit od smlouvy**“ (uz prijevod na jezik sučelja; češka oznaka obavezno vidljiva – [STRUČNJAK] hoće li zadovoljiti prijevod). Otvara obrazac s unaprijed popunjenim imenom, oznakom narudžbe/ugovora i e-adresom iz profila koje korisnik može izmijeniti.
- **Korak 2:** gumb „**Potvrdit odstoupení od smlouvy**“ šalje izjavu.
- **Odmah nakon slanja:** poslužitelj zapisuje `withdrawals` red s vremenom poslužitelja i šalje e-poštu s **točnim sadržajem izjave i datumom i vremenom slanja** (§ 1830a odst. 5). Zahtjev: aplikacijska e-pošta mora raditi (danas nema `RESEND_API_KEY`) – **preduvjet naplate**.
- **Nakon potpunog izvršenja** (§ 1837 písm. a, uz valjan pristanak i poduku): gumb se zamjenjuje porukom zašto odustanak više nije moguć; izjava i dalje ne smije biti odbijena automatski – o njoj odlučuje čovjek [STRUČNJAK].
- **Bez pristupa računu (obavezno):** odustanak ne smije ovisiti o prijavi. Ostvaruje se na tri neovisna načina: (1) **poveznica u potvrdi sklapanja ugovora** s potpisanim jednokratnim tokenom vezanim uz ugovor (token ne otkriva podatke narudžbe; vrijedi do kraja roka za odustanak; može se obnoviti novim zahtjevom); (2) **javna stranica „Odstoupit od smlouvy“** dostupna iz podnožja svake stranice, bez prijave: korisnik unosi ime, broj ugovora/narudžbe i e-adresu, a poslužitelj potvrdu šalje **samo** na e-adresu zapisanu uz ugovor (nema otkrivanja postoji li narudžba; ujednačen odgovor, rate limit, zaštita od zlouporabe); (3) odustanak e-poštom (§ 1830) koji se ručno evidentira. U svim slučajevima izjava se bilježi, potvrda se šalje, a odluka o učinku ostaje čovjeku. Isto vrijedi ako je račun obrisan/anonimiziran (`orders.user_id` je tada NULL) ili je korisnik zaboravio lozinku/izgubio MFA. Dvokoračnost (§ 1830a) zadržava se i na javnoj stranici.
- **Za „djelatnost“:** ne prikazuje se.
- **Ne zamjenjuje** e-poštu: izjava poslana e-poštom (§ 1830) mora se isto evidentirati i potvrditi.
- **Poduka prije ugovora:** u ponudi i prije prihvata navesti da gumb postoji i gdje je (izmjena § 1820 odst. 1 písm. i, od 1. 1. 2027.) – u 8 jezika.
- **Testovi:** (1) gumb prisutan za svaku narudžbu potrošača do isteka roka; (2) dva koraka, ne jedan; (3) potvrda sadrži sadržaj i vrijeme; (4) ponovljeno slanje ne stvara dupli povrat; (4a) odustanak radi bez prijave, s obrisanim računom i s isteklim tokenom (javna stranica); (4b) javna stranica ne otkriva postoji li narudžba; (5) nakon isteka roka izjava se evidentira, ali ne pokreće automatski povrat.

---

## 6. Sprječavanje dvostrukog povrata, dvostruke naplate i isplate vraćenih iznosa

### 6.1 Dvostruka naplata

| Rizik | Kontrola | Stanje |
|---|---|---|
| Dvije uplate za istu narudžbu | parcijalni unique indeks: jedna `paid` po narudžbi | postoji [BAZA/KOD] |
| Dvije otvorene (pending) uplate | `_payment_create.js` vraća postojeću; dodati `idempotency_key` UNIQUE da to jamči baza, ne samo upit | djelomično |
| Provider šalje isti događaj dvaput | `payment_events UNIQUE (provider, event_id)` + atomsko `pending → paid` | postoji |
| Ručna QR uplata i kartica za isto | jedan `payments` red po narudžbi i metodi; `variable_symbol` UNIQUE; ako stigne druga stvarna uplata za već plaćenu narudžbu → status `duplicate_payment`, automatski red u `refunds` kind=duplicate (potpuni povrat) i obavijest vlasniku | **dodati** |
| Klik „plati“ dvaput | rate limit + `idempotency_key` iz klijenta | dijelom |
| Iznos ne odgovara | `mismatch` ne postaje `paid`, ide ručnoj provjeri | postoji |

### 6.2 Dvostruki povrat

Pravila koja moraju vrijediti **u bazi**, ne samo u aplikaciji:
1. **Ograničenje zbroja:** `Σ refunds.amount_minor (status ≠ failed) ≤ payments.amount_minor`. Danas postoji samo `payments.refunded_minor ≤ amount_minor` [BAZA]; ali `refunded_minor` se u webhooku ažurira kao „pročitaj–zbroji–upiši“ (`refunded_minor: payment.refunded_minor + amount`) što pri **dva istodobna različita događaja** može izgubiti jedno ažuriranje (nedovoljno zbrojeno), a CHECK ne hvata podbrojenje. Rješenje: jedna **SQL funkcija** `apply_refund(payment_id, amount, idempotency_key, …)` koja u jednoj transakciji zaključa redak (`SELECT … FOR UPDATE`), provjeri zbroj, umetne red u `refunds` i izračuna `refunded_minor` iz zbroja.
2. **Idempotency ključ** na `refunds` (UNIQUE) – ponovni zahtjev (dvoklik, ponavljanje provider događaja, dvije osobe) vraća isti rezultat.
3. **`UNIQUE (payment_id, provider_ref)` ne štiti kad je `provider_ref` NULL** (u PostgreSQL-u NULL vrijednosti se ne smatraju jednakima) – ručni povrat bez reference može se unijeti više puta [BAZA]. Rješenje: `provider_ref` obavezan kad je `executed`, a za `requested/approved` jedinstvenost preko `idempotency_key`.
4. **Jedan povrat po razlogu:** za `kind=withdrawal` UNIQUE (`withdrawal_id`), za `kind=complaint` UNIQUE (`complaint_id`, `kind`) – isti odustanak ne može dati dva povrata.
5. **Povrat istim načinom plaćanja** (§ 1832): iznos se vraća kroz isti providera/isti račun; ručni povrat iz banke upisuje se kao `executed` s referencom uplate; reconcile (`reconcile()` u `_payments.js`) uspoređuje s izvodom i javlja razlike.
6. **Dva puta povrata s dva izvora** (odustanak i reklamacija za istu narudžbu): povrat se uvijek računa na **preostali iznos** (`amount − Σ refunds`), nikad na izvornu cijenu; sučelje prikazuje preostalo.
7. Svaki povrat piše `audit_log` zapis (`payment.refund` već postoji za webhook; dodati za ručne povrate i za svaku odluku u `withdrawals`/`complaints`). Napomena: **radnje admina trenutno se ne bilježe u audit** (nalaz iz GDPR audita, `gdpr-audit.md`) – za povrate to je uvjet.
8. **Dvije osobe** za povrate iznad praga [ODLUKA].

### 6.3 Isplata suradnicima iznosa koji su vraćeni klijentu

Cilj: suradnik i vlasnik/partner dobivaju udio samo od **zadržanog** novca.

1. **Obračun se računa na neto:** `settle()` već računa `net = gross − refunded` i `base = max(0, net − fee − costs)` [KOD]. Dodati: `settlement` nije konačan dok postoji otvoren rok odustanka/povrata/reklamacije.
2. **Odgoda (hold):** nova stavka stanja `settlements.hold_until` (npr. kraj roka odustanka + 30 dana reklamacijskog roka ili duže ako je u tijeku reklamacija) i `holds` ako postoji otvoren `withdrawal`/`complaint`/`disputed` uplata. **Isplata (`payout_entries`) se ne može unijeti za iznos koji pripada obračunu pod holdom** (kontrola u funkciji `record_payout`, ne u sučelju).
3. **Korekcije umjesto izmjena:** kad nastane povrat nakon obračuna, `correction(old, new)` knjiži razliku kao novi `settlement_entries` zapis `kind='correction'` s negativnim iznosom (stari se zapisi nikad ne mijenjaju; `ledger_append_only` to jamči [BAZA]). **Provjeriti:** `payout_entries.amount_minor > 0` – isplate ne mogu biti negativne, pa se povrat (clawback) mora izraziti kao **negativna korekcija** u `settlement_entries`, a `balances()` automatski smanjuje „dugovano“.
4. **Negativno stanje (već isplaćeno, pa vraćeno klijentu):** `owed_minor < 0` znači da suradnik duguje; sustav **ne šalje automatski negativne isplate**, nego (a) prebija s idućim obračunom, (b) prikazuje vlasniku upozorenje. Pravna priroda (zahtjev vraćanja suradniku, ugovor) = [STRUČNJAK] i dio ugovora o suradnji (`collaborator-confidentiality.md`).
5. **Jedinstvenost obračuna:** `UNIQUE (order_id, rule_version)` već osigurava da se ista narudžba ne obračuna dvaput po istoj verziji pravila [BAZA]; za nove verzije koristi se `correction`, ne drugi accrual. Dodati `UNIQUE` na (`settlement_id`, `kind='accrual'`, `beneficiary_role`, `beneficiary_id`) da se isti udio ne knjiži dvaput.
6. **Idempotentnost isplate:** `payout_entries.reference` UNIQUE (po `period` i korisniku) – isti bankovni nalog ne može se upisati dvaput.
7. **Mjesečno usklađenje:** `Σ settlement_entries = Σ (payments.paid − refunds.executed − fee − direct_costs)` po mjesecu; razlika > 0 blokira isplate.
8. **Pravilo 50/50 nije pravno-računovodstveno odobreno** (`PROPOSED_RULES_V1` je prijedlog; status 'proposal') [KOD] → prije naplate vlasnik i računovođa odobravaju verziju pravila (`approved_by/at`).

### 6.4 Redoslijed događaja koji sustav mora podnijeti (testovi)

1. Uplata → odustanak 3. dan, usluga nije počela → puni povrat; obračun = 0; isplata blokirana.
2. Uplata → rani početak → odustanak 5. dana nakon 40 % posla → razmjerni dio 40 % ostaje, 60 % se vraća; obračun na 40 %; korekcija ako je obračun već nastao.
3. Dva istodobna zahtjeva za povrat (race) → samo jedan prolazi.
4. Provider pošalje `payment.refunded` za iznos koji je već ručno vraćen → `mismatch`, bez drugog povrata.
5. Uplata dvaput (QR + kartica) → druga ide na `duplicate_payment` i automatski povrat.
6. Reklamacija 31. dana bez odgovora → `overdue`, upozorenje.
7. Isplata za narudžbu s otvorenom reklamacijom → odbijena.
8. Ponovljeni webhook → bez učinka.

### 6.5 Dva različita roka: zakonski rok reklamacije i poslovno zadržavanje isplate

| | **Zakonski rok za rješavanje reklamacije** | **Poslovno razdoblje zadržavanja isplate suradnicima** |
|---|---|---|
| Što je | 30 dana od podnošenja (§ 19 odst. 3 ZoOS), osim ako se potrošač pismeno dogovori o duljem roku | Naše unutarnje pravilo kad se smije isplatiti udio suradniku |
| Kome služi | Štiti potrošača (sam rok i posljedice isteka) | Štiti Balkanis i ostale suradnike od isplate novca koji se može vratiti |
| Tko ga određuje | Zakon; mi ga ne možemo skratiti ni produljiti jednostrano | Vlasnik [ODLUKA – vrijednost nije određena] |
| Počinje | Podnošenjem svake pojedine reklamacije | Predloženo: najkasnije od kraja roka za odustanak i isporuke; trajanje određuje vlasnik |
| Učinak | Po isteku bez rješenja – prava kao kod neotklonjivog nedostatka | Isplata je blokirana dok traje hold i dok postoji otvoren povrat/reklamacija/spor |
| Zapis | `complaints.due_at` | `settlements.hold_until`, `holds` |

Pravila: (1) hold **nikad ne skraćuje, ne zamjenjuje i ne mijenja** zakonski rok; istek holda ne znači da reklamacije više nisu moguće. (2) Reklamacija ili povrat nakon isplate **ne zaustavljaju** zakonske obveze prema klijentu: povrat klijentu ide uvijek; dug suradniku se rješava korekcijom (6.3, t. 3–4). (3) Duljina holda nije zakon, pa je u ugovoru sa suradnikom i u izvještajima označena kao poslovna odluka. (4) Dogovor o duljem roku reklamacije s potrošačem bilježi se u `complaints.agreed_longer_until` s dokazom pristanka; nikad se ne pretpostavlja.

### 6.6 Idempotentnost financijskih operacija (baza i pružatelj plaćanja)

Načelo: svaka operacija koja pomiče novac ili knjiži iznos ima **ključ idempotentnosti** i vraća isti rezultat pri ponavljanju.

**U bazi**
- Tablica `idempotency_keys`: `scope` (create_payment, refund, payout, settlement, withdrawal_decision), `key`, `request_hash`, `status` (started, done, failed), `result_ref`, `created_at`; `UNIQUE (scope, key)`. Isti ključ s drugim `request_hash` = greška (zlouporaba ili bug), ne tihi prolaz.
- Ključevi su **deterministički iz poslovnog događaja**, ne slučajni po pokušaju: `payment:{order_id}:{n}`, `refund:{withdrawal_id|complaint_id|duplicate_payment_id}`, `payout:{beneficiary}:{period}`, `settlement:{order_id}:{rule_version}`.
- Operacija = jedna SQL funkcija u jednoj transakciji (`apply_payment`, `apply_refund`, `record_payout`, `apply_settlement_correction`) koja zaključa redak (`FOR UPDATE`), provjeri invarijante i upiše rezultat; klijentski kod ne radi „pročitaj pa upiši“.
- UNIQUE ograničenja na poslovnoj razini (jedan povrat po odustanku/reklamaciji, jedna uplata `paid` po narudžbi, jedan accrual po obračunu i korisniku, jedna isplata po referenci).
- `payment_events` ostaje barijera za događaje providera; **obrada događaja i njegov rezultat moraju biti u istoj transakciji** ili se događaj u slučaju greške oslobađa (vidi S-11 i S-12).

**Kod pružatelja plaćanja** (ovisi o odabranom provideru [ODLUKA])
- Pri stvaranju uplate i povrata koristiti provider-ov mehanizam idempotentnosti (npr. zaglavlje s ključem) ako ga ima; ključ = naš deterministički ključ.
- Prije slanja zahtjeva provideru zapis u bazi sa stanjem `requested`, zatim `submitted`; odgovor providera → `executed`/`failed`. **Ako odgovor nije stigao (timeout), stanje je `submitted_unknown`, a ne `failed`:** ne ponavlja se slijepo, nego se upit prema provideru (po našem ključu/referenci) razriješi stanje; tek zatim ponovni pokušaj.
- Bankovni QR (`qr_bank`) nema API za idempotentnost: uparivanje po `variable_symbol` + usklađenje s izvodom; svaka uplata na izvodu može se upariti **samo jednom** (UNIQUE na referencu bankovne transakcije); uplata bez para ide na ručni pregled; višak/duplikat → automatski red povrata.
- Webhook potpis i vremenska tolerancija ostaju (već postoje). Uz to: rad s događajima **neovisno o redoslijedu** (6.7).
- Dnevno usklađenje (`reconcile`) uspoređuje naše zapise s izvještajem providera/banke i prijavljuje razlike, ne ispravlja ih automatski.

### 6.7 Konkurentne transakcije, ponovljeni webhookovi, naknadni povrati i korekcije obračuna

Pregled je napravljen čitanjem postojećeg koda (`_payment_webhook.js`, `_payments.js`, `_settlement.js`) i ograničenja u bazi. Rezultat: što je pokriveno, a što nije.

| Scenarij | Danas | Zahtjev |
|---|---|---|
| Isti webhook stigne dvaput | Pokriveno: `UNIQUE (provider, event_id)` → 409 → „duplicate“ | zadržati |
| Isti webhook stigne istodobno dvaput | Pokriveno istim UNIQUE | zadržati |
| Webhook padne usred obrade pa se ponovi | Djelomično: kod `paid` ima popravak (ponovni `markOrderPaid`); kod **povrata ne** – vidi S-12 | popravak za sve vrste događaja |
| Dva različita povrata istodobno | **Nije pokriveno** (S-1) | `apply_refund` + zaključavanje |
| `payment.refunded` stigne **prije** `payment.succeeded` | **Događaj se gubi** (S-11): odluka je „ignore: not_paid“, događaj je već zapisan kao obrađen, pa ga provider pri ponovnom slanju prima kao duplikat | stanje `deferred`: događaj se sprema i ponovno obrađuje nakon `paid`; nikad ga ne označiti obrađenim ako nije primijenjen |
| Povrat veći od preostalog iznosa | Pokriveno: `mismatch` + CHECK u bazi | zadržati; dodati Σ povrata iz `refunds` |
| Povrat nakon što je obračun napravljen i isplaćen | **Nije pokriveno** (nema veze povrat → obračun) | `apply_settlement_correction` (6.3) |
| Povrat nakon zatvaranja mjeseca | Nije pokriveno | korekcija ide u **tekući** mjesec s oznakom izvornog mjeseca; stari mjesec se ne mijenja |
| Chargeback/spor nakon isplate | Samo status `disputed` | hold + korekcija; negativno stanje suradnika (6.3, t. 4) |
| Odustanak i reklamacija istodobno za istu narudžbu | Nije pokriveno | povrat uvijek na preostali iznos; jedan `refunds` tok po narudžbi |
| Dvije osobe odobre isti povrat | Nije pokriveno | UNIQUE po `withdrawal_id`/`complaint_id`; `approved_by` ≠ `requested_by` |
| Isplata istodobno s povratom | Nije pokriveno | `record_payout` i `apply_refund` zaključavaju isti obračun; isplata ne smije prijeći `owed_minor` |
| Ponovljeni obračun (isto pravilo) | Pokriveno: `UNIQUE (order_id, rule_version)` | zadržati |
| Novi obračun po drugoj verziji pravila | `correction()` postoji, nije povezan | samo kao korekcija, nikad novi accrual |
| Satni pomak/vrijeme | Webhook ima toleranciju 300 s | vremena se uvijek zapisuju sa servera (`now()`) |

Obvezni testovi za svaki redak označen „nije pokriveno“ (uključeni u plan testiranja, odjeljak 9).

### 6.8 Osnovica podjele 50/50 – POSLOVNA ODLUKA, NIJE POTVRĐENA

Postojeći kod (`PROPOSED_RULES_V1`, status `proposal`) sadrži samo **prijedlog**: scenarij „partner izvodi“ 50 % vlasnik / 50 % partner; scenarij „suradnik izvodi“ 50 % suradnik / 25 % vlasnik / 25 % partner; osnovica = bruto − naknade za plaćanje − izravni troškovi, nakon odbitka povrata. Ništa od toga nije odobreno (`approved_by/at` prazno). **Prije naplate vlasnik mora odlučiti, a računovođa potvrditi:**

1. Je li osnovica **bez PDV-a** (PDV nije prihod, ako je Balkanis obveznik), bruto ili neto?
2. Odbijaju li se naknade providera, bankovni troškovi, troškovi prijevoda/putovanja i tko ih snosi?
3. Što se događa s osnovicom pri **djelomičnom povratu** i pri **razmjernom dijelu** po § 1834 (dijeli se samo zadržani iznos)?
4. Odbija li se iznos povrata zbog reklamacije koja je suradnikova greška samo od njegova udjela ili od svih?
5. Kako se računa udio pri spornoj uplati (chargeback) i pri neplaćenoj usluzi?
6. Zaokruživanje: `allocate` (najveći ostatak) – prihvatljivo?
7. Je li „50/50“ jedini model ili samo jedan od dva scenarija?
Do odluke: pravilo ostaje `proposal`, **nijedan obračun se ne radi ni testno kao „stvaran“**, a dokumentacija (ovaj odjeljak, `collaborator-confidentiality.md`) ne smije tvrditi da su udjeli utvrđeni.

---

## 7. Pregled postojećeg koda i sheme: nalazi

### 7.1 Što je dobro i ostaje
Cjelobrojni novac; idempotentnost događaja; nepromjenjiv iznos uplate; jedna plaćena uplata po narudžbi; append-only knjige i audit lanac; produkcija uvijek `off`; verzije pravila obračuna s odobrenjem.

### 7.2 Slabosti koje treba riješiti prije prve stvarne uplate

| ID | Nalaz | Rizik | Prijedlog |
|---|---|---|---|
| S-1 | Webhook ažurira `refunded_minor` čitanjem i zapisom (nije atomsko) | izgubljeno ažuriranje pri dva istodobna povrata | SQL funkcija s `FOR UPDATE` (6.2) |
| S-2 | `refunds.provider_ref` može biti NULL pa UNIQUE ne sprječava dupliciranje | dvostruki ručni povrat | `idempotency_key` + NOT NULL kod `executed` |
| S-3 | `payments.order_id` ima `ON DELETE CASCADE` na narudžbu (uplate i povrati bi nestali brisanjem narudžbe); `settlements` ima RESTRICT pa brisanje tek u dijelu slučajeva puca | gubitak računovodstvenog dokaza | promijeniti u RESTRICT; narudžbe se anonimiziraju, ne brišu |
| S-4 | `orders.service` CHECK samo `payslip`/`contract`; `price_czk` ≤ 100 000 cijelih CZK; `orders.consent` samo boolean | 120 usluga ne mogu postati narudžbe; nema dokaza verzije uvjeta | proširenje preko `offers`/`acceptances` (4.1–4.4) |
| S-5 | Radnje administratora (`admin.js`) ne upisuju se u `audit_log`; izvoz ne uključuje bilješke | povrati i statusi bez traga | audit za sve novčane radnje (uvjet naplate) |
| S-6 | `consents` prazna; nijedan kod ne piše | nema dokaza privole | koristiti za privole; ugovorni prihvat u `acceptances` |
| S-7 | Aplikacijska e-pošta nije postavljena (`RESEND_API_KEY` nije u Vercelu) | nema potvrde narudžbe/odustanka | preduvjet |
| S-8 | `_settlement.js` nije povezan; nema `hold`; `payout_entries.amount_minor > 0` | isplata prije isteka rokova; nema negativne isplate | 6.3 |
| S-9 | Više okruženja: `DEMO_PAYMENTS=1` u pregledu grane `redizajn` | demo cijene pomiješane sa stvarnim | brisati prije prve naplate; `price_is_demo` uvijek false za live |
| S-10 | `payments_provider_check` ∈ {test, qr_bank}; stvarni provider nije odabran | – | migracija uz odabir [ODLUKA] |
| S-11 | Događaj `payment.refunded` koji stigne prije `payment.succeeded` bit će označen kao obrađen s rezultatom „ignore“, a kasnije ponavljanje providera se tretira kao duplikat | povrat se trajno izgubi, uplata ostaje „paid“ iako je novac vraćen | stanje `deferred` + ponovna obrada (6.7) |
| S-12 | Kod povrata se red u `refunds` upisuje, a zatim se zasebno ažurira `payments`; ako drugi korak padne, ponovljeni događaj dobije 409 na prvom koraku i preskoči ažuriranje; rezultat ažuriranja se ne provjerava | `refunded_minor` i status uplate ostanu netočni | jedna transakcija (`apply_refund`) |
| S-13 | `payout_entries.reference` i `settlement_entries` nemaju UNIQUE protiv ponavljanja (provjereno u ograničenjima: samo CHECK-ovi) | isti nalog/udio se može knjižiti dvaput | UNIQUE + `idempotency_keys` (6.3, 6.6) |

Napomena: ovo su nalazi čitanja koda i sheme; nisam pokretao nikakve upite koji mijenjaju bazu.

---

## 8. Redoslijed izrade (kada vlasnik odobri; svaka faza zasebna grana i migracija uz „da“)

| Faza | Sadržaj | Preduvjeti |
|---|---|---|
| P0 | Odluke: PDV status, tko izdaje račun, provider, odobrenje pravila 50/50, pravni tekstovi (odvjetnik) | – |
| P1 | Ispravno pokretanje bez naplate (23. 12.) – bez promjena ovog dokumenta | – |
| P2 | `offers`, `acceptances`, `early_start_requests`, prošireni `orders` + sučelje ponude i prihvata (8 jezika) | P0 |
| P3 | E-pošta potvrde, `withdrawals` i dvostupanjski gumb (**mora biti gotov do 1. 1. 2027. ako se naplata uključi poslije**) | P2, Resend |
| P4 | `complaints` + nadzor rokova 30 dana | P2 |
| P5 | `work_log` + razmjerni iznos | P2 |
| P6 | `apply_refund` funkcija, `refunds` proširenje, reconcile | P2, provider |
| P7 | `invoices` | P0 (PDV) |
| P8 | Povezivanje obračuna: hold, korekcije, mjesečno usklađenje | P6, P7 |
| P9 | Test-mod end-to-end (scenariji 6.4), pregled odvjetnika i računovođe, tek tada „da“ za stvarnu naplatu | sve |

---

## 9. Plan testiranja

Automatski testovi (Node, kao dosadašnji; uz scenarije 6.4 i **svaki redak „nije pokriveno“ iz tablice 6.7**, odustanak bez prijave i istek tokena, redoslijed događaja providera (povrat prije uplate), prekid usred obrade, timeout providera (`submitted_unknown`), dva istodobna povrata/isplate; baza simulirana ili testno okruženje, **bez stvarnih osobnih podataka**): scenariji 6.4; jedinični testovi za razmjerni iznos (zaokruživanje, zbroj = cijena); testovi redoslijeda (nema plaćanja bez ponude, nema rada bez zahtjeva za rani početak, nema isplate pod holdom); testovi dvostupanjskog gumba i sadržaja potvrde; testovi da `payments: off` ostaje u produkciji. Ručni pregled prije uključivanja: pregled svih tekstova u 8 jezika (osobito češkog).

---

## 10. Otvorena pitanja (odgovori određuju izgradnju)

1. **[ODLUKA/STRUČNJAK]** Je li Balkanis obveznik PDV-a? Tko je ugovorna strana i izdavatelj računa (Balkanis ili suradnik)?
2. **[STRUČNJAK]** Primjenjuje li se na naše usluge § 19 ZoOS u cijelosti i kako se rješavaju reklamacije ugovora o usluzi? Što je „reklamacija“ za uslugu čiji je ishod tekst?
3. **[STRUČNJAK]** Točne oznake gumba (češki obavezno?) i mjesto; mora li gumb ostati nakon potpunog izvršenja?
4. **[STRUČNJAK]** Metoda razmjernog dijela (§ 1834) i dopuštenost unaprijed utvrđenih težina koraka.
5. **[STRUČNJAK]** Pravna priroda povrata suradniku nakon isplate (ugovor o suradnji).
6. **[ODLUKA]** Prag za dvije osobe kod povrata; **trajanje poslovnog holda prije isplate suradniku (nije isto što i zakonski rok reklamacije, 6.5)**; osnovica podjele 50/50 (6.8, nije potvrđeno).
7. **[ODLUKA]** Provider plaćanja (bankovni QR ili kartice) i način povrata istim putem.
8. **[STRUČNJAK]** Klasifikacija klijenata po svrsi (1.2), posebno OSVČ i plaćanje od strane poslodavca.
9. **[STRUČNJAK]** Čuvanje računa i dokaza o prihvatu (rokovi, anonimizacija korisnika).

## 11. Što u ovoj specifikaciji nije sigurno

- Doslovni tekst § 1830a, § 1826a, § 1832, § 1834, § 1836, § 1837 i § 19 nije pročitan u službenoj zbirci (e-Sbírka nedostupna); oslonio sam se na sekundarne izvore navedene u tablici 1.1.
- Iznos kazne i vrijeme primjene novele 159/2026 preuzeti su iz sekundarnih izvora.
- Pravna klasifikacija naših usluga i potrošača po svrsi stvar je odvjetnika.
