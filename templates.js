// BalkanCZ – neslužbeni predlošci dokumenata (čestná prohlášení, kupní smlouvy, plné moci).
// Dokument je uvijek na češkom; sučelje (nazivi polja, opisi) na jeziku korisnika.
// Ništa se ne sprema: podaci postoje samo u pregledniku dok je obrazac otvoren.
// Pravni okvir: zákon č. 89/2012 Sb., občanský zákoník (kupní smlouva § 2079 a násl., zastoupení § 441 a násl.).
(function (root) {
  const LANGS = ['sr', 'bs', 'hr', 'mk', 'ro', 'uk', 'cs', 'en'];
  const t = (sr, bs, hr, mk, ro, uk, en) => ({ sr, bs, hr, mk, ro, uk, en });

  const ui = {
    title: t('Šabloni za štampu i popunjavanje', 'Šabloni za printanje i popunjavanje', 'Predlošci za ispis i popunjavanje', 'Шаблони за печатење и пополнување', 'Modele de tipărit și completat', 'Шаблони для друку й заповнення', 'Templates to print and fill in'),
    intro: t(
      'Nezvanični šabloni na češkom: izjave (čestné prohlášení), kupoprodajni ugovori i punomoćja. Odštampaj prazan obrazac ili ga popuni ovde i sačuvaj kao PDF. Ono što upišeš ostaje samo u tvom pregledaču i ne čuvamo ga.',
      'Nezvanični šabloni na češkom: izjave (čestné prohlášení), kupoprodajni ugovori i punomoći. Isprintaj prazan obrazac ili ga popuni ovdje i sačuvaj kao PDF. Ono što upišeš ostaje samo u tvom pregledniku i ne spremamo ga.',
      'Neslužbeni predlošci na češkom: časne izjave (čestné prohlášení), kupoprodajni ugovori i punomoći. Ispiši prazan obrazac ili ga popuni ovdje i spremi kao PDF. Ono što upišeš ostaje samo u tvom pregledniku i ne spremamo ga.',
      'Неофицијални шаблони на чешки: изјави (čestné prohlášení), купопродажни договори и полномошна. Испечати празен образец или пополни го тука и зачувај го како PDF. Она што ќе го внесеш останува само во твојот прелистувач и не го чуваме.',
      'Modele neoficiale în cehă: declarații pe proprie răspundere (čestné prohlášení), contracte de vânzare-cumpărare și împuterniciri. Tipărește formularul gol sau completează-l aici și salvează-l ca PDF. Ce scrii rămâne doar în browserul tău și nu salvăm nimic.',
      'Неофіційні шаблони чеською: заяви під власну відповідальність (čestné prohlášení), договори купівлі-продажу та довіреності. Роздрукуй порожній бланк або заповни його тут і збережи як PDF. Те, що ти вводиш, залишається лише у твоєму браузері, ми це не зберігаємо.',
      'Unofficial templates in Czech: solemn declarations (čestné prohlášení), sales contracts and powers of attorney. Print a blank form or fill it in here and save it as a PDF. What you type stays only in your browser and we don\'t store it.'),
    warning: t(
      'Ovo nisu zvanični obrasci institucija. Pre potpisa proveri da li kancelarija traži sopstveni obrazac ili overen potpis.',
      'Ovo nisu zvanični obrasci institucija. Prije potpisa provjeri traži li ured vlastiti obrazac ili ovjeren potpis.',
      'Ovo nisu službeni obrasci institucija. Prije potpisa provjeri traži li ured vlastiti obrazac ili ovjeren potpis.',
      'Ова не се официјални обрасци на институциите. Пред потпишување провери дали канцеларијата бара свој образец или заверен потпис.',
      'Acestea nu sunt formulare oficiale ale instituțiilor. Înainte de semnare verifică dacă autoritatea cere propriul formular sau semnătură legalizată.',
      'Це не офіційні бланки установ. Перед підписанням перевір, чи не вимагає установа власного бланка або засвідченого підпису.',
      'These are not official forms of any institution. Before signing, check whether the office requires its own form or a certified signature.'),
    badge: t('Nezvanični šablon', 'Nezvanični šablon', 'Neslužbeni predložak', 'Неофицијален шаблон', 'Model neoficial', 'Неофіційний шаблон', 'Unofficial template'),
    all: t('Sve', 'Sve', 'Sve', 'Сè', 'Toate', 'Усе', 'All'),
    printBlank: t('Odštampaj prazan', 'Isprintaj prazan', 'Ispiši prazan', 'Испечати празен', 'Tipărește gol', 'Друкувати порожній', 'Print blank'),
    fill: t('Popuni', 'Popuni', 'Popuni', 'Пополни', 'Completează', 'Заповнити', 'Fill in'),
    printFilled: t('Odštampaj ili sačuvaj PDF', 'Isprintaj ili sačuvaj PDF', 'Ispiši ili spremi PDF', 'Испечати или зачувај PDF', 'Tipărește sau salvează PDF', 'Друкувати або зберегти PDF', 'Print or save as PDF'),
    pdfHint: t('U prozoru za štampu izaberi „Sačuvaj kao PDF” ako želiš fajl.', 'U prozoru za printanje odaberi „Sačuvaj kao PDF” ako želiš datoteku.', 'U prozoru za ispis odaberi „Spremi kao PDF” ako želiš datoteku.', 'Во прозорецот за печатење избери „Зачувај како PDF“ ако сакаш датотека.', 'În fereastra de tipărire alege „Salvează ca PDF” dacă vrei un fișier.', 'У вікні друку обери «Зберегти як PDF», якщо потрібен файл.', 'In the print window choose “Save as PDF” if you want a file.'),
    preview: t('Pregled dokumenta (češki)', 'Pregled dokumenta (češki)', 'Pregled dokumenta (češki)', 'Преглед на документот (чешки)', 'Previzualizarea documentului (cehă)', 'Попередній перегляд (чеською)', 'Document preview (Czech)'),
    close: t('Zatvori', 'Zatvori', 'Zatvori', 'Затвори', 'Închide', 'Закрити', 'Close'),
    clear: t('Obriši unos', 'Obriši unos', 'Obriši unos', 'Избриши го внесот', 'Șterge datele', 'Очистити', 'Clear'),
    inputHint: t('Podatke upiši kao u dokumentima. Dokument se pravi na češkom; prazna polja ostaju kao tačkice za ručno popunjavanje.', 'Podatke upiši kao u dokumentima. Dokument se pravi na češkom; prazna polja ostaju kao tačkice za ručno popunjavanje.', 'Podatke upiši kao u dokumentima. Dokument se izrađuje na češkom; prazna polja ostaju kao točkice za ručno popunjavanje.', 'Внеси ги податоците како во документите. Документот се изготвува на чешки; празните полиња остануваат како точки за рачно пополнување.', 'Scrie datele ca în acte. Documentul se generează în cehă; câmpurile goale rămân punctate pentru completare de mână.', 'Вводь дані так, як у документах. Документ створюється чеською; порожні поля залишаються крапками для заповнення від руки.', 'Enter details as they appear in your documents. The document is generated in Czech; empty fields stay dotted for filling in by hand.'),
    officialTitle: t('Zvanični obrasci institucija', 'Zvanični obrasci institucija', 'Službeni obrasci institucija', 'Официјални обрасци на институциите', 'Formulare oficiale ale instituțiilor', 'Офіційні бланки установ', 'Official forms of institutions'),
    note: t('Napomena', 'Napomena', 'Napomena', 'Забелешка', 'Notă', 'Примітка', 'Note')
  };

  const groups = {
    declaration: t('Izjave', 'Izjave', 'Časne izjave', 'Изјави', 'Declarații pe proprie răspundere', 'Заяви', 'Declarations'),
    sale: t('Kupoprodajni ugovori', 'Kupoprodajni ugovori', 'Kupoprodajni ugovori', 'Купопродажни договори', 'Contracte de vânzare-cumpărare', 'Договори купівлі-продажу', 'Sales contracts'),
    poa: t('Punomoćja', 'Punomoći', 'Punomoći', 'Полномошна', 'Împuterniciri', 'Довіреності', 'Powers of attorney')
  };

  const roles = {
    declarant: t('Davalac izjave', 'Davalac izjave', 'Izjavitelj', 'Давател на изјавата', 'Declarant', 'Заявник', 'Person making the declaration'),
    seller: t('Prodavac', 'Prodavac', 'Prodavatelj', 'Продавач', 'Vânzător', 'Продавець', 'Seller'),
    buyer: t('Kupac', 'Kupac', 'Kupac', 'Купувач', 'Cumpărător', 'Покупець', 'Buyer'),
    principal: t('Vlastodavac (daje punomoćje)', 'Opunomoćilac (daje punomoć)', 'Opunomoćitelj (daje punomoć)', 'Полномошнодавач (дава полномошно)', 'Mandant (dă împuternicirea)', 'Довіритель (видає довіреність)', 'Principal (gives the power of attorney)'),
    agent: t('Punomoćnik (prima punomoćje)', 'Opunomoćenik (prima punomoć)', 'Opunomoćenik (prima punomoć)', 'Полномошник (прима полномошно)', 'Împuternicit (primește împuternicirea)', 'Представник (отримує довіреність)', 'Agent (receives the power of attorney)'),
    details: t('Detalji', 'Detalji', 'Pojedinosti', 'Детали', 'Detalii', 'Подробиці', 'Details'),
    vehicle: t('Vozilo', 'Vozilo', 'Vozilo', 'Возило', 'Vehicul', 'Транспортний засіб', 'Vehicle'),
    signing: t('Potpis', 'Potpis', 'Potpis', 'Потпис', 'Semnare', 'Підписання', 'Signing')
  };

  const person = {
    name: t('Ime i prezime', 'Ime i prezime', 'Ime i prezime', 'Име и презиме', 'Nume și prenume', "Ім'я та прізвище", 'Full name'),
    birth: t('Datum rođenja', 'Datum rođenja', 'Datum rođenja', 'Датум на раѓање', 'Data nașterii', 'Дата народження', 'Date of birth'),
    address: t('Adresa prebivališta', 'Adresa prebivališta', 'Adresa prebivališta', 'Адреса на живеење', 'Adresa de domiciliu', 'Адреса проживання', 'Home address'),
    doc: t('Broj ličnog dokumenta (pasoš ili boravišna karta)', 'Broj ličnog dokumenta (pasoš ili boravišna kartica)', 'Broj osobnog dokumenta (putovnica ili boravišna kartica)', 'Број на личен документ (пасош или карта за престој)', 'Numărul actului de identitate (pașaport sau permis de ședere)', 'Номер документа (паспорт або картка перебування)', 'ID document number (passport or residence card)')
  };

  const fields = {
    p1_name: { label: person.name }, p1_birth: { label: person.birth, short: true }, p1_address: { label: person.address }, p1_doc: { label: person.doc, short: true },
    p2_name: { label: person.name }, p2_birth: { label: person.birth, short: true }, p2_address: { label: person.address }, p2_doc: { label: person.doc, short: true },
    statement: { long: true, label: t('Tekst izjave (na češkom)', 'Tekst izjave (na češkom)', 'Tekst izjave (na češkom)', 'Текст на изјавата (на чешки)', 'Textul declarației (în cehă)', 'Текст заяви (чеською)', 'Text of the declaration (in Czech)') },
    stay_address: { label: t('Adresa na kojoj stvarno boraviš', 'Adresa na kojoj stvarno boraviš', 'Adresa na kojoj stvarno boraviš', 'Адреса на која навистина престојуваш', 'Adresa unde locuiești efectiv', 'Адреса фактичного проживання', 'Address where you actually live') },
    stay_since: { short: true, label: t('Od kada (datum)', 'Od kada (datum)', 'Od kada (datum)', 'Од кога (датум)', 'De când (data)', 'З якої дати', 'Since (date)') },
    household_address: { label: t('Adresa zajedničkog domaćinstva', 'Adresa zajedničkog domaćinstva', 'Adresa zajedničkog kućanstva', 'Адреса на заедничкото домаќинство', 'Adresa gospodăriei comune', 'Адреса спільного домогосподарства', 'Address of the shared household') },
    household_members: { long: true, label: t('Osobe u domaćinstvu (ime, datum rođenja, srodstvo)', 'Osobe u domaćinstvu (ime, datum rođenja, srodstvo)', 'Osobe u kućanstvu (ime, datum rođenja, odnos)', 'Лица во домаќинството (име, датум на раѓање, сродство)', 'Persoanele din gospodărie (nume, data nașterii, relația)', "Особи в домогосподарстві (ім'я, дата народження, родинний зв'язок)", 'People in the household (name, date of birth, relationship)') },
    matter: { long: true, label: t('Na šta se odnosi (zahtev, postupak ili radnja)', 'Na šta se odnosi (zahtjev, postupak ili radnja)', 'Na što se odnosi (zahtjev, postupak ili radnja)', 'На што се однесува (барање, постапка или дејство)', 'La ce se referă (cerere, procedură sau acțiune)', 'Чого стосується (заява, процедура чи дія)', 'What it concerns (application, procedure or action)') },
    authority: { label: t('Institucija ili kancelarija', 'Institucija ili ured', 'Institucija ili ured', 'Институција или канцеларија', 'Instituția sau autoritatea', 'Установа чи орган', 'Institution or office') },
    docs_what: { long: true, label: t('Šta punomoćnik preuzima (dokumenti, pošiljke)', 'Šta opunomoćenik preuzima (dokumenti, pošiljke)', 'Što opunomoćenik preuzima (dokumenti, pošiljke)', 'Што презема полномошникот (документи, пратки)', 'Ce ridică împuternicitul (documente, colete)', 'Що отримує представник (документи, відправлення)', 'What the agent collects (documents, parcels)') },
    valid_until: { short: true, optional: true, label: t('Punomoćje važi do (nije obavezno)', 'Punomoć važi do (nije obavezno)', 'Punomoć vrijedi do (nije obavezno)', 'Полномошното важи до (не е задолжително)', 'Valabilă până la (opțional)', "Дійсна до (не обов'язково)", 'Valid until (optional)') },
    item_desc: { long: true, label: t('Predmet prodaje (opis, serijski broj)', 'Predmet prodaje (opis, serijski broj)', 'Predmet prodaje (opis, serijski broj)', 'Предмет на продажба (опис, сериски број)', 'Obiectul vânzării (descriere, număr de serie)', 'Предмет продажу (опис, серійний номер)', 'Item sold (description, serial number)') },
    price: { short: true, label: t('Kupoprodajna cena (Kč)', 'Kupoprodajna cijena (Kč)', 'Kupoprodajna cijena (Kč)', 'Купопродажна цена (Kč)', 'Prețul (Kč)', 'Ціна (Kč)', 'Price (CZK)') },
    payment_note: { label: t('Način plaćanja (npr. gotovinom pri potpisu)', 'Način plaćanja (npr. gotovinom pri potpisu)', 'Način plaćanja (npr. gotovinom pri potpisu)', 'Начин на плаќање (на пр. во готово при потпишување)', 'Modul de plată (de ex. numerar la semnare)', 'Спосіб оплати (напр. готівкою при підписанні)', 'Payment method (e.g. cash on signing)') },
    handover_date: { short: true, label: t('Datum predaje', 'Datum predaje', 'Datum predaje', 'Датум на предавање', 'Data predării', 'Дата передачі', 'Handover date') },
    defects: { long: true, optional: true, label: t('Poznati nedostaci (ako ih nema, ostavi prazno)', 'Poznati nedostaci (ako ih nema, ostavi prazno)', 'Poznati nedostaci (ako ih nema, ostavi prazno)', 'Познати недостатоци (ако ги нема, остави празно)', 'Defecte cunoscute (dacă nu există, lasă gol)', 'Відомі недоліки (якщо немає, залиш порожнім)', 'Known defects (leave empty if none)') },
    veh_make: { label: t('Marka i model', 'Marka i model', 'Marka i model', 'Марка и модел', 'Marca și modelul', 'Марка і модель', 'Make and model') },
    veh_vin: { short: true, label: t('VIN', 'VIN', 'VIN', 'VIN', 'VIN', 'VIN', 'VIN') },
    veh_plate: { short: true, label: t('Registarska oznaka', 'Registarska oznaka', 'Registarska oznaka', 'Регистарска ознака', 'Număr de înmatriculare', 'Реєстраційний номер', 'Registration plate') },
    veh_year: { short: true, label: t('Godina proizvodnje', 'Godina proizvodnje', 'Godina proizvodnje', 'Година на производство', 'Anul fabricației', 'Рік випуску', 'Year of manufacture') },
    veh_km: { short: true, label: t('Stanje kilometraže (km)', 'Stanje kilometraže (km)', 'Stanje brojila (km)', 'Состојба на километражата (km)', 'Kilometraj (km)', 'Пробіг (км)', 'Mileage (km)') },
    veh_tp: { short: true, label: t('Broj saobraćajne dozvole (ORV) ili tehničkog lista', 'Broj saobraćajne dozvole (ORV) ili tehničkog lista', 'Broj prometne dozvole (ORV) ili tehničkog lista', 'Број на сообраќајна дозвола (ORV) или технички лист', 'Nr. certificatului de înmatriculare (ORV) sau al cărții tehnice', 'Номер свідоцтва про реєстрацію (ORV) або техпаспорта', 'Registration certificate (ORV) or technical card number') },
    place: { short: true, label: t('Mesto potpisa', 'Mjesto potpisa', 'Mjesto potpisa', 'Место на потпишување', 'Locul semnării', 'Місце підписання', 'Place of signing') },
    date: { short: true, label: t('Datum potpisa', 'Datum potpisa', 'Datum potpisa', 'Датум на потпишување', 'Data semnării', 'Дата підписання', 'Date of signing') }
  };

  const vehicleNote = t(
    'Promenu vlasnika treba prijaviti u registru vozila (obecní úřad s rozšířenou působností) u roku od 10 radnih dana.',
    'Promjenu vlasnika treba prijaviti u registru vozila (obecní úřad s rozšířenou působností) u roku od 10 radnih dana.',
    'Promjenu vlasnika treba prijaviti u registru vozila (obecní úřad s rozšířenou působností) u roku od 10 radnih dana.',
    'Промената на сопственикот треба да се пријави во регистарот на возила (obecní úřad s rozšířenou působností) во рок од 10 работни дена.',
    'Schimbarea proprietarului trebuie înregistrată în registrul vehiculelor (obecní úřad s rozšířenou působností) în termen de 10 zile lucrătoare.',
    'Зміну власника потрібно зареєструвати в реєстрі транспортних засобів (obecní úřad s rozšířenou působností) протягом 10 робочих днів.',
    'The change of owner must be registered at the vehicle register (obecní úřad s rozšířenou působností) within 10 working days.');

  // --- České texty dokumentů -------------------------------------------------
  const P = (f, n) => `${f(`p${n}_name`)}, nar. ${f(`p${n}_birth`)}, bytem ${f(`p${n}_address`)}, číslo dokladu totožnosti ${f(`p${n}_doc`)}`;
  const PLACE = f => ['p', `V ${f('place')} dne ${f('date')}`];
  const declHead = f => [['h', 'ČESTNÉ PROHLÁŠENÍ'], ['p', `Já, níže podepsaný/á ${P(f, 1)},`], ['p', 'čestně prohlašuji, že']];
  const declTail = f => [['p', 'Jsem si vědom/a právních následků nepravdivého prohlášení.'], PLACE(f), ['sig', ['podpis']]];

  const saleBody = (f, has, subject, extra = []) => [
    ['h', 'KUPNÍ SMLOUVA'],
    ['sub', 'uzavřená podle § 2079 a násl. zákona č. 89/2012 Sb., občanský zákoník'],
    ['p', `<b>Prodávající:</b> ${P(f, 1)}<br>(dále jen „prodávající“)`],
    ['p', 'a'],
    ['p', `<b>Kupující:</b> ${P(f, 2)}<br>(dále jen „kupující“)`],
    ['h2', 'I. Předmět koupě'],
    ['p', `Prodávající prodává kupujícímu ${subject} (dále jen „předmět koupě“) a kupující jej kupuje do svého vlastnictví.`],
    ['h2', 'II. Kupní cena'],
    ['p', `Smluvní strany se dohodly na kupní ceně ve výši ${f('price')} Kč. Způsob úhrady: ${f('payment_note')}.`],
    ['h2', 'III. Stav předmětu koupě'],
    ['p', `Kupující prohlašuje, že se se stavem předmětu koupě seznámil a v tomto stavu jej kupuje. ${has('defects') === false ? 'Prodávající prohlašuje, že mu nejsou známy žádné vady předmětu koupě.' : `Prodávající upozornil kupujícího na tyto vady: ${f('defects')}.`}`],
    ...extra,
    ['h2', `${extra.length ? 'V' : 'IV'}. Předání a přechod vlastnického práva`],
    ['p', `Předmět koupě bude kupujícímu předán dne ${f('handover_date')}. Vlastnické právo přechází na kupujícího okamžikem převzetí předmětu koupě.`],
    ['h2', `${extra.length ? 'VI' : 'V'}. Závěrečná ustanovení`],
    ['p', 'Smlouva je vyhotovena ve dvou stejnopisech, z nichž každá smluvní strana obdrží jeden. Smluvní strany prohlašují, že smlouvu uzavírají svobodně a vážně, že si ji přečetly a s jejím obsahem souhlasí.'],
    PLACE(f),
    ['sig', ['prodávající', 'kupující']]
  ];
  const vehicleSubject = (f, kind) => `${kind} tovární značky a typu ${f('veh_make')}, VIN ${f('veh_vin')}, registrační značka ${f('veh_plate')}, rok výroby ${f('veh_year')}, stav počítadla ujetých kilometrů ${f('veh_km')} km, číslo osvědčení o registraci vozidla / technického průkazu ${f('veh_tp')}, včetně dokladů a klíčů`;
  const vehicleExtra = [
    ['h2', 'IV. Další ujednání'],
    ['p', 'Prodávající prohlašuje, že vozidlo není zatíženo právy třetích osob (zejména zástavním právem nebo leasingem) a že stav počítadla ujetých kilometrů podle jeho vědomí odpovídá skutečnosti. Smluvní strany se zavazují zajistit zápis změny vlastníka v registru silničních vozidel do 10 pracovních dnů ode dne převodu.']
  ];

  const poaBody = (f, has, scope, extra = []) => [
    ['h', 'PLNÁ MOC'],
    ['p', `<b>Zmocnitel:</b> ${P(f, 1)}`],
    ['p', 'tímto zmocňuje'],
    ['p', `<b>Zmocněnce:</b> ${P(f, 2)},`],
    ['p', scope],
    ...extra,
    ...(has('valid_until') === false ? [] : [['p', `Tato plná moc se uděluje na dobu do ${f('valid_until')}.`]]),
    PLACE(f),
    ['sig', ['podpis zmocnitele']],
    ['p', 'Zmocnění v plném rozsahu přijímám.'],
    ['sig', ['podpis zmocněnce']]
  ];

  const items = [
    { id: 'decl-general', group: 'declaration', cz: 'Čestné prohlášení (obecné)', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'statement', 'place', 'date'],
      text: { title: t('Opšta izjava', 'Opća izjava', 'Opća časna izjava', 'Општа изјава', 'Declarație generală', 'Загальна заява', 'General declaration'),
        desc: t('Za izjavu koju sam napišeš, npr. kada kancelarija traži „čestné prohlášení”.', 'Za izjavu koju sam napišeš, npr. kada ured traži „čestné prohlášení”.', 'Za izjavu koju sam napišeš, npr. kad ured traži „čestné prohlášení”.', 'За изјава што сам ја пишуваш, на пр. кога канцеларијата бара „čestné prohlášení“.', 'Pentru o declarație scrisă de tine, de ex. când autoritatea cere „čestné prohlášení”.', 'Для заяви, яку пишеш сам, напр. коли установа вимагає «čestné prohlášení».', 'For a declaration you write yourself, e.g. when an office asks for a “čestné prohlášení”.') },
      build: (f, has) => [...declHead(f), ['p', f('statement')], ...declTail(f)] },
    { id: 'decl-residence', group: 'declaration', cz: 'Čestné prohlášení o místě pobytu', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'stay_address', 'stay_since', 'place', 'date'],
      text: { title: t('Izjava o mestu boravka', 'Izjava o mjestu boravka', 'Izjava o mjestu boravka', 'Изјава за место на престој', 'Declarație privind locul de ședere', 'Заява про місце проживання', 'Declaration of place of residence'),
        desc: t('Potvrđuješ na kojoj adresi stvarno živiš i od kada.', 'Potvrđuješ na kojoj adresi stvarno živiš i od kada.', 'Potvrđuješ na kojoj adresi stvarno živiš i od kada.', 'Потврдуваш на која адреса навистина живееш и од кога.', 'Confirmi la ce adresă locuiești efectiv și de când.', 'Підтверджуєш, за якою адресою фактично живеш і з якого часу.', 'You confirm the address where you actually live and since when.') },
      build: (f, has) => [...declHead(f), ['p', `se ode dne ${f('stay_since')} skutečně zdržuji na adrese ${f('stay_address')}.`], ...declTail(f)] },
    { id: 'decl-household', group: 'declaration', cz: 'Čestné prohlášení o společné domácnosti', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'household_address', 'household_members', 'place', 'date'],
      text: { title: t('Izjava o zajedničkom domaćinstvu', 'Izjava o zajedničkom domaćinstvu', 'Izjava o zajedničkom kućanstvu', 'Изјава за заедничко домаќинство', 'Declarație privind gospodăria comună', 'Заява про спільне домогосподарство', 'Declaration of a shared household'),
        desc: t('Navodiš sa kim živiš u zajedničkom domaćinstvu, npr. za socijalna davanja ili boravak člana porodice.', 'Navodiš s kim živiš u zajedničkom domaćinstvu, npr. za socijalna davanja ili boravak člana porodice.', 'Navodiš s kim živiš u zajedničkom kućanstvu, npr. za socijalna davanja ili boravak člana obitelji.', 'Наведуваш со кого живееш во заедничко домаќинство, на пр. за социјални давања или престој на член на семејството.', 'Arăți cu cine locuiești în gospodărie comună, de ex. pentru prestații sau șederea unui membru al familiei.', "Зазначаєш, з ким живеш спільним господарством, напр. для соціальних виплат чи перебування члена сім'ї.", "You state who you live with in one household, e.g. for benefits or a family member's residence.") },
      build: (f, has) => [...declHead(f), ['p', `na adrese ${f('household_address')} žiji ve společné domácnosti s těmito osobami: ${f('household_members')}. Společně s nimi trvale žiji a společně uhrazujeme náklady na své potřeby.`], ...declTail(f)] },
    { id: 'decl-truth', group: 'declaration', cz: 'Čestné prohlášení o pravdivosti údajů', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'matter', 'place', 'date'],
      text: { title: t('Izjava o istinitosti podataka', 'Izjava o istinitosti podataka', 'Izjava o istinitosti podataka', 'Изјава за вистинитост на податоците', 'Declarație privind veridicitatea datelor', 'Заява про правдивість даних', 'Declaration that information is true'),
        desc: t('Potvrđuješ da su podaci u zahtevu ili prijavi istiniti i potpuni.', 'Potvrđuješ da su podaci u zahtjevu ili prijavi istiniti i potpuni.', 'Potvrđuješ da su podaci u zahtjevu ili prijavi istiniti i potpuni.', 'Потврдуваш дека податоците во барањето или пријавата се вистинити и целосни.', 'Confirmi că datele din cerere sau formular sunt adevărate și complete.', 'Підтверджуєш, що дані в заяві чи анкеті правдиві й повні.', 'You confirm that the details in an application or form are true and complete.') },
      build: (f, has) => [...declHead(f), ['p', `všechny údaje, které jsem uvedl/a v tomto podání: ${f('matter')}, jsou pravdivé a úplné a že jsem nezamlčel/a žádné skutečnosti, které jsou pro věc rozhodné.`], ...declTail(f)] },
    { id: 'sale-general', group: 'sale', cz: 'Kupní smlouva (obecná)', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'p2_name', 'p2_birth', 'p2_address', 'p2_doc', 'item_desc', 'price', 'payment_note', 'defects', 'handover_date', 'place', 'date'],
      text: { title: t('Opšti kupoprodajni ugovor', 'Opći kupoprodajni ugovor', 'Opći kupoprodajni ugovor', 'Општ купопродажен договор', 'Contract general de vânzare-cumpărare', 'Загальний договір купівлі-продажу', 'General sales contract'),
        desc: t('Za prodaju stvari između dva privatna lica.', 'Za prodaju stvari između dvije privatne osobe.', 'Za prodaju stvari između dvije privatne osobe.', 'За продажба на предмет меѓу две приватни лица.', 'Pentru vânzarea unui bun între două persoane fizice.', 'Для продажу речі між двома приватними особами.', 'For selling an item between two private persons.') },
      build: (f, has) => saleBody(f, has, f('item_desc')) },
    { id: 'sale-car', group: 'sale', cz: 'Kupní smlouva na osobní automobil', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'p2_name', 'p2_birth', 'p2_address', 'p2_doc', 'veh_make', 'veh_vin', 'veh_plate', 'veh_year', 'veh_km', 'veh_tp', 'price', 'payment_note', 'defects', 'handover_date', 'place', 'date'], note: vehicleNote,
      text: { title: t('Kupoprodajni ugovor za automobil', 'Kupoprodajni ugovor za automobil', 'Kupoprodajni ugovor za automobil', 'Купопродажен договор за автомобил', 'Contract de vânzare-cumpărare pentru autoturism', 'Договір купівлі-продажу автомобіля', 'Car sales contract'),
        desc: t('Sa podacima o vozilu (VIN, registarska oznaka, kilometraža).', 'S podacima o vozilu (VIN, registarska oznaka, kilometraža).', 'S podacima o vozilu (VIN, registarska oznaka, kilometri).', 'Со податоци за возилото (VIN, регистарска ознака, километража).', 'Cu datele vehiculului (VIN, număr de înmatriculare, kilometraj).', 'З даними про авто (VIN, номер, пробіг).', 'With vehicle details (VIN, registration plate, mileage).') },
      build: (f, has) => saleBody(f, has, vehicleSubject(f, 'osobní automobil'), vehicleExtra) },
    { id: 'sale-moto', group: 'sale', cz: 'Kupní smlouva na motocykl', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'p2_name', 'p2_birth', 'p2_address', 'p2_doc', 'veh_make', 'veh_vin', 'veh_plate', 'veh_year', 'veh_km', 'veh_tp', 'price', 'payment_note', 'defects', 'handover_date', 'place', 'date'], note: vehicleNote,
      text: { title: t('Kupoprodajni ugovor za motocikl', 'Kupoprodajni ugovor za motocikl', 'Kupoprodajni ugovor za motocikl', 'Купопродажен договор за мотоцикл', 'Contract de vânzare-cumpărare pentru motocicletă', 'Договір купівлі-продажу мотоцикла', 'Motorcycle sales contract'),
        desc: t('Isti kao za automobil, sa podacima o motociklu.', 'Isti kao za automobil, s podacima o motociklu.', 'Isti kao za automobil, s podacima o motociklu.', 'Ист како за автомобил, со податоци за мотоциклот.', 'La fel ca pentru autoturism, cu datele motocicletei.', 'Як для авто, але з даними мотоцикла.', "Same as for a car, with the motorcycle's details.") },
      build: (f, has) => saleBody(f, has, vehicleSubject(f, 'motocykl'), vehicleExtra) },
    { id: 'sale-used', group: 'sale', cz: 'Kupní smlouva na použitou věc', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'p2_name', 'p2_birth', 'p2_address', 'p2_doc', 'item_desc', 'price', 'payment_note', 'defects', 'handover_date', 'place', 'date'],
      text: { title: t('Kupoprodajni ugovor za polovnu stvar', 'Kupoprodajni ugovor za polovnu stvar', 'Kupoprodajni ugovor za rabljenu stvar', 'Купопродажен договор за користен предмет', 'Contract de vânzare-cumpărare pentru un bun folosit', 'Договір купівлі-продажу вживаної речі', 'Sales contract for a used item'),
        desc: t('Za polovan telefon, nameštaj, alat i slično; navode se stanje i nedostaci.', 'Za polovan mobitel, namještaj, alat i slično; navode se stanje i nedostaci.', 'Za rabljeni mobitel, namještaj, alat i slično; navode se stanje i nedostaci.', 'За користен телефон, мебел, алат и слично; се наведуваат состојбата и недостатоците.', 'Pentru telefon, mobilă, unelte folosite etc.; se menționează starea și defectele.', 'Для вживаного телефона, меблів, інструментів тощо; зазначають стан і недоліки.', 'For a used phone, furniture, tools and similar; states the condition and defects.') },
      build: (f, has) => saleBody(f, has, `použitou věc: ${f('item_desc')}`, [['h2', 'IV. Použitá věc'], ['p', 'Kupující bere na vědomí, že předmět koupě je použitý a vykazuje opotřebení odpovídající jeho stáří a dosavadnímu užívání. Za takové opotřebení prodávající neodpovídá.']]) },
    { id: 'poa-general', group: 'poa', cz: 'Plná moc (obecná)', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'p2_name', 'p2_birth', 'p2_address', 'p2_doc', 'matter', 'valid_until', 'place', 'date'],
      text: { title: t('Opšte punomoćje', 'Opća punomoć', 'Opća punomoć', 'Општо полномошно', 'Împuternicire generală', 'Загальна довіреність', 'General power of attorney'),
        desc: t('Ovlašćuješ drugo lice da te zastupa u poslovima koje sam navedeš.', 'Ovlaštavaš drugu osobu da te zastupa u poslovima koje sam navedeš.', 'Daješ ovlast drugoj osobi da te zastupa u poslovima koje sam navedeš.', 'Овластуваш друго лице да те застапува во работите што сам ќе ги наведеш.', 'Împuternicești o altă persoană să te reprezinte în chestiunile pe care le enumeri.', 'Уповноважуєш іншу особу представляти тебе у справах, які сам зазначиш.', 'You authorise another person to act for you in the matters you list.') },
      build: (f, has) => poaBody(f, has, `aby jej/ji zastupoval/a a jeho/jejím jménem činil/a právní jednání v tomto rozsahu: ${f('matter')}.`) },
    { id: 'poa-authority', group: 'poa', cz: 'Plná moc k zastupování před úřady', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'p2_name', 'p2_birth', 'p2_address', 'p2_doc', 'authority', 'matter', 'valid_until', 'place', 'date'],
      text: { title: t('Punomoćje za zastupanje pred institucijama', 'Punomoć za zastupanje pred institucijama', 'Punomoć za zastupanje pred institucijama', 'Полномошно за застапување пред институции', 'Împuternicire pentru reprezentare la autorități', 'Довіреність на представництво в установах', 'Power of attorney before authorities'),
        desc: t('Za zastupanje pred određenom kancelarijom u jednoj stvari, npr. na OAMP-u ili u poreskoj upravi.', 'Za zastupanje pred određenim uredom u jednoj stvari, npr. na OAMP-u ili u poreskoj upravi.', 'Za zastupanje pred određenim uredom u jednoj stvari, npr. na OAMP-u ili financijskom uredu.', 'За застапување пред одредена канцеларија во една работа, на пр. во OAMP или во даночната управа.', 'Pentru reprezentare la o anumită autoritate într-o chestiune, de ex. la OAMP sau la fisc.', 'Для представництва в конкретній установі в одній справі, напр. в OAMP чи податковій.', 'For representation at a specific office in one matter, e.g. OAMP or the tax office.') },
      build: (f, has) => poaBody(f, has, `aby jej/ji zastupoval/a před orgánem: ${f('authority')} ve věci: ${f('matter')}, zejména aby podával/a žádosti a návrhy, nahlížel/a do spisu, přebíral/a písemnosti a činil/a všechny další úkony v této věci.`) },
    { id: 'poa-vehicle', group: 'poa', cz: 'Plná moc k převodu vozidla', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'p2_name', 'p2_birth', 'p2_address', 'p2_doc', 'veh_make', 'veh_vin', 'veh_plate', 'place', 'date'],
      note: t('Za registar vozila potpis na punomoćju mora biti zvanično overen (npr. na Czech POINT-u ili kod notara).', 'Za registar vozila potpis na punomoći mora biti zvanično ovjeren (npr. na Czech POINT-u ili kod notara).', 'Za registar vozila potpis na punomoći mora biti službeno ovjeren (npr. na Czech POINT-u ili kod javnog bilježnika).', 'За регистарот на возила потписот на полномошното мора да биде официјално заверен (на пр. во Czech POINT или кај нотар).', 'Pentru registrul vehiculelor semnătura de pe împuternicire trebuie legalizată (de ex. la Czech POINT sau la notar).', 'Для реєстру транспортних засобів підпис на довіреності має бути офіційно засвідчений (напр. у Czech POINT або в нотаріуса).', 'For the vehicle register the signature on the power of attorney must be officially certified (e.g. at Czech POINT or a notary).'),
      text: { title: t('Punomoćje za prenos vlasništva vozila', 'Punomoć za prijenos vlasništva vozila', 'Punomoć za prijenos vlasništva vozila', 'Полномошно за пренос на сопственост на возило', 'Împuternicire pentru transferul vehiculului', 'Довіреність на переоформлення транспортного засобу', 'Power of attorney for a vehicle transfer'),
        desc: t('Punomoćnik u registru vozila prijavljuje promenu vlasnika umesto tebe.', 'Opunomoćenik u registru vozila prijavljuje promjenu vlasnika umjesto tebe.', 'Opunomoćenik u registru vozila prijavljuje promjenu vlasnika umjesto tebe.', 'Полномошникот ја пријавува промената на сопственикот во регистарот на возила наместо тебе.', 'Împuternicitul înregistrează schimbarea proprietarului în registrul vehiculelor în locul tău.', 'Представник замість тебе реєструє зміну власника в реєстрі транспортних засобів.', 'The agent registers the change of owner at the vehicle register on your behalf.') },
      build: (f, has) => poaBody(f, () => false, `aby jej/ji zastupoval/a před příslušným obecním úřadem obce s rozšířenou působností (registr silničních vozidel) ve věci zápisu změny vlastníka a provozovatele vozidla tovární značky a typu ${f('veh_make')}, VIN ${f('veh_vin')}, registrační značka ${f('veh_plate')}, a činil/a všechny úkony s tím spojené, včetně podpisu žádosti a převzetí dokladů.`, [['p', '<i>Podpis zmocnitele na této plné moci musí být úředně ověřen.</i>']]) },
    { id: 'poa-documents', group: 'poa', cz: 'Plná moc k převzetí dokumentů a zásilek', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'p2_name', 'p2_birth', 'p2_address', 'p2_doc', 'docs_what', 'valid_until', 'place', 'date'],
      text: { title: t('Punomoćje za preuzimanje dokumenata', 'Punomoć za preuzimanje dokumenata', 'Punomoć za preuzimanje dokumenata', 'Полномошно за подигање документи', 'Împuternicire pentru ridicarea documentelor', 'Довіреність на отримання документів', 'Power of attorney to collect documents'),
        desc: t('Drugo lice preuzima dokumente ili pošiljke umesto tebe.', 'Druga osoba preuzima dokumente ili pošiljke umjesto tebe.', 'Druga osoba preuzima dokumente ili pošiljke umjesto tebe.', 'Друго лице ги подига документите или пратките наместо тебе.', 'O altă persoană ridică documente sau colete în locul tău.', 'Інша особа отримує документи чи відправлення замість тебе.', 'Another person collects documents or parcels on your behalf.') },
      build: (f, has) => poaBody(f, has, `aby jeho/jejím jménem převzal/a tyto dokumenty nebo zásilky: ${f('docs_what')}, a potvrdil/a jejich převzetí.`) },
    { id: 'poa-single', group: 'poa', cz: 'Plná moc k jednomu úkonu', fields: ['p1_name', 'p1_birth', 'p1_address', 'p1_doc', 'p2_name', 'p2_birth', 'p2_address', 'p2_doc', 'authority', 'matter', 'place', 'date'],
      text: { title: t('Punomoćje za jednu radnju', 'Punomoć za jednu radnju', 'Punomoć za jednu radnju', 'Полномошно за едно дејство', 'Împuternicire pentru o singură acțiune', 'Довіреність на одну дію', 'Power of attorney for a single act'),
        desc: t('Za jednu konkretnu administrativnu radnju, npr. predaju zahteva.', 'Za jednu konkretnu administrativnu radnju, npr. predaju zahtjeva.', 'Za jednu konkretnu administrativnu radnju, npr. predaju zahtjeva.', 'За едно конкретно административно дејство, на пр. предавање барање.', 'Pentru o singură acțiune administrativă, de ex. depunerea unei cereri.', 'Для однієї конкретної адміністративної дії, напр. подання заяви.', 'For one specific administrative act, e.g. submitting an application.') },
      build: (f, has) => poaBody(f, () => false, `aby jeho/jejím jménem učinil/a tento jednotlivý úkon: ${f('matter')} u orgánu nebo osoby: ${f('authority')}. Zmocnění zaniká provedením tohoto úkonu.`) }
  ];

  // --- Vykreslení -------------------------------------------------------------
  const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const DOTS_SHORT = '<span class="dots">……………………………</span>';
  const DOTS_LONG = '<span class="dots">…………………………………………………………………………………………………………………</span>';

  function renderHtml(item, values = {}, blank = false) {
    const filled = key => !blank && String(values[key] || '').trim() !== '';
    const f = key => filled(key) ? escapeHtml(String(values[key]).trim()).replace(/\n/g, '<br>') : (fields[key]?.long ? DOTS_LONG : DOTS_SHORT);
    // has(): pro nepovinná pole vrací false jen u vyplněného dokumentu s prázdným polem (věta se vynechá)
    const has = key => blank ? true : filled(key);
    return item.build(f, has).map(([type, content]) => {
      if (type === 'h') return `<h1>${content}</h1>`;
      if (type === 'sub') return `<p class="sub">${content}</p>`;
      if (type === 'h2') return `<h2>${content}</h2>`;
      if (type === 'sig') return `<div class="sig">${content.map(label => `<div><span>${label}</span></div>`).join('')}</div>`;
      return `<p>${content}</p>`;
    }).join('\n');
  }

  const PRINT_CSS = `@page { size: A4; margin: 22mm 20mm 20mm; }
    * { box-sizing: border-box; }
    body { font-family: "Times New Roman", "Liberation Serif", Georgia, serif; font-size: 12pt; line-height: 1.55; color: #000; margin: 0; }
    h1 { text-align: center; font-size: 17pt; letter-spacing: .08em; margin: 0 0 3mm; }
    h2 { font-size: 12pt; text-align: center; margin: 6mm 0 2mm; }
    p { margin: 0 0 3.5mm; text-align: left; }
    p.sub { text-align: center; font-size: 10.5pt; margin-bottom: 8mm; }
    .dots { color: #444; word-break: break-all; }
    .sig { display: flex; gap: 18mm; margin: 16mm 0 8mm; page-break-inside: avoid; }
    .sig div { flex: 1; border-top: 1px solid #000; padding-top: 2mm; text-align: center; font-size: 10.5pt; }
    .foot { margin-top: 12mm; font-size: 8pt; color: #666; text-align: center; }`;

  function documentHtml(item, values, blank) {
    return `<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><title>${escapeHtml(item.cz)}</title><style>${PRINT_CSS}</style></head><body>${renderHtml(item, values, blank)}<p class="foot">Neoficiální vzor BalkanCZ. Před podpisem zkontrolujte, zda úřad nevyžaduje vlastní formulář nebo úředně ověřený podpis.</p></body></html>`;
  }

  // Tisk přes skrytý rámec: prohlížeč nabídne tiskárnu nebo „Uložit jako PDF“ (správná diakritika, nic se neodesílá).
  function print(item, values, blank) {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
    document.body.appendChild(frame);
    const doc = frame.contentWindow.document;
    doc.open(); doc.write(documentHtml(item, values, blank)); doc.close();
    const cleanup = () => { try { frame.remove(); } catch {} };
    frame.contentWindow.onafterprint = () => setTimeout(cleanup, 500);
    setTimeout(() => { try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch { cleanup(); } }, 300);
    setTimeout(cleanup, 120000);
  }

  const todayCz = () => { const d = new Date(); return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`; };

// BalkanCZ – české texty rozhraní šablon (dokument sám je vždy česky).
  const CS_TEXT = {
    'ui.title': 'Šablony k vytištění a vyplnění',
    'ui.intro': 'Neoficiální šablony v češtině: čestná prohlášení, kupní smlouvy a plné moci. Vytiskněte prázdný formulář, nebo jej vyplňte zde a uložte jako PDF. To, co napíšete, zůstává jen ve vašem prohlížeči a neukládáme to.',
    'ui.warning': 'Nejde o oficiální formuláře žádné instituce. Před podpisem si ověřte, zda úřad nevyžaduje vlastní formulář nebo úředně ověřený podpis.',
    'ui.badge': 'Neoficiální šablona',
    'ui.all': 'Vše',
    'ui.printBlank': 'Vytisknout prázdný',
    'ui.fill': 'Vyplnit',
    'ui.printFilled': 'Vytisknout nebo uložit jako PDF',
    'ui.pdfHint': 'V okně tisku zvolte „Uložit jako PDF“, pokud chcete soubor.',
    'ui.preview': 'Náhled dokumentu (česky)',
    'ui.close': 'Zavřít',
    'ui.clear': 'Vymazat zadané',
    'ui.inputHint': 'Údaje zadejte tak, jak jsou ve vašich dokladech. Dokument se vytvoří v češtině; prázdná pole zůstanou vytečkovaná pro ruční vyplnění.',
    'ui.officialTitle': 'Oficiální formuláře institucí',
    'ui.note': 'Poznámka',
    'groups.declaration': 'Čestná prohlášení',
    'groups.sale': 'Kupní smlouvy',
    'groups.poa': 'Plné moci',
    'roles.declarant': 'Prohlašující',
    'roles.seller': 'Prodávající',
    'roles.buyer': 'Kupující',
    'roles.principal': 'Zmocnitel (uděluje plnou moc)',
    'roles.agent': 'Zmocněnec (přijímá plnou moc)',
    'roles.details': 'Podrobnosti',
    'roles.vehicle': 'Vozidlo',
    'roles.signing': 'Podpis',
    'fields.p1_name.label': 'Jméno a příjmení',
    'fields.p1_birth.label': 'Datum narození',
    'fields.p1_address.label': 'Adresa bydliště',
    'fields.p1_doc.label': 'Číslo dokladu totožnosti (pas nebo pobytová karta)',
    'fields.statement.label': 'Text prohlášení (česky)',
    'fields.stay_address.label': 'Adresa, na které skutečně bydlíte',
    'fields.stay_since.label': 'Od kdy (datum)',
    'fields.household_address.label': 'Adresa společné domácnosti',
    'fields.household_members.label': 'Osoby v domácnosti (jméno, datum narození, vztah)',
    'fields.matter.label': 'Čeho se týká (žádost, řízení nebo úkon)',
    'fields.authority.label': 'Instituce nebo úřad',
    'fields.docs_what.label': 'Co zmocněnec přebírá (dokumenty, zásilky)',
    'fields.valid_until.label': 'Plná moc platí do (nepovinné)',
    'fields.item_desc.label': 'Předmět prodeje (popis, výrobní číslo)',
    'fields.price.label': 'Kupní cena (Kč)',
    'fields.payment_note.label': 'Způsob platby (např. v hotovosti při podpisu)',
    'fields.handover_date.label': 'Datum předání',
    'fields.defects.label': 'Známé vady (pokud žádné nejsou, nechte prázdné)',
    'fields.veh_make.label': 'Značka a model',
    'fields.veh_vin.label': 'VIN',
    'fields.veh_plate.label': 'Registrační značka',
    'fields.veh_year.label': 'Rok výroby',
    'fields.veh_km.label': 'Stav tachometru (km)',
    'fields.veh_tp.label': 'Číslo osvědčení o registraci (ORV) nebo technického průkazu',
    'fields.place.label': 'Místo podpisu',
    'fields.date.label': 'Datum podpisu',
    'items.0.text.title': 'Obecné čestné prohlášení',
    'items.0.text.desc': 'Pro prohlášení, které si sami formulujete, např. když úřad žádá „čestné prohlášení“.',
    'items.1.text.title': 'Čestné prohlášení o místě pobytu',
    'items.1.text.desc': 'Potvrzujete adresu, na které skutečně bydlíte, a od kdy.',
    'items.2.text.title': 'Čestné prohlášení o společné domácnosti',
    'items.2.text.desc': 'Uvádíte, s kým žijete ve společné domácnosti, např. kvůli dávkám nebo pobytu rodinného příslušníka.',
    'items.3.text.title': 'Čestné prohlášení o pravdivosti údajů',
    'items.3.text.desc': 'Potvrzujete, že údaje v žádosti nebo formuláři jsou pravdivé a úplné.',
    'items.4.text.title': 'Obecná kupní smlouva',
    'items.4.text.desc': 'Pro prodej věci mezi dvěma soukromými osobami.',
    'items.5.note': 'Změnu vlastníka je nutné nahlásit na registru vozidel (obecní úřad obce s rozšířenou působností) do 10 pracovních dnů.',
    'items.5.text.title': 'Kupní smlouva na automobil',
    'items.5.text.desc': 'S údaji o vozidle (VIN, registrační značka, stav tachometru).',
    'items.6.text.title': 'Kupní smlouva na motocykl',
    'items.6.text.desc': 'Stejně jako u automobilu, s údaji o motocyklu.',
    'items.7.text.title': 'Kupní smlouva na ojetou věc',
    'items.7.text.desc': 'Pro ojetý telefon, nábytek, nářadí apod.; uvádí stav a vady.',
    'items.8.text.title': 'Obecná plná moc',
    'items.8.text.desc': 'Zmocňujete jinou osobu, aby za vás jednala ve věcech, které uvedete.',
    'items.9.text.title': 'Plná moc pro jednání před úřady',
    'items.9.text.desc': 'Pro zastoupení u konkrétního úřadu v jedné věci, např. OAMP nebo finanční úřad.',
    'items.10.note': 'Pro registr vozidel musí být podpis na plné moci úředně ověřen (např. na Czech POINTu nebo u notáře).',
    'items.10.text.title': 'Plná moc k převodu vozidla',
    'items.10.text.desc': 'Zmocněnec za vás nahlásí změnu vlastníka na registru vozidel.',
    'items.11.text.title': 'Plná moc k převzetí dokumentů',
    'items.11.text.desc': 'Jiná osoba za vás převezme dokumenty nebo zásilky.',
    'items.12.text.title': 'Plná moc pro jeden úkon',
    'items.12.text.desc': 'Pro jeden konkrétní administrativní úkon, např. podání žádosti.'
  };
  (function applyCs() {
    const roots = { ui, groups, roles, fields, items };
    for (const [path, text] of Object.entries(CS_TEXT)) {
      const parts = path.split('.');
      let node = roots[parts[0]];
      for (const part of parts.slice(1)) node = node && node[part];
      if (node && typeof node === 'object') node.cs = text;
    }
  })();

  const api = { LANGS, ui, groups, roles, fields, items, renderHtml, documentHtml, print, todayCz, PRINT_CSS };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DOC_TEMPLATES = api;
})(typeof window !== 'undefined' ? window : globalThis);
