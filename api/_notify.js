const { normalizeLanguage } = require('./_lang');

// Notifications. Failures never undo a saved case or order: they are logged without content.

const TEXT = {
  // Romanian: native-speaker review required.
  reply: {
    exyu: ref => ({ subject: `BalkanCZ – Odgovor na upit ${ref}`, text: `BalkanCZ – Odgovor na tvoj upit ${ref}.\n\nOdgovor je spreman u tvom BalkanCZ računu. (Moj račun → Moji upiti).` }),
    sr: ref => ({ subject: `BalkanCZ – Odgovor na upit ${ref}`, text: `BalkanCZ – Odgovor na tvoj upit ${ref}.\n\nOdgovor je spreman na tvom BalkanCZ nalogu. (Moj nalog → Moji upiti).` }),
    bs: ref => ({ subject: `BalkanCZ – Odgovor na upit ${ref}`, text: `BalkanCZ – Odgovor na tvoj upit ${ref}.\n\nOdgovor je spreman u tvom BalkanCZ računu. (Moj račun → Moji upiti).` }),
    mk: ref => ({ subject: `BalkanCZ – Одговор на барањето ${ref}`, text: `BalkanCZ – Одговорот на твоето барање ${ref}.\n\nОдговорот е достапен во твојот BalkanCZ профил. (Мој профил → Мои барања).` }),
    ro: ref => ({ subject: `BalkanCZ – Răspuns la cerere ${ref}`, text: `BalkanCZ – Răspunsul la cererea ta ${ref}.\n\nRăspunsul este disponibil în contul tău BalkanCZ. (Contul meu → Cererile mele).` }),
    uk: ref => ({ subject: `BalkanCZ – Відповідь на запит ${ref}`, text: `BalkanCZ – Відповідь на твій запит ${ref}.\n\nВідповідь доступна у твоєму обліковому записі BalkanCZ. (Мій обліковий запис → Мої запити).` }),
    cs: ref => ({ subject: `BalkanCZ – Odpověď na dotaz ${ref}`, text: `BalkanCZ – Odpověď na váš dotaz ${ref}.\n\nOdpověď je připravena ve vašem účtu BalkanCZ (Můj účet → Moje dotazy).` }),
    en: ref => ({ subject: `BalkanCZ – Reply to request ${ref}`, text: `BalkanCZ – Reply to your request ${ref}.\n\nYour reply is available in your BalkanCZ account. (My account → My requests).` })
  },
  case: {
    exyu: ref => ({
      subject: `BalkanCZ – zaprimili smo upit ${ref}`,
      text: `Pozdrav,\n\nzaprimili smo tvoj upit s brojem ${ref}. Pregledat ćemo ga i javiti ti se na e-mail ili WhatsApp.\n\nPrva procjena dopisa od ureda je besplatna. Za dodatnu pomoć prvo dobiješ opseg posla i cijenu.\n\nBalkanCZ`
    }),
    ro: ref => ({
      subject: `BalkanCZ – am primit cererea ${ref}`,
      text: `Bună ziua,\n\nam primit cererea ta cu numărul ${ref}. O vom verifica și te vom contacta pe e-mail sau WhatsApp.\n\nPrima evaluare a scrisorii de la o instituție este gratuită. Pentru ajutor suplimentar primești mai întâi volumul lucrării și prețul.\n\nBalkanCZ`
    }),
    sr: ref => ({
      subject: `BalkanCZ – primili smo upit ${ref}`,
      text: `Pozdrav,\n\nprimili smo tvoj upit sa brojem ${ref}. Pregledaćemo ga i javiti ti se na e-mail ili WhatsApp.\n\nPrva procena pisma od kancelarije je besplatna. Za dodatnu pomoć prvo dobijaš obim posla i cenu.\n\nBalkanCZ`
    }),
    bs: ref => ({
      subject: `BalkanCZ – primili smo upit ${ref}`,
      text: `Pozdrav,\n\nprimili smo tvoj upit s brojem ${ref}. Pregledat ćemo ga i javiti ti se na e-mail ili WhatsApp.\n\nPrva procjena pisma od ureda je besplatna. Za dodatnu pomoć prvo dobiješ obim posla i cijenu.\n\nBalkanCZ`
    }),
    mk: ref => ({
      subject: `BalkanCZ – го примивме барањето ${ref}`,
      text: `Здраво,\n\nго примивме твоето барање со број ${ref}. Ќе го прегледаме и ќе ти се јавиме по е-пошта или WhatsApp.\n\nПрвата проценка на писмо од канцеларија е бесплатна. За дополнителна помош прво добиваш обем на работата и цена.\n\nBalkanCZ`
    }),
    uk: ref => ({
      subject: `BalkanCZ – ми отримали запит ${ref}`,
      text: `Вітаємо,\n\nми отримали твій запит із номером ${ref}. Ми його переглянемо і зв'яжемося з тобою через e-mail або WhatsApp.\n\nПерша оцінка листа від установи безкоштовна. Для додаткової допомоги ти спершу отримаєш обсяг роботи й ціну.\n\nBalkanCZ`
    }),
    cs: ref => ({
      subject: `BalkanCZ – přijali jsme váš dotaz ${ref}`,
      text: `Dobrý den,\n\npřijali jsme váš dotaz s číslem ${ref}. Posoudíme ho a ozveme se vám e-mailem nebo přes WhatsApp.\n\nPrvní posouzení dopisu od úřadu je zdarma. U další pomoci nejprve dostanete rozsah práce a cenu.\n\nBalkanCZ`
    }),
    en: ref => ({
      subject: `BalkanCZ – we received your request ${ref}`,
      text: `Hello,\n\nwe received your request number ${ref}. We will review it and get back to you by email or WhatsApp.\n\nThe first review of a letter from an authority is free. For additional help you first get the scope of the work and the price.\n\nBalkanCZ`
    })
  },
  order: {
    exyu: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – narudžba ${ref} je potvrđena`,
      text: `Pozdrav,\n\ntvoja narudžba s brojem ${ref} je potvrđena${demo ? ' (demo način rada, ništa nije naplaćeno)' : ''}. Objašnjenje ćeš pronaći u svom korisničkom računu na BalkanCZ-u kad bude gotovo.\n\nBalkanCZ`
    }),
    ro: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – comanda ${ref} este confirmată`,
      text: `Bună ziua,\n\ncomanda ta cu numărul ${ref} este confirmată${demo ? ' (mod demo, nu s-a încasat nimic)' : ''}. Explicația o vei găsi în contul tău BalkanCZ când este gata.\n\nBalkanCZ`
    }),
    sr: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – porudžbina ${ref} je potvrđena`,
      text: `Pozdrav,\n\ntvoja porudžbina sa brojem ${ref} je potvrđena${demo ? ' (demo režim, ništa nije naplaćeno)' : ''}. Objašnjenje ćeš pronaći na svom nalogu na BalkanCZ kada bude gotovo.\n\nBalkanCZ`
    }),
    bs: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – narudžba ${ref} je potvrđena`,
      text: `Pozdrav,\n\ntvoja narudžba s brojem ${ref} je potvrđena${demo ? ' (demo način rada, ništa nije naplaćeno)' : ''}. Objašnjenje ćeš pronaći u svom računu na BalkanCZ-u kada bude gotovo.\n\nBalkanCZ`
    }),
    mk: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – нарачката ${ref} е потврдена`,
      text: `Здраво,\n\nтвојата нарачка со број ${ref} е потврдена${demo ? ' (демо режим, ништо не е наплатено)' : ''}. Објаснувањето ќе го најдеш во својот профил на BalkanCZ кога ќе биде готово.\n\nBalkanCZ`
    }),
    uk: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – замовлення ${ref} підтверджено`,
      text: `Вітаємо,\n\nтвоє замовлення з номером ${ref} підтверджено${demo ? ' (демо-режим, нічого не стягнуто)' : ''}. Пояснення з'явиться у твоєму обліковому записі BalkanCZ, коли буде готове.\n\nBalkanCZ`
    }),
    cs: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – objednávka ${ref} je potvrzena`,
      text: `Dobrý den,\n\nvaše objednávka s číslem ${ref} je potvrzena${demo ? ' (ukázkový režim, nic nebylo účtováno)' : ''}. Vysvětlení najdete ve svém účtu BalkanCZ, jakmile bude hotovo.\n\nBalkanCZ`
    }),
    en: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – order ${ref} confirmed`,
      text: `Hello,\n\nyour order number ${ref} is confirmed${demo ? ' (demo mode, nothing was charged)' : ''}. You will find the explanation in your BalkanCZ account when it is ready.\n\nBalkanCZ`
    })
  },
  delivered: {
    exyu: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – objašnjenje za narudžbu ${ref} je spremno`,
      text: `Pozdrav,\n\nobjašnjenje za tvoju narudžbu ${ref} je spremno. Pronaći ćeš ga u svom računu na BalkanCZ-u (Moj račun → Moje narudžbe).\n\nBalkanCZ`
    }),
    ro: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – explicația pentru comanda ${ref} este gata`,
      text: `Bună ziua,\n\nexplicația pentru comanda ta ${ref} este gata. O găsești în contul tău BalkanCZ (Contul meu → Comenzile mele).\n\nBalkanCZ`
    }),
    sr: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – objašnjenje za porudžbinu ${ref} je spremno`,
      text: `Pozdrav,\n\nobjašnjenje za tvoju porudžbinu ${ref} je spremno. Naći ćeš ga na svom nalogu na BalkanCZ (Moj nalog → Moje porudžbine).\n\nBalkanCZ`
    }),
    bs: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – objašnjenje za narudžbu ${ref} je spremno`,
      text: `Pozdrav,\n\nobjašnjenje za tvoju narudžbu ${ref} je spremno. Naći ćeš ga u svom računu na BalkanCZ-u (Moj račun → Moje narudžbe).\n\nBalkanCZ`
    }),
    mk: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – објаснувањето за нарачката ${ref} е готово`,
      text: `Здраво,\n\nобјаснувањето за твојата нарачка ${ref} е готово. Ќе го најдеш во својот профил на BalkanCZ (Мој профил → Мои нарачки).\n\nBalkanCZ`
    }),
    uk: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – пояснення до замовлення ${ref} готове`,
      text: `Вітаємо,\n\nпояснення до твого замовлення ${ref} готове. Воно у твоєму обліковому записі BalkanCZ (Мій обліковий запис → Мої замовлення).\n\nBalkanCZ`
    }),
    cs: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – vysvětlení k objednávce ${ref} je hotovo`,
      text: `Dobrý den,\n\nvysvětlení k vaší objednávce ${ref} je hotovo. Najdete ho ve svém účtu BalkanCZ (Můj účet → Moje objednávky).\n\nBalkanCZ`
    }),
    en: (ref, demo) => ({
      subject: `${demo ? '[DEMO] ' : ''}BalkanCZ – the explanation for order ${ref} is ready`,
      text: `Hello,\n\nthe explanation for your order ${ref} is ready. You will find it in your BalkanCZ account (My account → My orders).\n\nBalkanCZ`
    })
  },
  // Data requests (GDPR). Only the reference; never personal data. Review needed by native speakers for mk, ro, uk.
  delete_requested: {
    exyu: ref => ({ subject: `BalkanCZ – zahtjev za brisanje računa ${ref}`, text: `Zaprimili smo zahtjev za brisanje tvog BalkanCZ računa (broj ${ref}).\n\nBrisanje obavljamo najkasnije u roku od 30 dana. Dok zahtjev čeka, možeš ga otkazati u računu (Moj račun → Moji podaci).\n\nAko zahtjev nisi poslao/la ti, odmah promijeni lozinku i otkaži zahtjev u računu.` }),
    sr: ref => ({ subject: `BalkanCZ – zahtev za brisanje naloga ${ref}`, text: `Primili smo zahtev za brisanje tvog BalkanCZ naloga (broj ${ref}).\n\nBrisanje obavljamo najkasnije u roku od 30 dana. Dok zahtev čeka, možeš ga otkazati u nalogu (Moj nalog → Moji podaci).\n\nAko zahtev nisi poslao/la ti, odmah promeni lozinku i otkaži zahtev u nalogu.` }),
    bs: ref => ({ subject: `BalkanCZ – zahtjev za brisanje računa ${ref}`, text: `Primili smo zahtjev za brisanje tvog BalkanCZ računa (broj ${ref}).\n\nBrisanje obavljamo najkasnije u roku od 30 dana. Dok zahtjev čeka, možeš ga otkazati u računu (Moj račun → Moji podaci).\n\nAko zahtjev nisi poslao/la ti, odmah promijeni lozinku i otkaži zahtjev u računu.` }),
    mk: ref => ({ subject: `BalkanCZ – барање за бришење на сметка ${ref}`, text: `Го примивме барањето за бришење на твојата BalkanCZ сметка (број ${ref}).\n\nБришењето го извршуваме најдоцна во рок од 30 дена. Додека барањето чека, можеш да го откажеш во сметката (Мојата сметка → Моите податоци).\n\nАко барањето не си го испратил/а ти, веднаш смени ја лозинката и откажи го барањето во сметката.` }),
    ro: ref => ({ subject: `BalkanCZ – cerere de ștergere a contului ${ref}`, text: `Am primit cererea de ștergere a contului tău BalkanCZ (număr ${ref}).\n\nȘtergerea se face cel târziu în 30 de zile. Cât timp cererea este în așteptare, o poți anula în cont (Contul meu → Datele mele).\n\nDacă nu ai trimis tu cererea, schimbă imediat parola și anulează cererea în cont.` }),
    uk: ref => ({ subject: `BalkanCZ – запит на видалення облікового запису ${ref}`, text: `Ми отримали запит на видалення твого облікового запису BalkanCZ (номер ${ref}).\n\nВидалення виконуємо не пізніше ніж за 30 днів. Поки запит очікує, ти можеш скасувати його в обліковому записі (Мій обліковий запис → Мої дані).\n\nЯкщо запит надсилав не ти, негайно зміни пароль і скасуй запит в обліковому записі.` }),
    cs: ref => ({ subject: `BalkanCZ – žádost o smazání účtu ${ref}`, text: `Přijali jsme žádost o smazání vašeho účtu BalkanCZ (číslo ${ref}).\n\nSmazání provedeme nejpozději do 30 dnů. Dokud žádost čeká, můžete ji zrušit ve svém účtu (Můj účet → Moje údaje).\n\nPokud jste žádost neposlali vy, ihned změňte heslo a zrušte žádost v účtu.` }),
    en: ref => ({ subject: `BalkanCZ – account deletion request ${ref}`, text: `We received a request to delete your BalkanCZ account (reference ${ref}).\n\nWe complete deletions within 30 days. While the request is pending you can cancel it in your account (My account → My data).\n\nIf you did not send this request, change your password now and cancel the request in your account.` })
  },
  delete_done: {
    exyu: ref => ({ subject: `BalkanCZ – račun je obrisan ${ref}`, text: `Tvoj BalkanCZ račun i povezani upiti, odgovori i dokumenti obrisani su (zahtjev ${ref}).\n\nZakonski obvezne računovodstvene podatke o plaćenim narudžbama, ako postoje, čuvamo u minimalnom obliku bez tvojih osobnih podataka.` }),
    sr: ref => ({ subject: `BalkanCZ – nalog je obrisan ${ref}`, text: `Tvoj BalkanCZ nalog i povezani upiti, odgovori i dokumenti obrisani su (zahtev ${ref}).\n\nZakonski obavezne računovodstvene podatke o plaćenim porudžbinama, ako postoje, čuvamo u minimalnom obliku bez tvojih ličnih podataka.` }),
    bs: ref => ({ subject: `BalkanCZ – račun je obrisan ${ref}`, text: `Tvoj BalkanCZ račun i povezani upiti, odgovori i dokumenti obrisani su (zahtjev ${ref}).\n\nZakonski obavezne računovodstvene podatke o plaćenim narudžbama, ako postoje, čuvamo u minimalnom obliku bez tvojih ličnih podataka.` }),
    mk: ref => ({ subject: `BalkanCZ – сметката е избришана ${ref}`, text: `Твојата BalkanCZ сметка и поврзаните барања, одговори и документи се избришани (барање ${ref}).\n\nЗаконски задолжителните сметководствени податоци за платените нарачки, ако постојат, ги чуваме во минимален облик без твоите лични податоци.` }),
    ro: ref => ({ subject: `BalkanCZ – contul a fost șters ${ref}`, text: `Contul tău BalkanCZ și cererile, răspunsurile și documentele asociate au fost șterse (cererea ${ref}).\n\nDatele contabile obligatorii legal pentru comenzile plătite, dacă există, le păstrăm în formă minimă, fără datele tale personale.` }),
    uk: ref => ({ subject: `BalkanCZ – обліковий запис видалено ${ref}`, text: `Твій обліковий запис BalkanCZ та пов'язані запити, відповіді й документи видалено (запит ${ref}).\n\nОбов'язкові за законом бухгалтерські дані про оплачені замовлення, якщо вони є, ми зберігаємо в мінімальному вигляді без твоїх персональних даних.` }),
    cs: ref => ({ subject: `BalkanCZ – účet byl smazán ${ref}`, text: `Váš účet BalkanCZ a související dotazy, odpovědi a dokumenty byly smazány (žádost ${ref}).\n\nÚčetní údaje o placených objednávkách, které ukládá zákon, pokud existují, uchováváme v minimální podobě bez vašich osobních údajů.` }),
    en: ref => ({ subject: `BalkanCZ – account deleted ${ref}`, text: `Your BalkanCZ account and the related requests, replies and documents have been deleted (reference ${ref}).\n\nAccounting records of paid orders that the law requires us to keep, if any, are retained in minimal form without your personal data.` })
  }
};

// Optional e-mail via Resend. Sent only when RESEND_API_KEY and MAIL_FROM are set.
// Contains the reference number only: never the description or the document.
async function sendMail(to, kind, ref, language, demo = false) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from || !to) return false;
  const code = normalizeLanguage(language);
  const template = TEXT[kind]?.[code === 'hr' ? 'exyu' : code];
  if (!template) return false;
  const { subject, text } = template(ref, demo);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, text })
    });
    if (!response.ok) {
      console.error('notify: e-mail failed', kind, response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error('notify: e-mail error', kind, error?.name || 'unknown');
    return false;
  }
}

async function notifyTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: String(text).slice(0, 3900), disable_web_page_preview: true })
    });
    if (!response.ok) console.error('notify: telegram failed', response.status);
    return response.ok;
  } catch (error) {
    console.error('notify: telegram error', error?.name || 'unknown');
    return false;
  }
}

module.exports = { sendMail, notifyTelegram };
