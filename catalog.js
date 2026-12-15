// Balkanis – katalog usluga „Vize i boravak” (samo podaci i pomoćne funkcije).
// Generirano iz cjenika vlasnika; struktura je pripremljena za kasnije povezivanje s CMS-om.
// Ne sadrži plaćanje: gumb „Prijava za uslugu” otvara postojeći obrazac za upite.
(function (root) {
  const catalog = {
    "version": 1,
    "currency": "CZK",
    "languages": [
      "hr",
      "sr",
      "bs",
      "mk",
      "ro",
      "uk",
      "cs",
      "en"
    ],
    "note": "Source: owner price list 2026-12-09. All paid prices are starting prices (\"from\"). A service listed in several categories is ONE record with several category ids. Data only: no payment, ready to be moved to a CMS later.",
    "categories": [
      {
        "id": "c1",
        "order": 1,
        "audience": "person",
        "title": {
          "hr": "Kratkoročne vize – Schengen",
          "sr": "Kratkoročne vize – Schengen",
          "bs": "Kratkoročne vize – Schengen",
          "mk": "Краткорочни визи – Шенген",
          "ro": "Vize pe termen scurt – Schengen",
          "uk": "Короткострокові візи – Шенген",
          "cs": "Krátkodobá víza – Schengen",
          "en": "Short-stay visas – Schengen"
        }
      },
      {
        "id": "c2",
        "order": 2,
        "audience": "person",
        "title": {
          "hr": "Dugoročne vize – Dlouhodobá víza",
          "sr": "Dugoročne vize – Dlouhodobá víza",
          "bs": "Dugoročne vize – Dlouhodobá víza",
          "mk": "Долгорочни визи – Dlouhodobá víza",
          "ro": "Vize de lungă ședere – Dlouhodobá víza",
          "uk": "Довгострокові візи – Dlouhodobá víza",
          "cs": "Dlouhodobá víza – Dlouhodobá víza",
          "en": "Long-stay visas – Dlouhodobá víza"
        }
      },
      {
        "id": "c3",
        "order": 3,
        "audience": "person",
        "title": {
          "hr": "Dugoročne boravišne dozvole",
          "sr": "Dugoročne boravišne dozvole",
          "bs": "Dugoročne boravišne dozvole",
          "mk": "Долгорочни боравишни дозволи",
          "ro": "Permise de ședere pe termen lung",
          "uk": "Довгострокові дозволи на проживання",
          "cs": "Dlouhodobé pobyty",
          "en": "Long-term residence permits"
        }
      },
      {
        "id": "c4",
        "order": 4,
        "audience": "person",
        "title": {
          "hr": "Boravak građana EU i članova njihovih obitelji",
          "sr": "Boravak građana EU i članova njihovih porodice",
          "bs": "Boravak građana EU i članova njihovih obitelji",
          "mk": "Престој на државјани на ЕУ и членови на нивните семејства",
          "ro": "Șederea cetățenilor UE și a membrilor familiilor lor",
          "uk": "Проживання громадян ЄС та членів їхніх сімей",
          "cs": "Pobyt občanů EU a jejich rodinných příslušníků",
          "en": "Residence of EU citizens and their family members"
        }
      },
      {
        "id": "c5",
        "order": 5,
        "audience": "person",
        "title": {
          "hr": "Trajni boravak – Trvalý pobyt",
          "sr": "Trajni boravak – Trvalý pobyt",
          "bs": "Trajni boravak – Trvalý pobyt",
          "mk": "Траен престој – Trvalý pobyt",
          "ro": "Ședere permanentă – Trvalý pobyt",
          "uk": "Постійне проживання – Trvalý pobyt",
          "cs": "Trvalý pobyt – Trvalý pobyt",
          "en": "Permanent residence – Trvalý pobyt"
        }
      },
      {
        "id": "c6",
        "order": 6,
        "audience": "person",
        "title": {
          "hr": "Promjene i prijave u OAMP-u",
          "sr": "Promene i prijave u OAMP-u",
          "bs": "Promjene i prijave u OAMP-u",
          "mk": "Промени и пријави во OAMP",
          "ro": "Modificări și notificări la OAMP",
          "uk": "Зміни та повідомлення в OAMP",
          "cs": "Změny a oznámení na OAMP",
          "en": "Changes and notifications at OAMP"
        }
      },
      {
        "id": "c7",
        "order": 7,
        "audience": "person",
        "title": {
          "hr": "Potvrde, dokumenti i komunikacija s OAMP-om",
          "sr": "Potvrde, dokumenti i komunikacija s OAMP-om",
          "bs": "Potvrde, dokumenti i komunikacija s OAMP-om",
          "mk": "Потврди, документи и комуникација со OAMP",
          "ro": "Adeverințe, documente și comunicarea cu OAMP",
          "uk": "Довідки, документи та комунікація з OAMP",
          "cs": "Potvrzení, dokumenty a komunikace s OAMP",
          "en": "Certificates, documents and communication with OAMP"
        }
      },
      {
        "id": "c8",
        "order": 8,
        "audience": "person",
        "title": {
          "hr": "Informativne i administrativne konzultacije",
          "sr": "Informativne i administrativne konzultacije",
          "bs": "Informativne i administrativne konzultacije",
          "mk": "Информативни и административни консултации",
          "ro": "Consultații informative și administrative",
          "uk": "Інформаційні та адміністративні консультації",
          "cs": "Informační a administrativní konzultace",
          "en": "Informational and administrative consultations"
        }
      },
      {
        "id": "c9",
        "order": 9,
        "audience": "person",
        "title": {
          "hr": "Ostala dodatna pomoć",
          "sr": "Ostala dodatna pomoć",
          "bs": "Ostala dodatna pomoć",
          "mk": "Друга дополнителна помош",
          "ro": "Alt ajutor suplimentar",
          "uk": "Інша додаткова допомога",
          "cs": "Další pomoc",
          "en": "Other additional help"
        }
      },
      {
        "id": "c10",
        "order": 10,
        "audience": "business",
        "title": {
          "hr": "Usluge za firme, poslodavce i agencije (B2B)",
          "sr": "Usluge za firme, poslodavce i agencije (B2B)",
          "bs": "Usluge za firme, poslodavce i agencije (B2B)",
          "mk": "Услуги за фирми, работодавачи и агенции (B2B)",
          "ro": "Servicii pentru firme, angajatori și agenții (B2B)",
          "uk": "Послуги для компаній, роботодавців та агенцій (B2B)",
          "cs": "Služby pro firmy, zaměstnavatele a agentury (B2B)",
          "en": "Services for companies, employers and agencies (B2B)"
        }
      }
    ],
    "services": [
      {
        "id": "s-tourist",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Turistička viza",
          "sr": "Turistička viza",
          "bs": "Turistička viza",
          "mk": "Туристичка виза",
          "ro": "Viză turistică",
          "uk": "Туристична віза",
          "cs": "Turistické vízum",
          "en": "Tourist visa"
        }
      },
      {
        "id": "s-family-visit",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Viza za posjet obitelji",
          "sr": "Viza za posjet porodice",
          "bs": "Viza za posjet obitelji",
          "mk": "Виза за посета на семејство",
          "ro": "Viză pentru vizită la familie",
          "uk": "Віза для відвідування родини",
          "cs": "Vízum za účelem návštěvy rodiny",
          "en": "Visa for visiting family"
        }
      },
      {
        "id": "s-friends-visit",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Viza za posjet prijateljima",
          "sr": "Viza za posjet prijateljima",
          "bs": "Viza za posjet prijateljima",
          "mk": "Виза за посета на пријатели",
          "ro": "Viză pentru vizită la prieteni",
          "uk": "Віза для відвідування друзів",
          "cs": "Vízum za účelem návštěvy přátel",
          "en": "Visa for visiting friends"
        }
      },
      {
        "id": "s-business",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Poslovna viza",
          "sr": "Poslovna viza",
          "bs": "Poslovna viza",
          "mk": "Деловна виза",
          "ro": "Viză de afaceri",
          "uk": "Бізнес-віза",
          "cs": "Obchodní vízum",
          "en": "Business visa"
        }
      },
      {
        "id": "s-short-work",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Viza za kratkotrajno zaposlenje",
          "sr": "Viza za kratkotrajno zaposlenje",
          "bs": "Viza za kratkotrajno zaposlenje",
          "mk": "Виза за краткорочно вработување",
          "ro": "Viză pentru angajare pe termen scurt",
          "uk": "Віза для короткострокової роботи",
          "cs": "Vízum pro krátkodobé zaměstnání",
          "en": "Short-term employment visa"
        }
      },
      {
        "id": "s-medical",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Viza za liječenje",
          "sr": "Viza za lečenje",
          "bs": "Viza za liječenje",
          "mk": "Виза за лекување",
          "ro": "Viză pentru tratament medical",
          "uk": "Віза для лікування",
          "cs": "Vízum za účelem léčby",
          "en": "Visa for medical treatment"
        }
      },
      {
        "id": "s-sport-events",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Viza za sportska događanja",
          "sr": "Viza za sportska događaja",
          "bs": "Viza za sportska događanja",
          "mk": "Виза за спортски настани",
          "ro": "Viză pentru evenimente sportive",
          "uk": "Віза для спортивних заходів",
          "cs": "Vízum pro sportovní akce",
          "en": "Visa for sporting events"
        }
      },
      {
        "id": "s-culture-events",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Viza za kulturna događanja",
          "sr": "Viza za kulturna događaja",
          "bs": "Viza za kulturna događanja",
          "mk": "Виза за културни настани",
          "ro": "Viză pentru evenimente culturale",
          "uk": "Віза для культурних заходів",
          "cs": "Vízum pro kulturní akce",
          "en": "Visa for cultural events"
        }
      },
      {
        "id": "s-short-study",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Viza za kratkotrajno obrazovanje",
          "sr": "Viza za kratkotrajno obrazovanje",
          "bs": "Viza za kratkotrajno obrazovanje",
          "mk": "Виза за краткорочно образование",
          "ro": "Viză pentru studii pe termen scurt",
          "uk": "Віза для короткострокового навчання",
          "cs": "Vízum pro krátkodobé studium",
          "en": "Short-term study visa"
        }
      },
      {
        "id": "s-transit",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 990
        },
        "name": {
          "hr": "Aerodromska tranzitna viza",
          "sr": "Aerodromska tranzitna viza",
          "bs": "Aerodromska tranzitna viza",
          "mk": "Аеродромска транзитна виза",
          "ro": "Viză de tranzit aeroportuar",
          "uk": "Аеропортна транзитна віза",
          "cs": "Letištní tranzitní vízum",
          "en": "Airport transit visa"
        }
      },
      {
        "id": "s-multi-entry",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Administrativna pomoć za višekratnu vizu",
          "sr": "Administrativna pomoć za višekratnu vizu",
          "bs": "Administrativna pomoć za višekratnu vizu",
          "mk": "Административна помош за виза за повеќекратно влегување",
          "ro": "Ajutor administrativ pentru viză cu intrări multiple",
          "uk": "Адміністративна допомога щодо візи для багаторазового в'їзду",
          "cs": "Administrativní pomoc s vízem pro více vstupů",
          "en": "Administrative help for a multiple-entry visa"
        }
      },
      {
        "id": "s-invitation",
        "categories": [
          "c1"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 790
        },
        "name": {
          "hr": "Priprema dokumentacije za poziv stranca",
          "sr": "Priprema dokumentacije za poziv stranca",
          "bs": "Priprema dokumentacije za poziv stranca",
          "mk": "Подготовка на документација за покана на странец",
          "ro": "Pregătirea documentelor pentru invitarea unui străin",
          "uk": "Підготовка документів для запрошення іноземця",
          "cs": "Příprava dokumentů k pozvání cizince",
          "en": "Preparing documents to invite a foreigner"
        }
      },
      {
        "id": "l-family",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Obiteljska viza",
          "sr": "Porodična viza",
          "bs": "Obiteljska viza",
          "mk": "Семејна виза",
          "ro": "Viză de familie",
          "uk": "Сімейна віза",
          "cs": "Rodinné vízum",
          "en": "Family visa"
        }
      },
      {
        "id": "l-entrepreneur",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 3490
        },
        "name": {
          "hr": "Poslovna viza za poduzetnike",
          "sr": "Poslovna viza za preduzetnike",
          "bs": "Poslovna viza za poduzetnike",
          "mk": "Деловна виза за претприемачи",
          "ro": "Viză de afaceri pentru antreprenori",
          "uk": "Бізнес-віза для підприємців",
          "cs": "Vízum pro podnikatele",
          "en": "Business visa for entrepreneurs"
        }
      },
      {
        "id": "l-student",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Studentska viza",
          "sr": "Studentska viza",
          "bs": "Studentska viza",
          "mk": "Студентска виза",
          "ro": "Viză de student",
          "uk": "Студентська віза",
          "cs": "Studentské vízum",
          "en": "Student visa"
        }
      },
      {
        "id": "l-seasonal",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Viza za sezonski rad",
          "sr": "Viza za sezonski rad",
          "bs": "Viza za sezonski rad",
          "mk": "Виза за сезонска работа",
          "ro": "Viză pentru muncă sezonieră",
          "uk": "Віза для сезонної роботи",
          "cs": "Vízum pro sezónní práci",
          "en": "Seasonal work visa"
        }
      },
      {
        "id": "l-training",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Viza za stručnu obuku",
          "sr": "Viza za stručnu obuku",
          "bs": "Viza za stručnu obuku",
          "mk": "Виза за стручна обука",
          "ro": "Viză pentru formare profesională",
          "uk": "Віза для професійного навчання",
          "cs": "Vízum pro odbornou přípravu",
          "en": "Visa for professional training"
        }
      },
      {
        "id": "l-culture",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Viza za kulturne aktivnosti",
          "sr": "Viza za kulturne aktivnosti",
          "bs": "Viza za kulturne aktivnosti",
          "mk": "Виза за културни активности",
          "ro": "Viză pentru activități culturale",
          "uk": "Віза для культурної діяльності",
          "cs": "Vízum pro kulturní aktivity",
          "en": "Visa for cultural activities"
        }
      },
      {
        "id": "l-sport",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Viza za sportske aktivnosti",
          "sr": "Viza za sportske aktivnosti",
          "bs": "Viza za sportske aktivnosti",
          "mk": "Виза за спортски активности",
          "ro": "Viză pentru activități sportive",
          "uk": "Віза для спортивної діяльності",
          "cs": "Vízum pro sportovní aktivity",
          "en": "Visa for sports activities"
        }
      },
      {
        "id": "l-medical",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Viza za liječenje",
          "sr": "Viza za lečenje",
          "bs": "Viza za liječenje",
          "mk": "Виза за лекување",
          "ro": "Viză pentru tratament medical",
          "uk": "Віза для лікування",
          "cs": "Vízum za účelem léčby",
          "en": "Visa for medical treatment"
        }
      },
      {
        "id": "l-working-holiday",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Working Holiday viza",
          "sr": "Working Holiday viza",
          "bs": "Working Holiday viza",
          "mk": "Working Holiday виза",
          "ro": "Viză Working Holiday",
          "uk": "Віза Working Holiday",
          "cs": "Vízum Working Holiday",
          "en": "Working Holiday visa"
        }
      },
      {
        "id": "l-further-education",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Viza za dodatno obrazovanje",
          "sr": "Viza za dodatno obrazovanje",
          "bs": "Viza za dodatno obrazovanje",
          "mk": "Виза за дополнително образование",
          "ro": "Viză pentru educație suplimentară",
          "uk": "Віза для додаткової освіти",
          "cs": "Vízum pro doplňkové vzdělávání",
          "en": "Visa for additional education"
        }
      },
      {
        "id": "l-exceptional-work",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2990
        },
        "name": {
          "hr": "Izvanredna radna viza",
          "sr": "Izvanredna radna viza",
          "bs": "Izvanredna radna viza",
          "mk": "Вонредна работна виза",
          "ro": "Viză de muncă extraordinară",
          "uk": "Надзвичайна робоча віза",
          "cs": "Vízum pro mimořádnou práci",
          "en": "Extraordinary work visa"
        }
      },
      {
        "id": "l-extension",
        "categories": [
          "c2"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Produženje dugoročne vize",
          "sr": "Produženje dugoročne vize",
          "bs": "Produženje dugoročne vize",
          "mk": "Продолжување на долгорочна виза",
          "ro": "Prelungirea vizei de lungă ședere",
          "uk": "Продовження довгострокової візи",
          "cs": "Prodloužení dlouhodobého víza",
          "en": "Extension of a long-term visa"
        }
      },
      {
        "id": "p-employee-card",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2990
        },
        "name": {
          "hr": "Zaměstnanecká karta – zaposlenička kartica",
          "sr": "Zaměstnanecká karta – zaposlenička kartica",
          "bs": "Zaměstnanecká karta – zaposlenička kartica",
          "mk": "Картичка за вработен (Zaměstnanecká karta)",
          "ro": "Card de angajat (Zaměstnanecká karta)",
          "uk": "Картка працівника (Zaměstnanecká karta)",
          "cs": "Zaměstnanecká karta",
          "en": "Employee card (Zaměstnanecká karta)"
        }
      },
      {
        "id": "p-blue-card",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 3490
        },
        "name": {
          "hr": "Modrá karta – plava karta",
          "sr": "Modrá karta – plava karta",
          "bs": "Modrá karta – plava karta",
          "mk": "Сина карта (Modrá karta)",
          "ro": "Cartea albastră (Modrá karta)",
          "uk": "Блакитна карта (Modrá karta)",
          "cs": "Modrá karta",
          "en": "Blue Card (Modrá karta)"
        }
      },
      {
        "id": "p-family-reunion",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 3490
        },
        "name": {
          "hr": "Spajanje obitelji – sloučení rodiny",
          "sr": "Spajanje porodice – sloučení rodiny",
          "bs": "Spajanje obitelji – sloučení rodiny",
          "mk": "Спојување на семејство (sloučení rodiny)",
          "ro": "Reîntregirea familiei (sloučení rodiny)",
          "uk": "Возз'єднання сім'ї (sloučení rodiny)",
          "cs": "Sloučení rodiny",
          "en": "Family reunification (sloučení rodiny)"
        }
      },
      {
        "id": "p-family-stay",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2990
        },
        "name": {
          "hr": "Boravak u obiteljske svrhe",
          "sr": "Boravak u porodične svrhe",
          "bs": "Boravak u obiteljske svrhe",
          "mk": "Престој од семејни причини",
          "ro": "Ședere în scop familial",
          "uk": "Проживання з сімейною метою",
          "cs": "Pobyt za účelem rodinným",
          "en": "Residence for family purposes"
        }
      },
      {
        "id": "p-study",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Boravak radi studiranja",
          "sr": "Boravak radi studiranja",
          "bs": "Boravak radi studiranja",
          "mk": "Престој заради студирање",
          "ro": "Ședere în scop de studii",
          "uk": "Проживання з метою навчання",
          "cs": "Pobyt za účelem studia",
          "en": "Residence for study"
        }
      },
      {
        "id": "p-business",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 3490
        },
        "name": {
          "hr": "Boravak radi poduzetništva",
          "sr": "Boravak radi preduzetništva",
          "bs": "Boravak radi poduzetništva",
          "mk": "Престој заради претприемништво",
          "ro": "Ședere în scop antreprenorial",
          "uk": "Проживання з метою підприємництва",
          "cs": "Pobyt za účelem podnikání",
          "en": "Residence for business activity"
        }
      },
      {
        "id": "p-job-search",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Boravak radi traženja zaposlenja nakon studija",
          "sr": "Boravak radi traženja zaposlenja nakon studija",
          "bs": "Boravak radi traženja zaposlenja nakon studija",
          "mk": "Престој заради барање работа по студиите",
          "ro": "Ședere pentru căutarea unui loc de muncă după studii",
          "uk": "Проживання для пошуку роботи після навчання",
          "cs": "Pobyt za účelem hledání zaměstnání po studiu",
          "en": "Residence to look for a job after studies"
        }
      },
      {
        "id": "p-start-business",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Boravak radi pokretanja poslovne djelatnosti nakon studija ili istraživanja",
          "sr": "Boravak radi pokretanja poslovne delatnosti nakon studija ili istraživanja",
          "bs": "Boravak radi pokretanja poslovne djelatnosti nakon studija ili istraživanja",
          "mk": "Престој заради започнување бизнис по студии или истражување",
          "ro": "Ședere pentru începerea unei activități după studii sau cercetare",
          "uk": "Проживання для започаткування бізнесу після навчання чи досліджень",
          "cs": "Pobyt za účelem zahájení podnikání po studiu nebo výzkumu",
          "en": "Residence to start a business after studies or research"
        }
      },
      {
        "id": "p-eu-resident",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 3490
        },
        "name": {
          "hr": "Boravak rezidenta druge članice EU",
          "sr": "Boravak rezidenta druge članice EU",
          "bs": "Boravak rezidenta druge članice EU",
          "mk": "Престој на резидент од друга земја членка на ЕУ",
          "ro": "Ședere pentru rezidenți ai altui stat membru UE",
          "uk": "Проживання резидента іншої держави ЄС",
          "cs": "Pobyt dlouhodobě pobývajícího rezidenta jiného státu EU",
          "en": "Residence of a long-term resident of another EU state"
        }
      },
      {
        "id": "p-research",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 3490
        },
        "name": {
          "hr": "Boravak radi znanstvenog istraživanja",
          "sr": "Boravak radi naučnog istraživanja",
          "bs": "Boravak radi znanstvenog istraživanja",
          "mk": "Престој заради научно истражување",
          "ro": "Ședere pentru cercetare științifică",
          "uk": "Проживання з метою наукових досліджень",
          "cs": "Pobyt za účelem vědeckého výzkumu",
          "en": "Residence for scientific research"
        }
      },
      {
        "id": "p-investment",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 4990
        },
        "name": {
          "hr": "Boravak radi investiranja",
          "sr": "Boravak radi investiranja",
          "bs": "Boravak radi investiranja",
          "mk": "Престој заради инвестирање",
          "ro": "Ședere în scop de investiții",
          "uk": "Проживання з метою інвестування",
          "cs": "Pobyt za účelem investování",
          "en": "Residence for investment"
        }
      },
      {
        "id": "p-sport",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Boravak radi sporta",
          "sr": "Boravak radi sporta",
          "bs": "Boravak radi sporta",
          "mk": "Престој заради спорт",
          "ro": "Ședere în scop sportiv",
          "uk": "Проживання з метою заняття спортом",
          "cs": "Pobyt za účelem sportu",
          "en": "Residence for sport"
        }
      },
      {
        "id": "p-culture",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Boravak radi kulture",
          "sr": "Boravak radi kulture",
          "bs": "Boravak radi kulture",
          "mk": "Престој заради култура",
          "ro": "Ședere în scop cultural",
          "uk": "Проживання з культурною метою",
          "cs": "Pobyt za účelem kultury",
          "en": "Residence for culture"
        }
      },
      {
        "id": "p-medical",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Boravak radi liječenja",
          "sr": "Boravak radi lečenja",
          "bs": "Boravak radi liječenja",
          "mk": "Престој заради лекување",
          "ro": "Ședere pentru tratament medical",
          "uk": "Проживання з метою лікування",
          "cs": "Pobyt za účelem léčby",
          "en": "Residence for medical treatment"
        }
      },
      {
        "id": "p-ict",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 4490
        },
        "name": {
          "hr": "ICT kartica – premještaj zaposlenika unutar kompanije",
          "sr": "ICT kartica – premeštaj zaposlenih unutar kompanije",
          "bs": "ICT kartica – premještaj zaposlenika unutar kompanije",
          "mk": "ICT картичка – префрлање на вработен во рамки на компанија",
          "ro": "Card ICT – transfer intra-corporativ",
          "uk": "Картка ICT – переведення працівника всередині компанії",
          "cs": "Karta ICT – převedení zaměstnance v rámci společnosti",
          "en": "ICT card – intra-company transfer"
        }
      },
      {
        "id": "p-ict-eu",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 4490
        },
        "name": {
          "hr": "ICT kartica za nositelja iz druge države EU",
          "sr": "ICT kartica za nositelja iz druge države EU",
          "bs": "ICT kartica za nositelja iz druge države EU",
          "mk": "ICT картичка за носител од друга земја на ЕУ",
          "ro": "Card ICT pentru titular dintr-un alt stat UE",
          "uk": "Картка ICT для власника з іншої країни ЄС",
          "cs": "Karta ICT pro držitele z jiného státu EU",
          "en": "ICT card for a holder from another EU state"
        }
      },
      {
        "id": "p-further-education",
        "categories": [
          "c3"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Boravak radi dodatnog obrazovanja",
          "sr": "Boravak radi dodatnog obrazovanja",
          "bs": "Boravak radi dodatnog obrazovanja",
          "mk": "Престој заради дополнително образование",
          "ro": "Ședere pentru educație suplimentară",
          "uk": "Проживання для додаткової освіти",
          "cs": "Pobyt za účelem doplňkového vzdělávání",
          "en": "Residence for additional education"
        }
      },
      {
        "id": "e-registration",
        "categories": [
          "c4"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 990
        },
        "name": {
          "hr": "Registracija građanina EU – Osvědčení o registraci",
          "sr": "Registracija građanina EU – Osvědčení o registraci",
          "bs": "Registracija građanina EU – Osvědčení o registraci",
          "mk": "Регистрација на државјанин на ЕУ (Osvědčení o registraci)",
          "ro": "Înregistrarea cetățeanului UE (Osvědčení o registraci)",
          "uk": "Реєстрація громадянина ЄС (Osvědčení o registraci)",
          "cs": "Registrace občana EU (Osvědčení o registraci)",
          "en": "EU citizen registration (Osvědčení o registraci)"
        }
      },
      {
        "id": "e-family-temp",
        "categories": [
          "c4"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Privremeni boravak člana obitelji građanina EU",
          "sr": "Privremeni boravak člana porodice građanina EU",
          "bs": "Privremeni boravak člana obitelji građanina EU",
          "mk": "Привремен престој на член на семејство на државјанин на ЕУ",
          "ro": "Ședere temporară a unui membru de familie al cetățeanului UE",
          "uk": "Тимчасове проживання члена сім'ї громадянина ЄС",
          "cs": "Přechodný pobyt rodinného příslušníka občana EU",
          "en": "Temporary residence of an EU citizen's family member"
        }
      },
      {
        "id": "e-permanent",
        "categories": [
          "c4"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Trajni boravak građanina EU",
          "sr": "Trajni boravak građanina EU",
          "bs": "Trajni boravak građanina EU",
          "mk": "Траен престој на државјанин на ЕУ",
          "ro": "Ședere permanentă pentru cetățeanul UE",
          "uk": "Постійне проживання громадянина ЄС",
          "cs": "Trvalý pobyt občana EU",
          "en": "Permanent residence for an EU citizen"
        }
      },
      {
        "id": "e-family-permanent",
        "categories": [
          "c4"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2990
        },
        "name": {
          "hr": "Trajni boravak člana obitelji građanina EU",
          "sr": "Trajni boravak člana porodice građanina EU",
          "bs": "Trajni boravak člana obitelji građanina EU",
          "mk": "Траен престој на член на семејство на државјанин на ЕУ",
          "ro": "Ședere permanentă a unui membru de familie al cetățeanului UE",
          "uk": "Постійне проживання члена сім'ї громадянина ЄС",
          "cs": "Trvalý pobyt rodinného příslušníka občana EU",
          "en": "Permanent residence of an EU citizen's family member"
        }
      },
      {
        "id": "e-card-extension",
        "categories": [
          "c4"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Produženje boravišne kartice",
          "sr": "Produženje boravišne kartice",
          "bs": "Produženje boravišne kartice",
          "mk": "Продолжување на боравишна картичка",
          "ro": "Prelungirea cardului de ședere",
          "uk": "Продовження посвідки на проживання",
          "cs": "Prodloužení pobytové karty",
          "en": "Extension of a residence card"
        }
      },
      {
        "id": "e-card-replace",
        "categories": [
          "c4"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 690
        },
        "name": {
          "hr": "Zamjena stare boravišne kartice",
          "sr": "Zamena stare boravišne kartice",
          "bs": "Zamjena stare boravišne kartice",
          "mk": "Замена на стара боравишна картичка",
          "ro": "Înlocuirea unui card de ședere vechi",
          "uk": "Заміна старої посвідки на проживання",
          "cs": "Výměna staré pobytové karty",
          "en": "Replacing an old residence card"
        }
      },
      {
        "id": "e-newborn",
        "categories": [
          "c4"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 990
        },
        "name": {
          "hr": "Registracija boravka novorođenog djeteta",
          "sr": "Registracija boravka novorođenog deteta",
          "bs": "Registracija boravka novorođenog djeteta",
          "mk": "Регистрација на престој на новороденче",
          "ro": "Înregistrarea șederii unui copil nou-născut",
          "uk": "Реєстрація проживання новонародженої дитини",
          "cs": "Registrace pobytu novorozeného dítěte",
          "en": "Registering the residence of a newborn child"
        }
      },
      {
        "id": "e-arrival",
        "categories": [
          "c4"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Prijava boravka nakon dolaska u Češku",
          "sr": "Prijava boravka nakon dolaska u Češku",
          "bs": "Prijava boravka nakon dolaska u Češku",
          "mk": "Пријава на престој по доаѓање во Чешка",
          "ro": "Declararea șederii după sosirea în Cehia",
          "uk": "Повідомлення про проживання після прибуття до Чехії",
          "cs": "Registrace pobytu po příjezdu do Česka",
          "en": "Registering residence after arrival in Czechia"
        }
      },
      {
        "id": "t-five-years",
        "categories": [
          "c5"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 3490
        },
        "name": {
          "hr": "Trajni boravak nakon pet godina",
          "sr": "Trajni boravak nakon pet godina",
          "bs": "Trajni boravak nakon pet godina",
          "mk": "Траен престој по пет години",
          "ro": "Ședere permanentă după cinci ani",
          "uk": "Постійне проживання після п'яти років",
          "cs": "Trvalý pobyt po pěti letech",
          "en": "Permanent residence after five years"
        }
      },
      {
        "id": "t-eu-family-2y",
        "categories": [
          "c5"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 2990
        },
        "name": {
          "hr": "Trajni boravak bliskog člana obitelji građanina EU nakon dvije godine",
          "sr": "Trajni boravak bliskog člana porodice građanina EU nakon dvije godine",
          "bs": "Trajni boravak bliskog člana obitelji građanina EU nakon dvije godine",
          "mk": "Траен престој на близок член на семејство на државјанин на ЕУ по две години",
          "ro": "Ședere permanentă a unui membru apropiat al familiei cetățeanului UE după doi ani",
          "uk": "Постійне проживання близького члена сім'ї громадянина ЄС через два роки",
          "cs": "Trvalý pobyt blízkého rodinného příslušníka občana EU po dvou letech",
          "en": "Permanent residence of a close EU citizen's family member after two years"
        }
      },
      {
        "id": "t-minor",
        "categories": [
          "c5"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Trajni boravak maloljetnog djeteta",
          "sr": "Trajni boravak maloljetnog deteta",
          "bs": "Trajni boravak maloljetnog djeteta",
          "mk": "Траен престој на малолетно дете",
          "ro": "Ședere permanentă pentru copil minor",
          "uk": "Постійне проживання неповнолітньої дитини",
          "cs": "Trvalý pobyt nezletilého dítěte",
          "en": "Permanent residence for a minor child"
        }
      },
      {
        "id": "t-newborn",
        "categories": [
          "c5"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Trajni boravak novorođenog djeteta",
          "sr": "Trajni boravak novorođenog deteta",
          "bs": "Trajni boravak novorođenog djeteta",
          "mk": "Траен престој на новороденче",
          "ro": "Ședere permanentă pentru copil nou-născut",
          "uk": "Постійне проживання новонародженої дитини",
          "cs": "Trvalý pobyt novorozeného dítěte",
          "en": "Permanent residence for a newborn child"
        }
      },
      {
        "id": "t-eu-long-term",
        "categories": [
          "c5"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Dokumentacija za status dugoročnog rezidenta EU",
          "sr": "Dokumentacija za status dugoročnog rezidenta EU",
          "bs": "Dokumentacija za status dugoročnog rezidenta EU",
          "mk": "Документација за статус на долгорочен резидент на ЕУ",
          "ro": "Documente pentru statutul de rezident pe termen lung UE",
          "uk": "Документи для статусу довгострокового резидента ЄС",
          "cs": "Dokumenty pro status dlouhodobě pobývajícího rezidenta EU",
          "en": "Documents for EU long-term resident status"
        }
      },
      {
        "id": "t-proof-stay",
        "categories": [
          "c5"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 790
        },
        "name": {
          "hr": "Organizacija dokaza o prethodnom boravku",
          "sr": "Organizacija dokaza o prethodnom boravku",
          "bs": "Organizacija dokaza o prethodnom boravku",
          "mk": "Организација на докази за претходен престој",
          "ro": "Organizarea dovezilor privind șederea anterioară",
          "uk": "Організація підтверджень попереднього проживання",
          "cs": "Příprava dokladů o předchozím pobytu",
          "en": "Organising proof of previous residence"
        }
      },
      {
        "id": "t-language-exam",
        "categories": [
          "c5"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Pomoć pri prijavi za ispit češkog jezika",
          "sr": "Pomoć pri prijavi za ispit češkog jezika",
          "bs": "Pomoć pri prijavi za ispit češkog jezika",
          "mk": "Помош при пријавување за испит по чешки јазик",
          "ro": "Ajutor la înscrierea la examenul de limba cehă",
          "uk": "Допомога з реєстрацією на іспит з чеської мови",
          "cs": "Pomoc s přihlášením ke zkoušce z českého jazyka",
          "en": "Help registering for the Czech language exam"
        }
      },
      {
        "id": "t-card-validity",
        "categories": [
          "c5"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 990
        },
        "name": {
          "hr": "Produženje valjanosti boravišne kartice",
          "sr": "Produženje valjanosti boravišne kartice",
          "bs": "Produženje valjanosti boravišne kartice",
          "mk": "Продолжување на важноста на боравишна картичка",
          "ro": "Prelungirea valabilității cardului de ședere",
          "uk": "Продовження терміну дії посвідки на проживання",
          "cs": "Prodloužení platnosti pobytové karty",
          "en": "Extending the validity of a residence card"
        }
      },
      {
        "id": "c-address",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 390
        },
        "name": {
          "hr": "Promjena adrese boravka",
          "sr": "Promena adrese boravka",
          "bs": "Promjena adrese boravka",
          "mk": "Промена на адреса на престој",
          "ro": "Schimbarea adresei de ședere",
          "uk": "Зміна адреси проживання",
          "cs": "Změna adresy pobytu",
          "en": "Change of residence address"
        }
      },
      {
        "id": "c-marriage",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Prijava sklapanja braka OAMP-u",
          "sr": "Prijava sklapanja braka OAMP-u",
          "bs": "Prijava sklapanja braka OAMP-u",
          "mk": "Пријава на склучување брак до OAMP",
          "ro": "Notificarea căsătoriei către OAMP",
          "uk": "Повідомлення OAMP про одруження",
          "cs": "Oznámení uzavření manželství na OAMP",
          "en": "Reporting a marriage to OAMP"
        }
      },
      {
        "id": "c-divorce",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Prijava razvoda OAMP-u",
          "sr": "Prijava razvoda OAMP-u",
          "bs": "Prijava razvoda OAMP-u",
          "mk": "Пријава на развод до OAMP",
          "ro": "Notificarea divorțului către OAMP",
          "uk": "Повідомлення OAMP про розлучення",
          "cs": "Oznámení rozvodu na OAMP",
          "en": "Reporting a divorce to OAMP"
        }
      },
      {
        "id": "c-card-lost",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Prijava gubitka boravišne kartice",
          "sr": "Prijava gubitka boravišne kartice",
          "bs": "Prijava gubitka boravišne kartice",
          "mk": "Пријава на загубена боравишна картичка",
          "ro": "Raportarea pierderii cardului de ședere",
          "uk": "Повідомлення про втрату посвідки на проживання",
          "cs": "Oznámení ztráty pobytové karty",
          "en": "Reporting a lost residence card"
        }
      },
      {
        "id": "c-card-stolen",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Prijava krađe boravišne kartice",
          "sr": "Prijava krađe boravišne kartice",
          "bs": "Prijava krađe boravišne kartice",
          "mk": "Пријава на кражба на боравишна картичка",
          "ro": "Raportarea furtului cardului de ședere",
          "uk": "Повідомлення про крадіжку посвідки на проживання",
          "cs": "Oznámení krádeže pobytové karty",
          "en": "Reporting a stolen residence card"
        }
      },
      {
        "id": "c-card-damaged",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Zamjena oštećene boravišne kartice",
          "sr": "Zamena oštećene boravišne kartice",
          "bs": "Zamjena oštećene boravišne kartice",
          "mk": "Замена на оштетена боравишна картичка",
          "ro": "Înlocuirea unui card de ședere deteriorat",
          "uk": "Заміна пошкодженої посвідки на проживання",
          "cs": "Výměna poškozené pobytové karty",
          "en": "Replacing a damaged residence card"
        }
      },
      {
        "id": "c-employer",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Promjena poslodavca",
          "sr": "Promena poslodavca",
          "bs": "Promjena poslodavca",
          "mk": "Промена на работодавач",
          "ro": "Schimbarea angajatorului",
          "uk": "Зміна роботодавця",
          "cs": "Změna zaměstnavatele",
          "en": "Change of employer"
        }
      },
      {
        "id": "c-position",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 990
        },
        "name": {
          "hr": "Promjena radne pozicije",
          "sr": "Promena radne pozicije",
          "bs": "Promjena radne pozicije",
          "mk": "Промена на работна позиција",
          "ro": "Schimbarea funcției",
          "uk": "Зміна посади",
          "cs": "Změna pracovní pozice",
          "en": "Change of job position"
        }
      },
      {
        "id": "c-second-job",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 990
        },
        "name": {
          "hr": "Prijava dodatnog zaposlenja",
          "sr": "Prijava dodatnog zaposlenja",
          "bs": "Prijava dodatnog zaposlenja",
          "mk": "Пријава на дополнително вработување",
          "ro": "Declararea unui loc de muncă suplimentar",
          "uk": "Повідомлення про додаткове працевлаштування",
          "cs": "Oznámení dalšího zaměstnání",
          "en": "Reporting additional employment"
        }
      },
      {
        "id": "c-bluecard-end",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Prijava prestanka zaposlenja za nositelje plave karte",
          "sr": "Prijava prestanka zaposlenja za nositelje plave karte",
          "bs": "Prijava prestanka zaposlenja za nositelje plave karte",
          "mk": "Пријава на престанок на вработување за носители на сина карта",
          "ro": "Notificarea încetării angajării pentru titularii Cardului albastru",
          "uk": "Повідомлення про припинення роботи для власників Блакитної карти",
          "cs": "Oznámení ukončení zaměstnání držitelů modré karty",
          "en": "Reporting end of employment for Blue Card holders"
        }
      },
      {
        "id": "c-purpose",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Dokumentacija za promjenu svrhe boravka",
          "sr": "Dokumentacija za promenu svrhe boravka",
          "bs": "Dokumentacija za promjenu svrhe boravka",
          "mk": "Документација за промена на целта на престојот",
          "ro": "Documente pentru schimbarea scopului șederii",
          "uk": "Документи для зміни мети проживання",
          "cs": "Dokumenty pro změnu účelu pobytu",
          "en": "Documents for a change of residence purpose"
        }
      },
      {
        "id": "c-employee-card-ext",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Produženje zaposleničke kartice",
          "sr": "Produženje zaposleničke kartice",
          "bs": "Produženje zaposleničke kartice",
          "mk": "Продолжување на картичката за вработен",
          "ro": "Prelungirea cardului de angajat",
          "uk": "Продовження картки працівника",
          "cs": "Prodloužení zaměstnanecké karty",
          "en": "Extension of the employee card"
        }
      },
      {
        "id": "c-bluecard-ext",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Produženje plave karte",
          "sr": "Produženje plave karte",
          "bs": "Produženje plave karte",
          "mk": "Продолжување на сината карта",
          "ro": "Prelungirea Cardului albastru",
          "uk": "Продовження Блакитної карти",
          "cs": "Prodloužení modré karty",
          "en": "Extension of the Blue Card"
        }
      },
      {
        "id": "c-long-stay-ext",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Produženje dugoročnog boravka",
          "sr": "Produženje dugoročnog boravka",
          "bs": "Produženje dugoročnog boravka",
          "mk": "Продолжување на долгорочен престој",
          "ro": "Prelungirea șederii pe termen lung",
          "uk": "Продовження довгострокового проживання",
          "cs": "Prodloužení dlouhodobého pobytu",
          "en": "Extension of long-term residence"
        }
      },
      {
        "id": "c-end-stay",
        "categories": [
          "c6"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Prijava prestanka boravka u Češkoj",
          "sr": "Prijava prestanka boravka u Češkoj",
          "bs": "Prijava prestanka boravka u Češkoj",
          "mk": "Пријава на престанок на престој во Чешка",
          "ro": "Notificarea încetării șederii în Cehia",
          "uk": "Повідомлення про припинення проживання в Чехії",
          "cs": "Oznámení ukončení pobytu v Česku",
          "en": "Reporting the end of residence in Czechia"
        }
      },
      {
        "id": "d-book-slot",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 290
        },
        "name": {
          "hr": "Rezervacija termina u OAMP-u",
          "sr": "Rezervacija termina u OAMP-u",
          "bs": "Rezervacija termina u OAMP-u",
          "mk": "Закажување термин во OAMP",
          "ro": "Programarea la OAMP",
          "uk": "Запис на прийом в OAMP",
          "cs": "Rezervace termínu na OAMP",
          "en": "Booking an appointment at OAMP"
        }
      },
      {
        "id": "d-change-slot",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 190
        },
        "name": {
          "hr": "Promjena rezerviranog termina",
          "sr": "Promena rezervisanog termina",
          "bs": "Promjena rezerviranog termina",
          "mk": "Промена на закажан термин",
          "ro": "Modificarea unei programări",
          "uk": "Зміна запису на прийом",
          "cs": "Změna rezervovaného termínu",
          "en": "Changing a booked appointment"
        }
      },
      {
        "id": "d-stay-cert",
        "categories": [
          "c7"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 390
        },
        "name": {
          "hr": "Zahtjev za potvrdu o trenutnom boravku",
          "sr": "Zahtev za potvrdu o trenutnom boravku",
          "bs": "Zahtjev za potvrdu o trenutnom boravku",
          "mk": "Барање за потврда за тековен престој",
          "ro": "Cerere de adeverință privind șederea actuală",
          "uk": "Запит на довідку про поточне проживання",
          "cs": "Žádost o potvrzení o současném pobytu",
          "en": "Request for a certificate of current residence"
        }
      },
      {
        "id": "d-stay-history",
        "categories": [
          "c7"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Zahtjev za pregled prethodnih razdoblja boravka",
          "sr": "Zahtev za pregled prethodnih perioda boravka",
          "bs": "Zahtjev za pregled prethodnih razdoblja boravka",
          "mk": "Барање за преглед на претходни периоди на престој",
          "ro": "Cerere pentru situația perioadelor anterioare de ședere",
          "uk": "Запит на огляд попередніх періодів проживання",
          "cs": "Žádost o přehled předchozích období pobytu",
          "en": "Request for an overview of previous residence periods"
        }
      },
      {
        "id": "d-case-number",
        "categories": [
          "c7"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 290
        },
        "name": {
          "hr": "Pomoć pri traženju broja predmeta",
          "sr": "Pomoć pri traženju broja predmeta",
          "bs": "Pomoć pri traženju broja predmeta",
          "mk": "Помош при барање на број на предмет",
          "ro": "Ajutor pentru aflarea numărului dosarului",
          "uk": "Допомога у з'ясуванні номера справи",
          "cs": "Pomoc s vyhledáním čísla jednacího",
          "en": "Help finding a case number"
        }
      },
      {
        "id": "d-check-status",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 190
        },
        "name": {
          "hr": "Provjera statusa zahtjeva",
          "sr": "Provera statusa zahteva",
          "bs": "Provjera statusa zahtjeva",
          "mk": "Проверка на статусот на барањето",
          "ro": "Verificarea stadiului cererii",
          "uk": "Перевірка статусу заяви",
          "cs": "Kontrola stavu žádosti",
          "en": "Checking the status of an application"
        }
      },
      {
        "id": "d-bridging",
        "categories": [
          "c7"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Administrativna pomoć za překlenovací štítek",
          "sr": "Administrativna pomoć za překlenovací štítek",
          "bs": "Administrativna pomoć za překlenovací štítek",
          "mk": "Административна помош за преодна налепница (překlenovací štítek)",
          "ro": "Ajutor administrativ pentru eticheta de tranziție (překlenovací štítek)",
          "uk": "Адміністративна допомога щодо перехідної наліпки (překlenovací štítek)",
          "cs": "Administrativní pomoc s překlenovacím štítkem",
          "en": "Administrative help for the bridging label (překlenovací štítek)"
        }
      },
      {
        "id": "d-biometrics",
        "categories": [
          "c7"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 290
        },
        "name": {
          "hr": "Organizacija termina za biometriju",
          "sr": "Organizacija termina za biometriju",
          "bs": "Organizacija termina za biometriju",
          "mk": "Организација на термин за биометрија",
          "ro": "Organizarea programării pentru date biometrice",
          "uk": "Організація запису на біометрію",
          "cs": "Zajištění termínu pro biometrické údaje",
          "en": "Arranging a biometrics appointment"
        }
      },
      {
        "id": "d-card-pickup",
        "categories": [
          "c7"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 290
        },
        "name": {
          "hr": "Organizacija termina za preuzimanje boravišne kartice",
          "sr": "Organizacija termina za preuzimanje boravišne kartice",
          "bs": "Organizacija termina za preuzimanje boravišne kartice",
          "mk": "Организација на термин за подигање на боравишна картичка",
          "ro": "Organizarea programării pentru ridicarea cardului de ședere",
          "uk": "Організація запису на отримання посвідки на проживання",
          "cs": "Zajištění termínu pro převzetí pobytové karty",
          "en": "Arranging an appointment to collect the residence card"
        }
      },
      {
        "id": "d-supplement",
        "categories": [
          "c7"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Priprema činjenične dopune dokumentacije",
          "sr": "Priprema činjenične dopune dokumentacije",
          "bs": "Priprema činjenične dopune dokumentacije",
          "mk": "Подготовка на фактичка дополна на документацијата",
          "ro": "Pregătirea unei completări factuale a documentației",
          "uk": "Підготовка фактичного доповнення до документації",
          "cs": "Příprava věcného doplnění dokumentů",
          "en": "Preparing a factual supplement to the documents"
        }
      },
      {
        "id": "d-scan",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 190
        },
        "name": {
          "hr": "Skeniranje i digitalizacija dokumentacije",
          "sr": "Skeniranje i digitalizacija dokumentacije",
          "bs": "Skeniranje i digitalizacija dokumentacije",
          "mk": "Скенирање и дигитализација на документација",
          "ro": "Scanarea și digitalizarea documentelor",
          "uk": "Сканування та оцифрування документів",
          "cs": "Skenování a digitalizace dokumentů",
          "en": "Scanning and digitising documents"
        }
      },
      {
        "id": "d-fill-form",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 390
        },
        "name": {
          "hr": "Popunjavanje službenog obrasca",
          "sr": "Popunjavanje službenog obrasca",
          "bs": "Popunjavanje službenog obrasca",
          "mk": "Пополнување на службен образец",
          "ro": "Completarea unui formular oficial",
          "uk": "Заповнення офіційної форми",
          "cs": "Vyplnění úředního formuláře",
          "en": "Filling in an official form"
        }
      },
      {
        "id": "d-check-docs",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Provjera potpunosti dokumentacije",
          "sr": "Provera potpunosti dokumentacije",
          "bs": "Provjera potpunosti dokumentacije",
          "mk": "Проверка на комплетноста на документацијата",
          "ro": "Verificarea completitudinii documentației",
          "uk": "Перевірка повноти документації",
          "cs": "Kontrola úplnosti dokumentů",
          "en": "Checking that documents are complete"
        }
      },
      {
        "id": "d-databox",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 390
        },
        "name": {
          "hr": "Tehnička pomoć pri slanju preko datové schránke",
          "sr": "Tehnička pomoć pri slanju preko datové schránke",
          "bs": "Tehnička pomoć pri slanju preko datové schránke",
          "mk": "Техничка помош при испраќање преку податочно сандаче (datová schránka)",
          "ro": "Ajutor tehnic la trimiterea prin căsuța de date (datová schránka)",
          "uk": "Технічна допомога з відправленням через дата-скриньку (datová schránka)",
          "cs": "Technická pomoc s odesláním přes datovou schránku",
          "en": "Technical help sending via a data box (datová schránka)"
        }
      },
      {
        "id": "d-translation",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 290,
          "plus": "translation"
        },
        "name": {
          "hr": "Organizacija ovjerenog prijevoda",
          "sr": "Organizacija overenog prevoda",
          "bs": "Organizacija ovjerenog prijevoda",
          "mk": "Организација на заверен превод",
          "ro": "Organizarea unei traduceri autorizate",
          "uk": "Організація завіреного перекладу",
          "cs": "Zajištění úředního překladu",
          "en": "Arranging a certified translation"
        }
      },
      {
        "id": "d-notarization",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 290,
          "plus": "notarization"
        },
        "name": {
          "hr": "Organizacija ovjere dokumenata",
          "sr": "Organizacija overe dokumenata",
          "bs": "Organizacija ovjere dokumenata",
          "mk": "Организација на заверка на документи",
          "ro": "Organizarea legalizării documentelor",
          "uk": "Організація засвідчення документів",
          "cs": "Zajištění ověření dokumentů",
          "en": "Arranging document certification"
        }
      },
      {
        "id": "d-apostille",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 790,
          "plus": "fees"
        },
        "name": {
          "hr": "Organizacija apostille ili superlegalizacije",
          "sr": "Organizacija apostille ili superlegalizacije",
          "bs": "Organizacija apostille ili superlegalizacije",
          "mk": "Организација на апостил или суперлегализација",
          "ro": "Organizarea apostilei sau a supralegalizării",
          "uk": "Організація апостиля або суперлегалізації",
          "cs": "Zajištění apostilly nebo superlegalizace",
          "en": "Arranging an apostille or super-legalisation"
        }
      },
      {
        "id": "d-integration-course",
        "categories": [
          "c7"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 390
        },
        "name": {
          "hr": "Pomoć pri registraciji na integracijski tečaj",
          "sr": "Pomoć pri registraciji na integracijski kurs",
          "bs": "Pomoć pri registraciji na integracijski kurs",
          "mk": "Помош при пријавување на интеграциски курс",
          "ro": "Ajutor la înscrierea la cursul de integrare",
          "uk": "Допомога з реєстрацією на інтеграційний курс",
          "cs": "Pomoc s registrací na adaptačně-integrační kurz",
          "en": "Help registering for the integration course"
        }
      },
      {
        "id": "d-escort",
        "categories": [
          "c7",
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 690,
          "unit": "hour"
        },
        "name": {
          "hr": "Pratnja klijenta u OAMP-u, bez pravnog zastupanja",
          "sr": "Pratnja klijenta u OAMP-u, bez pravnog zastupanja",
          "bs": "Pratnja klijenta u OAMP-u, bez pravnog zastupanja",
          "mk": "Придружба на клиентот во OAMP, без правно застапување",
          "ro": "Însoțirea clientului la OAMP, fără reprezentare juridică",
          "uk": "Супровід клієнта в OAMP без юридичного представництва",
          "cs": "Doprovod klienta na OAMP, bez právního zastoupení",
          "en": "Accompanying the client to OAMP, without legal representation"
        }
      },
      {
        "id": "i-free",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "free"
        },
        "name": {
          "hr": "Prvo informativno objašnjenje",
          "sr": "Prvo informativno objašnjenje",
          "bs": "Prvo informativno objašnjenje",
          "mk": "Прво информативно објаснување",
          "ro": "Prima explicație informativă",
          "uk": "Перше інформаційне пояснення",
          "cs": "První informativní vysvětlení",
          "en": "First informational explanation"
        }
      },
      {
        "id": "i-pre-arrival",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Konzultacije prije dolaska u Češku",
          "sr": "Konsultacije pre dolaska u Češku",
          "bs": "Konzultacije prije dolaska u Češku",
          "mk": "Консултација пред доаѓање во Чешка",
          "ro": "Consultație înainte de sosirea în Cehia",
          "uk": "Консультація перед прибуттям до Чехії",
          "cs": "Konzultace před příjezdem do Česka",
          "en": "Consultation before arriving in Czechia"
        }
      },
      {
        "id": "i-visa-types",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Informacije o vrstama viza",
          "sr": "Informacije o vrstama viza",
          "bs": "Informacije o vrstama viza",
          "mk": "Информации за видовите визи",
          "ro": "Informații despre tipurile de vize",
          "uk": "Інформація про види віз",
          "cs": "Informace o druzích víz",
          "en": "Information about visa types"
        }
      },
      {
        "id": "i-permits",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Informacije o boravišnim dozvolama",
          "sr": "Informacije o boravišnim dozvolama",
          "bs": "Informacije o boravišnim dozvolama",
          "mk": "Информации за боравишните дозволи",
          "ro": "Informații despre permisele de ședere",
          "uk": "Інформація про дозволи на проживання",
          "cs": "Informace o povoleních k pobytu",
          "en": "Information about residence permits"
        }
      },
      {
        "id": "i-employment",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Informacije o zapošljavanju stranaca",
          "sr": "Informacije o zapošljavanju stranaca",
          "bs": "Informacije o zapošljavanju stranaca",
          "mk": "Информации за вработување на странци",
          "ro": "Informații despre angajarea străinilor",
          "uk": "Інформація про працевлаштування іноземців",
          "cs": "Informace o zaměstnávání cizinců",
          "en": "Information about employing foreigners"
        }
      },
      {
        "id": "i-employer-change",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Informacije o postupku promjene poslodavca",
          "sr": "Informacije o postupku promene poslodavca",
          "bs": "Informacije o postupku promjene poslodavca",
          "mk": "Информации за постапката за промена на работодавач",
          "ro": "Informații despre procedura de schimbare a angajatorului",
          "uk": "Інформація про процедуру зміни роботодавця",
          "cs": "Informace o postupu při změně zaměstnavatele",
          "en": "Information about the employer change procedure"
        }
      },
      {
        "id": "i-family-reunion",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Informacije o postupku spajanja obitelji",
          "sr": "Informacije o postupku spajanja porodice",
          "bs": "Informacije o postupku spajanja obitelji",
          "mk": "Информации за постапката за спојување на семејство",
          "ro": "Informații despre procedura de reîntregire a familiei",
          "uk": "Інформація про процедуру возз'єднання сім'ї",
          "cs": "Informace o postupu při sloučení rodiny",
          "en": "Information about the family reunification procedure"
        }
      },
      {
        "id": "i-permanent",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Informacije o postupku dobivanja trajnog boravka",
          "sr": "Informacije o postupku dobivanja trajnog boravka",
          "bs": "Informacije o postupku dobivanja trajnog boravka",
          "mk": "Информации за постапката за добивање траен престој",
          "ro": "Informații despre procedura de obținere a șederii permanente",
          "uk": "Інформація про процедуру отримання постійного проживання",
          "cs": "Informace o získání trvalého pobytu",
          "en": "Information about obtaining permanent residence"
        }
      },
      {
        "id": "i-doc-list",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Izrada administrativnog popisa potrebnih dokumenata",
          "sr": "Izrada administrativnog spisaka potrebnih dokumenata",
          "bs": "Izrada administrativnog popisa potrebnih dokumenata",
          "mk": "Изработка на административен список на потребни документи",
          "ro": "Întocmirea listei administrative a documentelor necesare",
          "uk": "Складання адміністративного переліку необхідних документів",
          "cs": "Sestavení administrativního seznamu potřebných dokumentů",
          "en": "Preparing an administrative list of required documents"
        }
      },
      {
        "id": "i-deadlines",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Organizacija rokova prema službenim uputama",
          "sr": "Organizacija rokova prema službenim uputama",
          "bs": "Organizacija rokova prema službenim uputama",
          "mk": "Организација на рокови според официјалните упатства",
          "ro": "Organizarea termenelor conform instrucțiunilor oficiale",
          "uk": "Організація термінів згідно з офіційними вказівками",
          "cs": "Uspořádání lhůt podle oficiálních pokynů",
          "en": "Organising deadlines according to official guidance"
        }
      },
      {
        "id": "i-explain-letter",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 490
        },
        "name": {
          "hr": "Objašnjenje administrativnog sadržaja dopisa OAMP-a",
          "sr": "Objašnjenje administrativnog sadržaja dopisa OAMP-a",
          "bs": "Objašnjenje administrativnog sadržaja dopisa OAMP-a",
          "mk": "Објаснување на административната содржина на допис од OAMP",
          "ro": "Explicarea conținutului administrativ al unei scrisori de la OAMP",
          "uk": "Пояснення адміністративного змісту листа від OAMP",
          "cs": "Vysvětlení administrativního obsahu dopisu z OAMP",
          "en": "Explaining the administrative content of an OAMP letter"
        }
      },
      {
        "id": "i-online-60",
        "categories": [
          "c8"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 890
        },
        "name": {
          "hr": "Online informativna konzultacija – 60 minuta",
          "sr": "Online informativna konzultacija – 60 minuta",
          "bs": "Online informativna konzultacija – 60 minuta",
          "mk": "Онлајн информативна консултација – 60 минути",
          "ro": "Consultație informativă online – 60 de minute",
          "uk": "Онлайн-консультація – 60 хвилин",
          "cs": "Online informační konzultace – 60 minut",
          "en": "Online informational consultation – 60 minutes"
        }
      },
      {
        "id": "o-assistance",
        "categories": [
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "from",
          "amount": 1500,
          "plus": "travel"
        },
        "name": {
          "hr": "Osobna asistencija u OAMP-u na području cijele Češke",
          "sr": "Lična asistencija u OAMP-u na području cele Češke",
          "bs": "Osobna asistencija u OAMP-u na području cijele Češke",
          "mk": "Лична асистенција во OAMP во цела Чешка",
          "ro": "Asistență personală la OAMP în toată Cehia",
          "uk": "Особистий супровід в OAMP на території всієї Чехії",
          "cs": "Osobní asistence na OAMP v celém Česku",
          "en": "Personal assistance at OAMP across the whole of Czechia"
        }
      },
      {
        "id": "o-other",
        "categories": [
          "c9"
        ],
        "audience": "person",
        "price": {
          "type": "quote",
          "quote": "ask"
        },
        "name": {
          "hr": "Ostala individualna administrativna pomoć",
          "sr": "Ostala individualna administrativna pomoć",
          "bs": "Ostala individualna administrativna pomoć",
          "mk": "Друга индивидуална административна помош",
          "ro": "Alt ajutor administrativ individual",
          "uk": "Інша індивідуальна адміністративна допомога",
          "cs": "Další individuální administrativní pomoc",
          "en": "Other individual administrative help"
        }
      },
      {
        "id": "b-register",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 199,
          "unit": "employee_month"
        },
        "name": {
          "hr": "Administrativna evidencija stranih zaposlenika",
          "sr": "Administrativna evidencija stranih zaposlenih",
          "bs": "Administrativna evidencija stranih zaposlenika",
          "mk": "Административна евиденција на странски вработени",
          "ro": "Evidența administrativă a angajaților străini",
          "uk": "Адміністративний облік іноземних працівників",
          "cs": "Administrativní evidence zahraničních zaměstnanců",
          "en": "Administrative records of foreign employees"
        }
      },
      {
        "id": "b-expiry",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 149,
          "unit": "employee_month"
        },
        "name": {
          "hr": "Praćenje isteka boravišnih dozvola",
          "sr": "Praćenje isteka boravišnih dozvola",
          "bs": "Praćenje isteka boravišnih dozvola",
          "mk": "Следење на истекување на боравишни дозволи",
          "ro": "Monitorizarea expirării permiselor de ședere",
          "uk": "Відстеження закінчення дозволів на проживання",
          "cs": "Sledování konce platnosti povolení k pobytu",
          "en": "Tracking residence permit expiry dates"
        }
      },
      {
        "id": "b-new-employee",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 990
        },
        "name": {
          "hr": "Organizacija dokumentacije novog zaposlenika",
          "sr": "Organizacija dokumentacije novog zaposlenog",
          "bs": "Organizacija dokumentacije novog zaposlenika",
          "mk": "Организација на документација на нов вработен",
          "ro": "Organizarea documentației noului angajat",
          "uk": "Організація документів нового працівника",
          "cs": "Uspořádání dokumentů nového zaměstnance",
          "en": "Organising a new employee's documents"
        }
      },
      {
        "id": "b-employee-card",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 2490
        },
        "name": {
          "hr": "Administrativna priprema zaposleničke kartice",
          "sr": "Administrativna priprema zaposleničke kartice",
          "bs": "Administrativna priprema zaposleničke kartice",
          "mk": "Административна подготовка на картичка за вработен",
          "ro": "Pregătirea administrativă a cardului de angajat",
          "uk": "Адміністративна підготовка картки працівника",
          "cs": "Administrativní příprava zaměstnanecké karty",
          "en": "Administrative preparation of an employee card"
        }
      },
      {
        "id": "b-extension",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 1490
        },
        "name": {
          "hr": "Organizacija produženja boravišnih dozvola",
          "sr": "Organizacija produženja boravišnih dozvola",
          "bs": "Organizacija produženja boravišnih dozvola",
          "mk": "Организација на продолжување на боравишни дозволи",
          "ro": "Organizarea prelungirii permiselor de ședere",
          "uk": "Організація продовження дозволів на проживання",
          "cs": "Organizace prodloužení povolení k pobytu",
          "en": "Organising residence permit extensions"
        }
      },
      {
        "id": "b-arrival",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 1990
        },
        "name": {
          "hr": "Administrativna koordinacija dolaska stranaca",
          "sr": "Administrativna koordinacija dolaska stranaca",
          "bs": "Administrativna koordinacija dolaska stranaca",
          "mk": "Административна координација на доаѓање на странци",
          "ro": "Coordonarea administrativă a sosirii străinilor",
          "uk": "Адміністративна координація прибуття іноземців",
          "cs": "Administrativní koordinace příjezdu cizinců",
          "en": "Administrative coordination of foreigners' arrival"
        }
      },
      {
        "id": "b-communication",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 590,
          "unit": "hour"
        },
        "name": {
          "hr": "Višejezična komunikacija sa zaposlenicima",
          "sr": "Višejezična komunikacija sa zaposlenima",
          "bs": "Višejezična komunikacija sa zaposlenicima",
          "mk": "Повеќејазична комуникација со вработени",
          "ro": "Comunicare multilingvă cu angajații",
          "uk": "Багатомовна комунікація з працівниками",
          "cs": "Vícejazyčná komunikace se zaměstnanci",
          "en": "Multilingual communication with employees"
        }
      },
      {
        "id": "b-hr-support",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 4990,
          "unit": "month"
        },
        "name": {
          "hr": "Vanjska administrativna podrška HR odjelu",
          "sr": "Spoljna administrativna podrška HR odeljenju",
          "bs": "Vanjska administrativna podrška HR odjelu",
          "mk": "Надворешна административна поддршка за HR одделение",
          "ro": "Suport administrativ extern pentru departamentul HR",
          "uk": "Зовнішня адміністративна підтримка HR-відділу",
          "cs": "Externí administrativní podpora HR oddělení",
          "en": "External administrative support for the HR department"
        }
      },
      {
        "id": "b-onboarding",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 990,
          "unit": "employee"
        },
        "name": {
          "hr": "Administrativna pomoć pri onboardingu stranih zaposlenika",
          "sr": "Administrativna pomoć pri onboardingu stranih zaposlenih",
          "bs": "Administrativna pomoć pri onboardingu stranih zaposlenika",
          "mk": "Административна помош при воведување на странски вработени",
          "ro": "Ajutor administrativ la integrarea angajaților străini",
          "uk": "Адміністративна допомога з онбордингу іноземних працівників",
          "cs": "Administrativní pomoc při nástupu zahraničních zaměstnanců",
          "en": "Administrative help with onboarding foreign employees"
        }
      },
      {
        "id": "b-slots",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 290
        },
        "name": {
          "hr": "Organizacija termina u OAMP-u za zaposlenike",
          "sr": "Organizacija termina u OAMP-u za zaposlene",
          "bs": "Organizacija termina u OAMP-u za zaposlenike",
          "mk": "Организација на термини во OAMP за вработени",
          "ro": "Organizarea programărilor la OAMP pentru angajați",
          "uk": "Організація записів в OAMP для працівників",
          "cs": "Zajištění termínů na OAMP pro zaměstnance",
          "en": "Arranging OAMP appointments for employees"
        }
      },
      {
        "id": "b-field",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 1500,
          "plus": "travel"
        },
        "name": {
          "hr": "Terenska asistencija diljem Češke",
          "sr": "Terenska asistencija širom Češke",
          "bs": "Terenska asistencija diljem Češke",
          "mk": "Теренска асистенција низ цела Чешка",
          "ro": "Asistență la fața locului în toată Cehia",
          "uk": "Виїзний супровід по всій Чехії",
          "cs": "Terénní asistence v celém Česku",
          "en": "Field assistance across Czechia"
        }
      },
      {
        "id": "b-docs-check",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 590
        },
        "name": {
          "hr": "Kontrola potpunosti dokumentacije za zaposlenje",
          "sr": "Kontrola potpunosti dokumentacije za zaposlenje",
          "bs": "Kontrola potpunosti dokumentacije za zaposlenje",
          "mk": "Проверка на комплетноста на документацијата за вработување",
          "ro": "Verificarea completitudinii documentelor de angajare",
          "uk": "Перевірка повноти документів для працевлаштування",
          "cs": "Kontrola úplnosti pracovních dokumentů",
          "en": "Checking that employment documents are complete"
        }
      },
      {
        "id": "b-coordination",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "from",
          "amount": 590,
          "unit": "hour"
        },
        "name": {
          "hr": "Administrativna koordinacija stranih zaposlenika",
          "sr": "Administrativna koordinacija stranih zaposlenih",
          "bs": "Administrativna koordinacija stranih zaposlenika",
          "mk": "Административна координација на странски вработени",
          "ro": "Coordonarea administrativă a angajaților străini",
          "uk": "Адміністративна координація іноземних працівників",
          "cs": "Administrativní koordinace zahraničních zaměstnanců",
          "en": "Administrative coordination of foreign employees"
        }
      },
      {
        "id": "b-group",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "quote",
          "quote": "offer"
        },
        "name": {
          "hr": "Grupna administrativna obrada zahtjeva",
          "sr": "Grupna administrativna obrada zahteva",
          "bs": "Grupna administrativna obrada zahtjeva",
          "mk": "Групна административна обработка на барања",
          "ro": "Procesarea administrativă în grup a cererilor",
          "uk": "Групова адміністративна обробка заяв",
          "cs": "Hromadné zpracování žádostí",
          "en": "Group processing of applications"
        }
      },
      {
        "id": "b-long-term",
        "categories": [
          "c10"
        ],
        "audience": "business",
        "price": {
          "type": "quote",
          "quote": "offer"
        },
        "name": {
          "hr": "Dugoročna suradnja s poslodavcima",
          "sr": "Dugoročna saradnja s poslodavcima",
          "bs": "Dugoročna suradnja s poslodavcima",
          "mk": "Долгорочна соработка со работодавачи",
          "ro": "Colaborare pe termen lung cu angajatorii",
          "uk": "Довгострокова співпраця з роботодавцями",
          "cs": "Dlouhodobá spolupráce se zaměstnavateli",
          "en": "Long-term cooperation with employers"
        }
      }
    ],
    "format": {
      "from": {
        "hr": "od",
        "sr": "od",
        "bs": "od",
        "mk": "од",
        "ro": "de la",
        "uk": "від",
        "cs": "od",
        "en": "from"
      },
      "free": {
        "hr": "Besplatno",
        "sr": "Besplatno",
        "bs": "Besplatno",
        "mk": "Бесплатно",
        "ro": "Gratuit",
        "uk": "Безкоштовно",
        "cs": "Zdarma",
        "en": "Free"
      },
      "quote": {
        "ask": {
          "hr": "Prema dogovoru",
          "sr": "Prema dogovoru",
          "bs": "Prema dogovoru",
          "mk": "Според договор",
          "ro": "Conform înțelegerii",
          "uk": "За домовленістю",
          "cs": "Dohodou",
          "en": "By arrangement"
        },
        "offer": {
          "hr": "Individualna ponuda",
          "sr": "Individualna ponuda",
          "bs": "Individualna ponuda",
          "mk": "Индивидуална понуда",
          "ro": "Ofertă individuală",
          "uk": "Індивідуальна пропозиція",
          "cs": "Individuální nabídka",
          "en": "Individual quote"
        }
      },
      "unit": {
        "hour": {
          "hr": "/sat",
          "sr": "/sat",
          "bs": "/sat",
          "mk": "/час",
          "ro": "/oră",
          "uk": "/год.",
          "cs": "/hodinu",
          "en": "/hour"
        },
        "employee_month": {
          "hr": "/zaposlenik mjesečno",
          "sr": "/zaposleni mesečno",
          "bs": "/zaposlenik mjesečno",
          "mk": "/вработен месечно",
          "ro": "/angajat pe lună",
          "uk": "/працівник на місяць",
          "cs": "/zaměstnanec měsíčně",
          "en": "/employee per month"
        },
        "month": {
          "hr": "/mjesečno",
          "sr": "/mesečno",
          "bs": "/mjesečno",
          "mk": "/месечно",
          "ro": "/lună",
          "uk": "/місяць",
          "cs": "/měsíčně",
          "en": "/month"
        },
        "employee": {
          "hr": "/zaposlenik",
          "sr": "/zaposleni",
          "bs": "/zaposlenik",
          "mk": "/вработен",
          "ro": "/angajat",
          "uk": "/працівник",
          "cs": "/zaměstnanec",
          "en": "/employee"
        }
      },
      "plus": {
        "translation": {
          "hr": "+ prijevod",
          "sr": "+ prevod",
          "bs": "+ prijevod",
          "mk": "+ превод",
          "ro": "+ traducere",
          "uk": "+ переклад",
          "cs": "+ překlad",
          "en": "+ translation"
        },
        "notarization": {
          "hr": "+ ovjera",
          "sr": "+ overa",
          "bs": "+ ovjera",
          "mk": "+ заверка",
          "ro": "+ legalizare",
          "uk": "+ засвідчення",
          "cs": "+ ověření",
          "en": "+ certification"
        },
        "fees": {
          "hr": "+ pristojbe",
          "sr": "+ takse",
          "bs": "+ takse",
          "mk": "+ такси",
          "ro": "+ taxe",
          "uk": "+ збори",
          "cs": "+ poplatky",
          "en": "+ fees"
        },
        "travel": {
          "hr": "+ putni troškovi",
          "sr": "+ putni troškovi",
          "bs": "+ putni troškovi",
          "mk": "+ патни трошоци",
          "ro": "+ costuri de transport",
          "uk": "+ транспортні витрати",
          "cs": "+ cestovní náklady",
          "en": "+ travel costs"
        }
      },
      "thousands": {
        "hr": ".",
        "sr": ".",
        "bs": ".",
        "mk": ".",
        "ro": ".",
        "uk": " ",
        "cs": " ",
        "en": ","
      }
    },
    "ui": {
      "nav": {
        "hr": "Vize i boravak",
        "sr": "Vize i boravak",
        "bs": "Vize i boravak",
        "mk": "Визи и престој",
        "ro": "Vize și ședere",
        "uk": "Візи та проживання",
        "cs": "Víza a pobyt",
        "en": "Visas & residence"
      },
      "title": {
        "hr": "Vize, boravak i OAMP – uz vas diljem cijele Češke Republike",
        "sr": "Vize, boravak i OAMP – uz vas širom cele Češke Republike",
        "bs": "Vize, boravak i OAMP – uz vas diljem cijele Češke Republike",
        "mk": "Визи, престој и OAMP – со вас низ цела Чешка Република",
        "ro": "Vize, ședere și OAMP – alături de voi în toată Republica Cehă",
        "uk": "Візи, проживання та OAMP – поруч з вами по всій Чеській Республіці",
        "cs": "Víza, pobyt a OAMP – s vámi v celé České republice",
        "en": "Visas, residence and OAMP – with you across the whole Czech Republic"
      },
      "lead": {
        "hr": "Pružamo profesionalnu administrativnu i informativnu pomoć pojedincima, obiteljima, poslodavcima i agencijama, neovisno o mjestu stanovanja ili poslovanja u Češkoj.",
        "sr": "Pružamo profesionalnu administrativnu i informativnu pomoć pojedincima, porodicama, poslodavcima i agencijama, nezavisno od mesta stanovanja ili poslovanja u Češkoj.",
        "bs": "Pružamo profesionalnu administrativnu i informativnu pomoć pojedincima, obiteljima, poslodavcima i agencijama, neovisno o mjestu stanovanja ili poslovanja u Češkoj.",
        "mk": "Обезбедуваме професионална административна и информативна помош за поединци, семејства, работодавачи и агенции, независно од местото на живеење или работење во Чешка.",
        "ro": "Oferim ajutor administrativ și informativ profesionist persoanelor, familiilor, angajatorilor și agențiilor, indiferent de locul în care locuiți sau activați în Cehia.",
        "uk": "Ми надаємо професійну адміністративну та інформаційну допомогу особам, сім'ям, роботодавцям і агенціям незалежно від місця проживання чи діяльності в Чехії.",
        "cs": "Poskytujeme profesionální administrativní a informační pomoc jednotlivcům, rodinám, zaměstnavatelům a agenturám, ať žijete nebo podnikáte kdekoli v Česku.",
        "en": "We provide professional administrative and informational help to individuals, families, employers and agencies, wherever you live or operate in Czechia."
      },
      "bullets": [
        {
          "hr": "Administrativna priprema zahtjeva za vize i boravišne dozvole.",
          "sr": "Administrativna priprema zahteva za vize i boravišne dozvole.",
          "bs": "Administrativna priprema zahtjeva za vize i boravišne dozvole.",
          "mk": "Административна подготовка на барања за визи и боравишни дозволи.",
          "ro": "Pregătirea administrativă a cererilor de viză și de permis de ședere.",
          "uk": "Адміністративна підготовка заяв на візи та дозволи на проживання.",
          "cs": "Administrativní příprava žádostí o víza a povolení k pobytu.",
          "en": "Administrative preparation of visa and residence permit applications."
        },
        {
          "hr": "Osobna asistencija i pratnja u OAMP-u.",
          "sr": "Lična asistencija i pratnja u OAMP-u.",
          "bs": "Osobna asistencija i pratnja u OAMP-u.",
          "mk": "Лична асистенција и придружба во OAMP.",
          "ro": "Asistență personală și însoțire la OAMP.",
          "uk": "Особистий супровід і допомога в OAMP.",
          "cs": "Osobní asistence a doprovod na OAMP.",
          "en": "Personal assistance and accompaniment at OAMP."
        },
        {
          "hr": "Pomoć pri pripremi i organizaciji dokumentacije.",
          "sr": "Pomoć pri pripremi i organizaciji dokumentacije.",
          "bs": "Pomoć pri pripremi i organizaciji dokumentacije.",
          "mk": "Помош при подготовка и организација на документација.",
          "ro": "Ajutor la pregătirea și organizarea documentației.",
          "uk": "Допомога з підготовкою та організацією документів.",
          "cs": "Pomoc s přípravou a uspořádáním dokumentů.",
          "en": "Help preparing and organising documents."
        },
        {
          "hr": "Višejezična administrativna podrška.",
          "sr": "Višejezična administrativna podrška.",
          "bs": "Višejezična administrativna podrška.",
          "mk": "Повеќејазична административна поддршка.",
          "ro": "Suport administrativ multilingv.",
          "uk": "Багатомовна адміністративна підтримка.",
          "cs": "Vícejazyčná administrativní podpora.",
          "en": "Multilingual administrative support."
        },
        {
          "hr": "Podrška poslodavcima i agencijama.",
          "sr": "Podrška poslodavcima i agencijama.",
          "bs": "Podrška poslodavcima i agencijama.",
          "mk": "Поддршка за работодавачи и агенции.",
          "ro": "Suport pentru angajatori și agenții.",
          "uk": "Підтримка роботодавців та агенцій.",
          "cs": "Podpora pro zaměstnavatele a agentury.",
          "en": "Support for employers and agencies."
        },
        {
          "hr": "Besplatno prvo informativno objašnjenje.",
          "sr": "Besplatno prvo informativno objašnjenje.",
          "bs": "Besplatno prvo informativno objašnjenje.",
          "mk": "Бесплатно прво информативно објаснување.",
          "ro": "Prima explicație informativă este gratuită.",
          "uk": "Безкоштовне перше інформаційне пояснення.",
          "cs": "První informativní vysvětlení zdarma.",
          "en": "Free first informational explanation."
        }
      ],
      "assistTitle": {
        "hr": "Osobna asistencija u OAMP-u diljem Češke",
        "sr": "Lična asistencija u OAMP-u širom Češke",
        "bs": "Osobna asistencija u OAMP-u diljem Češke",
        "mk": "Лична асистенција во OAMP низ цела Чешка",
        "ro": "Asistență personală la OAMP în toată Cehia",
        "uk": "Особистий супровід в OAMP по всій Чехії",
        "cs": "Osobní asistence na OAMP v celém Česku",
        "en": "Personal assistance at OAMP across Czechia"
      },
      "assistText": {
        "hr": "Osobna asistencija dostupna je na području cijele Češke Republike, uz prethodni dogovor.",
        "sr": "Lična asistencija dostupna je na području cele Češke Republike, uz prethodni dogovor.",
        "bs": "Osobna asistencija dostupna je na području cijele Češke Republike, uz prethodni dogovor.",
        "mk": "Личната асистенција е достапна на територијата на цела Чешка Република, по претходен договор.",
        "ro": "Asistența personală este disponibilă pe teritoriul întregii Republici Cehe, cu programare prealabilă.",
        "uk": "Особистий супровід доступний на території всієї Чеської Республіки за попередньою домовленістю.",
        "cs": "Osobní asistence je dostupná v celé České republice po předchozí domluvě.",
        "en": "Personal assistance is available across the whole Czech Republic, by prior arrangement."
      },
      "ctaFree": {
        "hr": "Zatražite besplatno informativno objašnjenje",
        "sr": "Zatražite besplatno informativno objašnjenje",
        "bs": "Zatražite besplatno informativno objašnjenje",
        "mk": "Побарајте бесплатно информативно објаснување",
        "ro": "Solicitați o explicație informativă gratuită",
        "uk": "Замовте безкоштовне інформаційне пояснення",
        "cs": "Požádat o bezplatné informativní vysvětlení",
        "en": "Request a free informational explanation"
      },
      "ctaBrowse": {
        "hr": "Pregledajte usluge i cijene",
        "sr": "Pregledajte usluge i cene",
        "bs": "Pregledajte usluge i cijene",
        "mk": "Погледнете ги услугите и цените",
        "ro": "Vedeți serviciile și prețurile",
        "uk": "Переглянути послуги та ціни",
        "cs": "Prohlédnout služby a ceny",
        "en": "Browse services and prices"
      },
      "catalogTitle": {
        "hr": "Katalog usluga i cjenik",
        "sr": "Katalog usluga i cenik",
        "bs": "Katalog usluga i cjenik",
        "mk": "Каталог на услуги и ценовник",
        "ro": "Catalog de servicii și listă de prețuri",
        "uk": "Каталог послуг і прайс-лист",
        "cs": "Katalog služeb a ceník",
        "en": "Service catalogue and price list"
      },
      "categories": {
        "hr": "Kategorije",
        "sr": "Kategorije",
        "bs": "Kategorije",
        "mk": "Категории",
        "ro": "Categorii",
        "uk": "Категорії",
        "cs": "Kategorie",
        "en": "Categories"
      },
      "servicesCount": {
        "hr": "usluga",
        "sr": "usluga",
        "bs": "usluga",
        "mk": "услуги",
        "ro": "servicii",
        "uk": "послуг",
        "cs": "služeb",
        "en": "services"
      },
      "apply": {
        "hr": "Prijava za uslugu",
        "sr": "Prijava za uslugu",
        "bs": "Prijava za uslugu",
        "mk": "Пријава за услуга",
        "ro": "Cerere pentru serviciu",
        "uk": "Подати заявку на послугу",
        "cs": "Přihlásit se na službu",
        "en": "Apply for this service"
      },
      "applyB2B": {
        "hr": "Zatražite poslovnu ponudu",
        "sr": "Zatražite poslovnu ponudu",
        "bs": "Zatražite poslovnu ponudu",
        "mk": "Побарајте деловна понуда",
        "ro": "Solicitați o ofertă de afaceri",
        "uk": "Замовте ділову пропозицію",
        "cs": "Požádat o firemní nabídku",
        "en": "Request a business quote"
      },
      "applyPrefix": {
        "hr": "Prijava za uslugu",
        "sr": "Prijava za uslugu",
        "bs": "Prijava za uslugu",
        "mk": "Пријава за услуга",
        "ro": "Cerere pentru serviciu",
        "uk": "Заявка на послугу",
        "cs": "Přihláška na službu",
        "en": "Service application"
      },
      "b2bTitle": {
        "hr": "Usluge za firme, poslodavce i agencije",
        "sr": "Usluge za firme, poslodavce i agencije",
        "bs": "Usluge za firme, poslodavce i agencije",
        "mk": "Услуги за фирми, работодавачи и агенции",
        "ro": "Servicii pentru firme, angajatori și agenții",
        "uk": "Послуги для компаній, роботодавців та агенцій",
        "cs": "Služby pro firmy, zaměstnavatele a agentury",
        "en": "Services for companies, employers and agencies"
      },
      "b2bLead": {
        "hr": "Profesionalna administrativna podrška vašem poslovanju.",
        "sr": "Profesionalna administrativna podrška vašem poslovanju.",
        "bs": "Profesionalna administrativna podrška vašem poslovanju.",
        "mk": "Професионална административна поддршка за вашето работење.",
        "ro": "Suport administrativ profesionist pentru afacerea dumneavoastră.",
        "uk": "Професійна адміністративна підтримка вашого бізнесу.",
        "cs": "Profesionální administrativní podpora pro vaše podnikání.",
        "en": "Professional administrative support for your business."
      },
      "b2bText": {
        "hr": "Pružamo višejezičnu administrativnu podršku poslodavcima, agencijama za zapošljavanje i HR odjelima koji rade sa stranim zaposlenicima na području cijele Češke Republike.",
        "sr": "Pružamo višejezičnu administrativnu podršku poslodavcima, agencijama za zapošljavanje i HR odeljenjima koji rade sa stranim zaposlenima na području cele Češke Republike.",
        "bs": "Pružamo višejezičnu administrativnu podršku poslodavcima, agencijama za zapošljavanje i HR odjelima koji rade sa stranim zaposlenicima na području cijele Češke Republike.",
        "mk": "Обезбедуваме повеќејазична административна поддршка за работодавачи, агенции за вработување и HR одделенија што работат со странски вработени на територијата на цела Чешка Република.",
        "ro": "Oferim suport administrativ multilingv angajatorilor, agențiilor de recrutare și departamentelor HR care lucrează cu angajați străini pe teritoriul întregii Republici Cehe.",
        "uk": "Ми надаємо багатомовну адміністративну підтримку роботодавцям, агенціям з працевлаштування та HR-відділам, які працюють з іноземними працівниками на території всієї Чеської Республіки.",
        "cs": "Poskytujeme vícejazyčnou administrativní podporu zaměstnavatelům, personálním agenturám a HR oddělením, která pracují se zahraničními zaměstnanci v celé České republice.",
        "en": "We provide multilingual administrative support to employers, recruitment agencies and HR departments working with foreign employees across the whole Czech Republic."
      },
      "b2bNote": {
        "hr": "Za veći broj zaposlenika, redovitu administrativnu podršku i dugoročnu suradnju izrađujemo individualne poslovne ponude.",
        "sr": "Za veći broj zaposlenih, redovnu administrativnu podršku i dugoročnu saradnju izrađujemo individualne poslovne ponude.",
        "bs": "Za veći broj zaposlenika, redovitu administrativnu podršku i dugoročnu suradnju izrađujemo individualne poslovne ponude.",
        "mk": "За поголем број вработени, редовна административна поддршка и долгорочна соработка изготвуваме индивидуални деловни понуди.",
        "ro": "Pentru un număr mai mare de angajați, suport administrativ regulat și colaborare pe termen lung pregătim oferte de afaceri individuale.",
        "uk": "Для більшої кількості працівників, регулярної адміністративної підтримки та довгострокової співпраці ми готуємо індивідуальні ділові пропозиції.",
        "cs": "Pro větší počet zaměstnanců, pravidelnou administrativní podporu a dlouhodobou spolupráci připravujeme individuální firemní nabídky.",
        "en": "For larger numbers of employees, regular administrative support and long-term cooperation we prepare individual business quotes."
      },
      "b2bDisclaimer": {
        "hr": "Usluge ne uključuju posredovanje pri zapošljavanju, ustupanje radnika ili regulirano pravno zastupanje.",
        "sr": "Usluge ne uključuju posredovanje pri zapošljavanju, ustupanje radnika ili regulisano pravno zastupanje.",
        "bs": "Usluge ne uključuju posredovanje pri zapošljavanju, ustupanje radnika ili regulirano pravno zastupanje.",
        "mk": "Услугите не вклучуваат посредување при вработување, отстапување на работници или регулирано правно застапување.",
        "ro": "Serviciile nu includ intermedierea angajării, punerea la dispoziție de personal sau reprezentarea juridică reglementată.",
        "uk": "Послуги не включають посередництво у працевлаштуванні, надання працівників в оренду чи регульоване юридичне представництво.",
        "cs": "Služby nezahrnují zprostředkování zaměstnání, agenturní zaměstnávání (pronájem pracovníků) ani regulované právní zastoupení.",
        "en": "The services do not include employment intermediation, agency work (hiring out workers) or regulated legal representation."
      },
      "termsTitle": {
        "hr": "Opći uvjeti cjenika",
        "sr": "Opšti uslovi cenika",
        "bs": "Opći uvjeti cjenika",
        "mk": "Општи услови на ценовникот",
        "ro": "Condiții generale ale listei de prețuri",
        "uk": "Загальні умови прайс-листа",
        "cs": "Obecné podmínky ceníku",
        "en": "General price list terms"
      },
      "terms": [
        {
          "hr": "Sve navedene cijene predstavljaju početne cijene administrativnih usluga.",
          "sr": "Sve navedene cene predstavljaju početne cene administrativnih usluga.",
          "bs": "Sve navedene cijene predstavljaju početne cijene administrativnih usluga.",
          "mk": "Сите наведени цени се почетни цени на административните услуги.",
          "ro": "Toate prețurile indicate sunt prețuri de pornire pentru servicii administrative.",
          "uk": "Усі зазначені ціни є початковими цінами адміністративних послуг.",
          "cs": "Všechny uvedené ceny jsou výchozí ceny administrativních služeb.",
          "en": "All prices shown are starting prices for administrative services."
        },
        {
          "hr": "Prvo informativno objašnjenje je besplatno (od koga je dopis, što se traži, rok ako je naveden).",
          "sr": "Prvo informativno objašnjenje je besplatno (od koga je pismo, šta se traži, rok ako je naveden).",
          "bs": "Prvo informativno objašnjenje je besplatno (od koga je pismo, šta se traži, rok ako je naveden).",
          "mk": "Првото информативно објаснување е бесплатно (од кого е писмото, што се бара, рокот ако е наведен).",
          "ro": "Prima explicație informativă este gratuită (de la cine este scrisoarea, ce se cere, termenul dacă este menționat).",
          "uk": "Перше інформаційне пояснення безкоштовне (від кого лист, що вимагається, строк, якщо вказано).",
          "cs": "První informativní vysvětlení je zdarma (kdo dopis poslal, co se požaduje, lhůta, pokud je uvedena).",
          "en": "The first informational explanation is free (who sent the letter, what is requested, the deadline if stated)."
        },
        {
          "hr": "Konačna cijena ovisi o složenosti slučaja, opsegu posla i potrebnoj dokumentaciji.",
          "sr": "Konačna cena zavisi od složenosti slučaja, opsegu posla i potrebnoj dokumentaciji.",
          "bs": "Konačna cijena ovisi o složenosti slučaja, opsegu posla i potrebnoj dokumentaciji.",
          "mk": "Конечната цена зависи од сложеноста на случајот, обемот на работа и потребната документација.",
          "ro": "Prețul final depinde de complexitatea cazului, de volumul de muncă și de documentele necesare.",
          "uk": "Остаточна ціна залежить від складності випадку, обсягу роботи та потрібних документів.",
          "cs": "Konečná cena závisí na složitosti případu, rozsahu práce a potřebných dokumentech.",
          "en": "The final price depends on the complexity of the case, the scope of work and the documents required."
        },
        {
          "hr": "Državne pristojbe, putni troškovi, ovjereni prijevodi, ovjere i usluge vanjskih stručnjaka nisu uključeni, osim ako je izričito navedeno.",
          "sr": "Državne takse, putni troškovi, overeni prevodi, overe i usluge spoljnih stručnjaka nisu uključeni, osim ako je izričito navedeno.",
          "bs": "Državne takse, putni troškovi, ovjereni prijevodi, ovjere i usluge vanjskih stručnjaka nisu uključeni, osim ako je izričito navedeno.",
          "mk": "Државните такси, патните трошоци, заверените преводи, заверките и услугите на надворешни стручњаци не се вклучени, освен ако не е изрично наведено.",
          "ro": "Taxele de stat, costurile de transport, traducerile autorizate, legalizările și serviciile experților externi nu sunt incluse, cu excepția cazurilor menționate explicit.",
          "uk": "Державні збори, транспортні витрати, завірені переклади, засвідчення та послуги зовнішніх фахівців не включені, якщо прямо не зазначено інше.",
          "cs": "Správní poplatky, cestovní náklady, úřední překlady, ověření a služby externích odborníků nejsou zahrnuty, pokud není výslovně uvedeno jinak.",
          "en": "State fees, travel costs, certified translations, certifications and external experts' services are not included unless stated explicitly."
        },
        {
          "hr": "Konačna ponuda dogovara se prije početka pružanja naplatne usluge.",
          "sr": "Konačna ponuda dogovara se pre početka pružanja usluge koja se naplaćuje.",
          "bs": "Konačna ponuda dogovara se prije početka pružanja naplatne usluge.",
          "mk": "Конечната понуда се договора пред почетокот на давањето на услугата што се наплатува.",
          "ro": "Oferta finală se stabilește înainte de începerea prestării serviciului contra cost.",
          "uk": "Остаточну пропозицію узгоджують до початку надання платної послуги.",
          "cs": "Konečná nabídka se dohodne před zahájením placené služby.",
          "en": "The final quote is agreed before a paid service begins."
        },
        {
          "hr": "Službeni državni obrasci dostupni su besplatno. Naplaćuje se administrativni rad, a ne pristup obrascima ili državnim terminima.",
          "sr": "Službeni državni obrasci dostupni su besplatno. Naplaćuje se administrativni rad, a ne pristup obrascima ili državnim terminima.",
          "bs": "Službeni državni obrasci dostupni su besplatno. Naplaćuje se administrativni rad, a ne pristup obrascima ili državnim terminima.",
          "mk": "Официјалните државни обрасци се достапни бесплатно. Се наплатува административната работа, а не пристапот до обрасците или државните термини.",
          "ro": "Formularele oficiale de stat sunt disponibile gratuit. Se taxează munca administrativă, nu accesul la formulare sau la programările oficiale.",
          "uk": "Офіційні державні форми доступні безкоштовно. Ми беремо плату за адміністративну роботу, а не за доступ до форм чи державних записів.",
          "cs": "Oficiální státní formuláře jsou dostupné zdarma. Účtujeme administrativní práci, nikoli přístup k formulářům nebo státním termínům.",
          "en": "Official state forms are available free of charge. We charge for administrative work, not for access to forms or state appointments."
        },
        {
          "hr": "Balkanis ne izdaje vize i boravišne dozvole niti jamči pozitivan ishod postupka.",
          "sr": "Balkanis ne izdaje vize i boravišne dozvole niti jamči pozitivan ishod postupka.",
          "bs": "Balkanis ne izdaje vize i boravišne dozvole niti jamči pozitivan ishod postupka.",
          "mk": "Balkanis не издава визи и боравишни дозволи ниту гарантира позитивен исход на постапката.",
          "ro": "Balkanis nu eliberează vize sau permise de ședere și nu garantează un rezultat pozitiv al procedurii.",
          "uk": "Balkanis не видає візи й дозволи на проживання та не гарантує позитивного результату процедури.",
          "cs": "Balkanis nevydává víza ani povolení k pobytu a nezaručuje kladný výsledek žádného řízení.",
          "en": "Balkanis does not issue visas or residence permits and does not guarantee a positive outcome of any procedure."
        },
        {
          "hr": "Regulirano pravno savjetovanje i zastupanje prepušta se ovlaštenim odvjetnicima.",
          "sr": "Regulisano pravno savetovanje i zastupanje prepušta se ovlašćenim advokatima.",
          "bs": "Regulirano pravno savjetovanje i zastupanje prepušta se ovlaštenim odvjetnicima.",
          "mk": "Регулираното правно советување и застапување им се препушта на овластени адвокати.",
          "ro": "Consultanța și reprezentarea juridică reglementată sunt lăsate avocaților autorizați.",
          "uk": "Регульоване юридичне консультування та представництво залишається за уповноваженими адвокатами.",
          "cs": "Regulované právní poradenství a zastupování ponecháváme oprávněným advokátům.",
          "en": "Regulated legal advice and representation is left to authorised lawyers."
        },
        {
          "hr": "Ne procjenjujemo ispunjavate li zakonske uvjete niti biramo vrstu boravka umjesto vas; za to postoje ovlašteni stručnjaci.",
          "sr": "Ne procenjujemo da li ispunjavate zakonske uslove niti biramo vrstu boravka umesto vas; za to postoje ovlašćeni stručnjaci.",
          "bs": "Ne procjenjujemo ispunjavate li zakonske uvjete niti biramo vrstu boravka umjesto vas; za to postoje ovlašteni stručnjaci.",
          "mk": "Не проценуваме дали ги исполнувате законските услови ниту избираме вид престој наместо вас; за тоа постојат овластени стручњаци.",
          "ro": "Nu evaluăm dacă îndepliniți condițiile legale și nu alegem tipul de ședere în locul dumneavoastră; pentru aceasta există specialiști autorizați.",
          "uk": "Ми не оцінюємо, чи виконуєте ви законні умови, і не обираємо вид перебування замість вас; для цього є уповноважені фахівці.",
          "cs": "Neposuzujeme, zda splňujete zákonné podmínky, ani za vás nevybíráme druh pobytu; k tomu jsou oprávnění odborníci.",
          "en": "We do not assess whether you meet the legal conditions and do not choose the type of residence for you; authorised specialists exist for that."
        }
      ],
      "draft": {
        "hr": "Nacrt – prije javnog lansiranja potrebna je pravna provjera ponuđenih usluga.",
        "sr": "Nacrt – pre javnog pokretanja potrebna je pravna provera ponuđenih usluga.",
        "bs": "Nacrt – prije javnog lansiranja potrebna je pravna provjera ponuđenih usluga.",
        "mk": "Нацрт – пред јавното лансирање потребна е правна проверка на понудените услуги.",
        "ro": "Proiect – serviciile oferite necesită verificare juridică înainte de lansarea publică.",
        "uk": "Чернетка – перед публічним запуском потрібна юридична перевірка запропонованих послуг.",
        "cs": "Návrh – před veřejným spuštěním je nutná právní kontrola nabízených služeb.",
        "en": "Draft – the services offered need a legal review before public launch."
      }
    }
  }

  // Helpers shared by the page and the tests.
  const C = catalog;
  const pick = (map, lang) => (map && (map[lang] || map.hr)) || '';
  function amount(value, lang) {
    const sep = C.format.thousands[lang] || '.';
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  }
  C.priceText = function (price, lang) {
    if (!price) return '';
    if (price.type === 'free') return pick(C.format.free, lang);
    if (price.type === 'quote') return pick(C.format.quote[price.quote], lang);
    let text = pick(C.format.from, lang) + ' ' + amount(price.amount, lang) + ' Kč';
    if (price.unit) text += pick(C.format.unit[price.unit], lang);
    if (price.plus) text += ' ' + pick(C.format.plus[price.plus], lang);
    return text;
  };
  C.text = (key, lang) => pick(C.ui[key], lang);
  C.name = (service, lang) => pick(service.name, lang);
  C.find = id => C.services.find(service => service.id === id) || null;
  C.inCategory = id => C.services.filter(service => service.categories.includes(id));

  if (typeof module === 'object' && module.exports) module.exports = catalog; else root.SERVICE_CATALOG = catalog;
})(typeof window !== 'undefined' ? window : globalThis);
