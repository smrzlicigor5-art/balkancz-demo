// Balkanis – javni podaci o pružatelju usluge, partnerima i cijenama (SITE).
// Ovu datoteku učitavaju i stranica (window.SITE) i poslužitelj (require), pa se cijena
// narudžbe uvijek računa na poslužitelju iz istih podataka koje korisnik vidi.
// Prazna polja se na stranici ne prikazuju. Upisuj samo potvrđene podatke.
(function (root) {
  const SITE = {
    brand: 'Balkanis',
    brandMark: ['Balkanis', ''], // logo u zaglavlju i podnožju: [obični dio, istaknuti dio]. Za jednodijelno ime: ['NovoIme', ''].

    // Uključivanje i isključivanje dijelova stranice.
    // chat: AI chat (ikona, prozor, poveznice i /api/chat). Isključen dok se ne odluči drukčije.
    features: { chat: false },

    // Verzije tekstova privola (zapisuju se u tablicu consents). Promjena teksta u sučelju traži novu verziju i novi hash (provjerava tests/consent.test.js).
    consents: { special_category: { version: '2026-12-15.1', textHash: '9636b33ff31bfd16344951532fde83bc2fb788bc9db761df3b36db4d7afaefdf' } },

    // Kontakt u sekciji „Trebaš konkretnu pomoć u Češkoj?" i u footeru koristi polja email, phone i whatsapp ispod.
    // Prazna polja se ne prikazuju; upisuj samo stvarne podatke.

    // Pružatelj usluge
    name: '',            // ime i prezime ili naziv obrta/tvrtke
    photo: '',           // npr. '/img/vlasnik.jpg'
    about: { exyu: '', ro: '' }, // kratki opis u prvom licu
    ico: '',             // IČO
    city: '',
    address: '',         // poslovna adresa
    email: 'nemamposla@protonmail.com', // demo kontakt
    phone: '',           // telefon
    whatsapp: '',        // broj za WhatsApp, npr. '+420 777 000 000'
    domain: '',          // npr. 'balkancz.cz'

    // Rok čuvanja dokumenata: jedan tekst po jeziku. Ključevi: hr, sr, bs, mk, ro, uk, cs, en; skraćeno 'exyu' vrijedi za hr/sr/bs/mk.
    // Primjer: { exyu: 'Dokumente brišemo 90 dana nakon zatvaranja upita ili narudžbe.', ro: '...', uk: '...', cs: '...', en: '...' }
    // Prazan jezik na javnoj stranici prikazuje oznaku da će rok biti naveden prije lansiranja.
    retention: { exyu: '', ro: '', uk: '', cs: '', en: '' },
    // Rok (u danima) nakon kojeg se zatvoreni upiti i isporučene narudžbe pojavljuju u izvješću o čuvanju. null = isključeno.
    retentionDays: null,

    // Potvrđeni partneri. Usluga partnera prikazuje se tek kada je ovdje upisan partner s tom uslugom.
    // Primjer: { id: 'p1', name: 'Ime partnera', services: ['payroll_check'], exyu: { desc: '...' }, ro: { desc: '...' }, price: 'od 900 Kč' }
    // Usluge partnera: 'payroll_check' (stručna provjera obračuna plaće), 'contract_legal' (pravna procjena ugovora).
    partners: [],

    // Real, consented expert profiles only. Schema: { id, name, spec, bio, languages, verified, photo }.
    // spec/bio: string or language map (hr, sr, bs, mk, ro, uk, en). verified must be true to show badge.
    experts: [],

    // Plaćena objašnjenja dokumenata. `price` = stvarna cijena u Kč (upisuje se nakon potvrde).
    // Dok je `price` null, koristi se `demoPrice` i stranica ga označava kao fiktivnu cijenu.
    services: {
      payslip: { demoPrice: 299, price: null },
      contract: { demoPrice: 499, price: null }
    },

    // Fiktivni iznosi ostalih usluga, samo za test prikaza. Nisu cjenik ni ponuda.
    demoPrices: [
      { id: 'reply', exyu: 'Prijevod tvog odgovora na češki', sr: 'Prevod tvog odgovora na češki', bs: 'Prijevod tvog odgovora na češki', mk: 'Превод на твојот одговор на чешки', ro: 'Traducerea răspunsului tău în cehă', uk: 'Переклад твоєї відповіді чеською', cs: 'Překlad vaší odpovědi do češtiny', en: 'Translation of your reply into Czech', price: '250–400 Kč' },
      { id: 'translation', exyu: 'Neovjereni prijevod', sr: 'Neovereni prevod', bs: 'Neovjereni prijevod', mk: 'Незаверен превод', ro: 'Traducere neautorizată', uk: 'Незавірений переклад', cs: 'Neověřený překlad', en: 'Uncertified translation', price: '250–600 Kč' },
      { id: 'admin', exyu: 'Administrativna pomoć', sr: 'Administrativna pomoć', bs: 'Administrativna pomoć', mk: 'Административна помош', ro: 'Ajutor administrativ', uk: 'Адміністративна допомога', cs: 'Administrativní pomoc', en: 'Administrative help', price: '400–800 Kč' },
      { id: 'osvc', exyu: 'Administrativna pomoć pri prijavi OSVČ', sr: 'Administrativna pomoć pri prijavi OSVČ', bs: 'Administrativna pomoć pri prijavi OSVČ', mk: 'Административна помош при пријава на OSVČ', ro: 'Ajutor administrativ la înregistrarea ca OSVČ', uk: 'Адміністративна допомога з реєстрацією OSVČ', cs: 'Administrativní pomoc při přihlášení OSVČ', en: 'Administrative help registering as OSVČ', price: '800–1.500 Kč' }
    ],

    // Stvarne cijene ostalih usluga (nakon potvrde). Kad ih ima, zamjenjuju demoPrices.
    // Primjer: { id: 'reply', exyu: 'Priprema odgovora na češkom', ro: '...', price: 'od 300 Kč' }
    prices: []
  };

  if (typeof module === 'object' && module.exports) module.exports = SITE;
  else root.SITE = SITE;
})(typeof window !== 'undefined' ? window : globalThis);
