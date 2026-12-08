// Notifications (Resend e-mail and optional Telegram). Failures never undo a saved case or order.
// E-mails contain only reference numbers and status, never descriptions or documents.
//
// Delivery mode (MAIL_MODE):
//   'test' (default outside Vercel production): every e-mail goes ONLY to MAIL_TEST_RECIPIENT.
//          Without MAIL_TEST_RECIPIENT nothing is sent. This respects the Resend rule that the
//          shared sender onboarding@resend.dev may deliver only to the account owner's address.
//   'live' (default in Vercel production): sends to the real recipient. Requires a verified
//          domain in Resend and MAIL_FROM on that domain (e.g. BalkanCZ <noreply@balkancz.eu>).
const { normalizeLanguage } = require('./_lang');

const L = (sr, bs, hr, mk, ro, uk, en) => ({ sr, bs, hr, mk, ro, uk, en });

const GREETING = L('Pozdrav,', 'Pozdrav,', 'Pozdrav,', 'Здраво,', 'Bună ziua,', 'Вітаємо,', 'Hello,');
const SIGN = L('Tim BalkanCZ', 'Tim BalkanCZ', 'Tim BalkanCZ', 'Тимот на BalkanCZ', 'Echipa BalkanCZ', 'Команда BalkanCZ', 'The BalkanCZ team');
const FOOTER = L(
  'Ovu poruku si dobio jer koristiš BalkanCZ. Ne odgovaraj na nju; piši nam preko svog naloga.',
  'Ovu poruku si dobio jer koristiš BalkanCZ. Ne odgovaraj na nju; piši nam preko svog računa.',
  'Ovu poruku si dobio jer koristiš BalkanCZ. Ne odgovaraj na nju; piši nam preko svog računa.',
  'Оваа порака ја доби затоа што користиш BalkanCZ. Не одговарај на неа; пиши ни преку својот профил.',
  'Ai primit acest mesaj pentru că folosești BalkanCZ. Nu răspunde la el; scrie-ne din contul tău.',
  'Ти отримав цей лист, бо користуєшся BalkanCZ. Не відповідай на нього; пиши нам через свій обліковий запис.',
  'You received this message because you use BalkanCZ. Please do not reply; write to us from your account.');
const CTA_ACCOUNT = L('Otvori moj nalog', 'Otvori moj račun', 'Otvori moj račun', 'Отвори го мојот профил', 'Deschide contul meu', 'Відкрити мій обліковий запис', 'Open my account');
const STATUS = {
  novo: L('primljen', 'primljen', 'zaprimljen', 'примено', 'primită', 'отримано', 'received'),
  u_obradi: L('u obradi', 'u obradi', 'u obradi', 'во обработка', 'în lucru', 'в обробці', 'in progress'),
  zatvoreno: L('zatvoren', 'zatvoren', 'zatvoren', 'затворено', 'închisă', 'закрито', 'closed')
};

// {ref} = reference number, {status} = translated status.
const TEXT = {
  welcome: {
    subject: L('Dobro došao na BalkanCZ', 'Dobro došao na BalkanCZ', 'Dobro došao na BalkanCZ', 'Добредојде на BalkanCZ', 'Bun venit pe BalkanCZ', 'Ласкаво просимо до BalkanCZ', 'Welcome to BalkanCZ'),
    body: L(
      ['Tvoj nalog je potvrđen. Sada možeš da šalješ upite i dokumente, pratiš njihov status i koristiš obrasce.', 'Prva procena pisma od kancelarije je besplatna.'],
      ['Tvoj račun je potvrđen. Sada možeš slati upite i dokumente, pratiti njihov status i koristiti obrasce.', 'Prva procjena pisma od ureda je besplatna.'],
      ['Tvoj račun je potvrđen. Sada možeš slati upite i dokumente, pratiti njihov status i koristiti obrasce.', 'Prva procjena dopisa od ureda je besplatna.'],
      ['Твојот профил е потврден. Сега можеш да испраќаш барања и документи, да го следиш нивниот статус и да ги користиш обрасците.', 'Првата проценка на писмо од канцеларија е бесплатна.'],
      ['Contul tău este confirmat. Acum poți trimite cereri și documente, le poți urmări statusul și poți folosi formularele.', 'Prima evaluare a unei scrisori de la o instituție este gratuită.'],
      ['Твій обліковий запис підтверджено. Тепер ти можеш надсилати запити й документи, стежити за їхнім статусом і користуватися бланками.', 'Перша оцінка листа від установи безкоштовна.'],
      ['Your account is confirmed. You can now send requests and documents, follow their status and use the forms.', 'The first review of a letter from an authority is free.'])
  },
  case: {
    subject: L('BalkanCZ – primili smo upit {ref}', 'BalkanCZ – primili smo upit {ref}', 'BalkanCZ – zaprimili smo upit {ref}', 'BalkanCZ – го примивме барањето {ref}', 'BalkanCZ – am primit cererea {ref}', 'BalkanCZ – ми отримали запит {ref}', 'BalkanCZ – we received your request {ref}'),
    body: L(
      ['Primili smo tvoj upit sa brojem {ref}. Pregledaćemo ga i javiti ti se.', 'Prva procena pisma od kancelarije je besplatna. Za dodatnu pomoć prvo dobijaš obim posla i cenu.'],
      ['Primili smo tvoj upit s brojem {ref}. Pregledat ćemo ga i javiti ti se.', 'Prva procjena pisma od ureda je besplatna. Za dodatnu pomoć prvo dobiješ obim posla i cijenu.'],
      ['Zaprimili smo tvoj upit s brojem {ref}. Pregledat ćemo ga i javiti ti se.', 'Prva procjena dopisa od ureda je besplatna. Za dodatnu pomoć prvo dobiješ opseg posla i cijenu.'],
      ['Го примивме твоето барање со број {ref}. Ќе го прегледаме и ќе ти се јавиме.', 'Првата проценка на писмо од канцеларија е бесплатна. За дополнителна помош прво добиваш обем на работата и цена.'],
      ['Am primit cererea ta cu numărul {ref}. O vom verifica și te vom contacta.', 'Prima evaluare a scrisorii de la o instituție este gratuită. Pentru ajutor suplimentar primești mai întâi volumul lucrării și prețul.'],
      ['Ми отримали твій запит із номером {ref}. Ми його переглянемо і зв\'яжемося з тобою.', 'Перша оцінка листа від установи безкоштовна. Для додаткової допомоги ти спершу отримаєш обсяг роботи й ціну.'],
      ['We received your request number {ref}. We will review it and get back to you.', 'The first review of a letter from an authority is free. For additional help you first get the scope of the work and the price.'])
  },
  status: {
    subject: L('BalkanCZ – upit {ref}: {status}', 'BalkanCZ – upit {ref}: {status}', 'BalkanCZ – upit {ref}: {status}', 'BalkanCZ – барање {ref}: {status}', 'BalkanCZ – cererea {ref}: {status}', 'BalkanCZ – запит {ref}: {status}', 'BalkanCZ – request {ref}: {status}'),
    body: L(['Status tvog upita {ref} je sada: {status}.', 'Detalje vidiš na svom nalogu.'], ['Status tvog upita {ref} je sada: {status}.', 'Detalje vidiš u svom računu.'], ['Status tvog upita {ref} sada je: {status}.', 'Pojedinosti vidiš u svom računu.'], ['Статусот на твоето барање {ref} сега е: {status}.', 'Деталите ги гледаш во својот профил.'], ['Statusul cererii tale {ref} este acum: {status}.', 'Detaliile le vezi în contul tău.'], ['Статус твого запиту {ref} тепер: {status}.', 'Подробиці — у твоєму обліковому записі.'], ['The status of your request {ref} is now: {status}.', 'You can see the details in your account.'])
  },
  reply: {
    subject: L('BalkanCZ – novi odgovor na upit {ref}', 'BalkanCZ – novi odgovor na upit {ref}', 'BalkanCZ – novi odgovor na upit {ref}', 'BalkanCZ – нов одговор на барањето {ref}', 'BalkanCZ – răspuns nou la cererea {ref}', 'BalkanCZ – нова відповідь на запит {ref}', 'BalkanCZ – new reply to request {ref}'),
    body: L(['Odgovorili smo na tvoj upit {ref}.', 'Odgovor pročitaj na svom nalogu. Iz sigurnosnih razloga ga ne šaljemo e-mailom.'], ['Odgovorili smo na tvoj upit {ref}.', 'Odgovor pročitaj u svom računu. Iz sigurnosnih razloga ga ne šaljemo e-mailom.'], ['Odgovorili smo na tvoj upit {ref}.', 'Odgovor pročitaj u svom računu. Iz sigurnosnih razloga ga ne šaljemo e-poštom.'], ['Одговоривме на твоето барање {ref}.', 'Одговорот прочитај го во својот профил. Од безбедносни причини не го испраќаме по е-пошта.'], ['Am răspuns la cererea ta {ref}.', 'Citește răspunsul în contul tău. Din motive de securitate nu îl trimitem pe e-mail.'], ['Ми відповіли на твій запит {ref}.', 'Прочитай відповідь у своєму обліковому записі. З міркувань безпеки ми не надсилаємо її e-mail.'], ['We have replied to your request {ref}.', 'Read the reply in your account. For security reasons we do not send it by email.'])
  },
  docs_request: {
    subject: L('BalkanCZ – za upit {ref} treba još dokumenata', 'BalkanCZ – za upit {ref} treba još dokumenata', 'BalkanCZ – za upit {ref} trebamo još dokumenata', 'BalkanCZ – за барањето {ref} се потребни уште документи', 'BalkanCZ – pentru cererea {ref} avem nevoie de documente suplimentare', 'BalkanCZ – для запиту {ref} потрібні додаткові документи', 'BalkanCZ – we need more documents for request {ref}'),
    body: L(['Za nastavak rada na upitu {ref} potrebni su dodatni dokumenti.', 'Na svom nalogu vidiš šta tačno treba i tamo ih možeš priložiti.'], ['Za nastavak rada na upitu {ref} potrebni su dodatni dokumenti.', 'U svom računu vidiš šta tačno treba i tamo ih možeš priložiti.'], ['Za nastavak rada na upitu {ref} trebamo dodatne dokumente.', 'U svom računu vidiš što točno treba i tamo ih možeš priložiti.'], ['За да продолжиме со барањето {ref}, потребни се дополнителни документи.', 'Во својот профил гледаш што точно треба и таму можеш да ги приложиш.'], ['Pentru a continua cererea {ref} avem nevoie de documente suplimentare.', 'În contul tău vezi exact ce trebuie și le poți atașa acolo.'], ['Щоб продовжити роботу із запитом {ref}, потрібні додаткові документи.', 'У своєму обліковому записі побачиш, що саме потрібно, і зможеш їх додати.'], ['To continue with request {ref} we need additional documents.', 'Your account shows exactly what is needed, and you can attach the documents there.'])
  },
  order: {
    subject: L('BalkanCZ – porudžbina {ref} je potvrđena', 'BalkanCZ – narudžba {ref} je potvrđena', 'BalkanCZ – narudžba {ref} je potvrđena', 'BalkanCZ – нарачката {ref} е потврдена', 'BalkanCZ – comanda {ref} este confirmată', 'BalkanCZ – замовлення {ref} підтверджено', 'BalkanCZ – order {ref} confirmed'),
    body: L(['Tvoja porudžbina {ref} je potvrđena{demo}.', 'Objašnjenje ćeš naći na svom nalogu kada bude gotovo.'], ['Tvoja narudžba {ref} je potvrđena{demo}.', 'Objašnjenje ćeš naći u svom računu kada bude gotovo.'], ['Tvoja narudžba {ref} je potvrđena{demo}.', 'Objašnjenje ćeš pronaći u svom računu kad bude gotovo.'], ['Твојата нарачка {ref} е потврдена{demo}.', 'Објаснувањето ќе го најдеш во својот профил кога ќе биде готово.'], ['Comanda ta {ref} este confirmată{demo}.', 'Explicația o găsești în contul tău când este gata.'], ['Твоє замовлення {ref} підтверджено{demo}.', 'Пояснення з\'явиться в твоєму обліковому записі, коли буде готове.'], ['Your order {ref} is confirmed{demo}.', 'You will find the explanation in your account when it is ready.'])
  },
  delivered: {
    subject: L('BalkanCZ – objašnjenje za porudžbinu {ref} je spremno', 'BalkanCZ – objašnjenje za narudžbu {ref} je spremno', 'BalkanCZ – objašnjenje za narudžbu {ref} je spremno', 'BalkanCZ – објаснувањето за нарачката {ref} е готово', 'BalkanCZ – explicația pentru comanda {ref} este gata', 'BalkanCZ – пояснення до замовлення {ref} готове', 'BalkanCZ – the explanation for order {ref} is ready'),
    body: L(['Objašnjenje za tvoju porudžbinu {ref} je spremno.', 'Naći ćeš ga na svom nalogu (Moje porudžbine).'], ['Objašnjenje za tvoju narudžbu {ref} je spremno.', 'Naći ćeš ga u svom računu (Moje narudžbe).'], ['Objašnjenje za tvoju narudžbu {ref} je spremno.', 'Pronaći ćeš ga u svom računu (Moje narudžbe).'], ['Објаснувањето за твојата нарачка {ref} е готово.', 'Ќе го најдеш во својот профил (Мои нарачки).'], ['Explicația pentru comanda ta {ref} este gata.', 'O găsești în contul tău (Comenzile mele).'], ['Пояснення до твого замовлення {ref} готове.', 'Воно у твоєму обліковому записі (Мої замовлення).'], ['The explanation for your order {ref} is ready.', 'You will find it in your account (My orders).'])
  }
};
const DEMO = L(' (demo režim, ništa nije naplaćeno)', ' (demo način rada, ništa nije naplaćeno)', ' (demo način rada, ništa nije naplaćeno)', ' (демо режим, ништо не е наплатено)', ' (mod demo, nu s-a încasat nimic)', ' (демо-режим, нічого не стягнуто)', ' (demo mode, nothing was charged)');

// Internal notifications for the team (Croatian only).
const ADMIN_TEXT = {
  admin_case: { subject: 'BalkanCZ – novi upit {ref}', body: ['Stigao je novi upit {ref}.', 'Otvori administraciju (/admin) za pojedinosti. Opis i dokument nisu u ovoj poruci.'] },
  admin_message: { subject: 'BalkanCZ – korisnik je dopunio upit {ref}', body: ['Korisnik je dodao poruku ili dokument uz upit {ref}.', 'Pogledaj u administraciji (/admin).'] },
  admin_gdpr: { subject: 'BalkanCZ – novi zahtjev za zaštitu podataka', body: ['Korisnik je poslao zahtjev ({ref}).', 'Rok za odgovor je najviše mjesec dana. Pogledaj u administraciji (/admin → GDPR).'] },
  test: { subject: 'BalkanCZ – testna poruka', body: ['Ovo je testna poruka iz administracije.', 'Ako je vidiš, Resend radi.'] }
};

const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function siteUrl() {
  const configured = process.env.SITE_URL || '';
  if (configured) return configured.replace(/\/$/, '');
  if (process.env.VERCEL_BRANCH_URL) return `https://${process.env.VERCEL_BRANCH_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return '';
}

function render(kind, language, ctx = {}) {
  const fill = text => String(text).replace(/\{(\w+)\}/g, (_, key) => (ctx[key] ?? ''));
  let subject; let paragraphs; let cta = null; let greeting; let sign; let footer;
  if (ADMIN_TEXT[kind]) {
    subject = fill(ADMIN_TEXT[kind].subject); paragraphs = ADMIN_TEXT[kind].body.map(fill);
    greeting = 'Pozdrav,'; sign = 'BalkanCZ'; footer = 'Automatska obavijest za administratore BalkanCZ.';
    if (siteUrl()) cta = { label: 'Otvori administraciju', url: `${siteUrl()}/admin` };
  } else {
    const lang = normalizeLanguage(language);
    const template = TEXT[kind];
    if (!template) return null;
    subject = fill(template.subject[lang]); paragraphs = template.body[lang].map(fill);
    greeting = GREETING[lang]; sign = SIGN[lang]; footer = FOOTER[lang];
    if (siteUrl()) cta = { label: CTA_ACCOUNT[lang], url: `${siteUrl()}/?view=account` };
  }
  const text = [greeting, '', ...paragraphs, '', cta ? `${cta.label}: ${cta.url}` : '', '', sign, '', footer].filter((line, i, all) => !(line === '' && all[i - 1] === '')).join('\n');
  const html = `<!doctype html><html><body style="margin:0;background:#F4F4F2;font-family:Arial,Helvetica,sans-serif;color:#0E0F12">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F4F2;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;padding:28px">
<tr><td style="font-size:20px;font-weight:700;padding-bottom:16px">Balkan<span style="color:#E5533D">CZ</span></td></tr>
<tr><td style="font-size:15px;line-height:24px">${escapeHtml(greeting)}</td></tr>
${paragraphs.map(p => `<tr><td style="font-size:15px;line-height:24px;padding-top:12px">${escapeHtml(p)}</td></tr>`).join('')}
${cta ? `<tr><td style="padding-top:22px"><a href="${escapeHtml(cta.url)}" style="display:inline-block;background:#0E0F12;color:#ffffff;text-decoration:none;border-radius:999px;padding:12px 22px;font-size:14px;font-weight:600">${escapeHtml(cta.label)}</a></td></tr>` : ''}
<tr><td style="font-size:15px;line-height:24px;padding-top:22px">${escapeHtml(sign)}</td></tr>
<tr><td style="font-size:12px;line-height:18px;color:#8A8C92;padding-top:24px;border-top:1px solid #E6E6E3;margin-top:24px">${escapeHtml(footer)}</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, text, html };
}

function mailMode() {
  const mode = String(process.env.MAIL_MODE || '').toLowerCase();
  if (mode === 'live' || mode === 'test' || mode === 'off') return mode;
  return process.env.VERCEL_ENV === 'production' ? 'live' : 'test';
}

async function logNotification(entry) {
  const url = process.env.SUPABASE_URL; const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !service) return;
  try {
    await fetch(`${url}/rest/v1/notification_log`, {
      method: 'POST',
      headers: { apikey: service, Authorization: `Bearer ${service}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(entry)
    });
  } catch {}
}

// ctx: { ref, status, demo, userId }
async function sendMail(to, kind, ref, language, demo = false, extra = {}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || 'BalkanCZ <onboarding@resend.dev>';
  const lang = normalizeLanguage(language);
  const log = (status, detail) => logNotification({ kind, user_id: extra.userId || null, ref: ref || null, language: lang, status, detail: detail || null });
  const mode = mailMode();
  if (mode === 'off' || !apiKey || !to) { await log('skipped', !apiKey ? 'no_api_key' : !to ? 'no_recipient' : 'mode_off'); return false; }
  let recipient = to;
  if (mode === 'test') {
    recipient = process.env.MAIL_TEST_RECIPIENT || '';
    if (!recipient) { await log('skipped', 'test_mode_without_recipient'); return false; }
  }
  const ctx = { ref, status: extra.status ? (STATUS[extra.status]?.[lang] || extra.status) : '', demo: demo ? DEMO[lang] : '' };
  const message = render(kind, lang, ctx);
  if (!message) { await log('failed', 'unknown_template'); return false; }
  const subject = `${mode === 'test' ? '[TEST] ' : ''}${demo ? '[DEMO] ' : ''}${message.subject}`;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [recipient], subject, text: message.text, html: message.html })
    });
    if (!response.ok) {
      console.error('notify: e-mail failed', kind, response.status);
      await log('failed', `resend_${response.status}`);
      return false;
    }
    await log(mode === 'test' ? 'redirected' : 'sent', mode === 'test' ? 'sent_to_test_recipient' : null);
    return true;
  } catch (error) {
    console.error('notify: e-mail error', kind, error?.name || 'unknown');
    await log('failed', 'network');
    return false;
  }
}

function adminRecipient() {
  return process.env.ADMIN_NOTIFY_EMAIL || String(process.env.ADMIN_EMAILS || '').split(',').map(item => item.trim()).find(Boolean) || '';
}

async function notifyAdmin(kind, ref) {
  return sendMail(adminRecipient(), kind, ref, 'hr');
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

module.exports = { sendMail, notifyAdmin, notifyTelegram, render, mailMode, TEXT, STATUS };
