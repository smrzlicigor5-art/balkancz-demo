// Notifications. Failures never undo a saved case or order: they are logged without content.

const TEXT = {
  case: {
    exyu: ref => ({
      subject: `BalkanCZ – zaprimili smo upit ${ref}`,
      text: `Pozdrav,\n\nzaprimili smo tvoj upit s brojem ${ref}. Pregledat ćemo ga i javiti ti se na e-mail ili WhatsApp.\n\nPrva procjena dopisa od ureda je besplatna. Za dodatnu pomoć prvo dobiješ opseg posla i cijenu.\n\nBalkanCZ`
    }),
    ro: ref => ({
      subject: `BalkanCZ – am primit cererea ${ref}`,
      text: `Bună ziua,\n\nam primit cererea ta cu numărul ${ref}. O vom verifica și te vom contacta pe e-mail sau WhatsApp.\n\nPrima evaluare a scrisorii de la o instituție este gratuită. Pentru ajutor suplimentar primești mai întâi volumul lucrării și prețul.\n\nBalkanCZ`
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
    })
  }
};

// Optional e-mail via Resend. Sent only when RESEND_API_KEY and MAIL_FROM are set.
// Contains the reference number only: never the description or the document.
async function sendMail(to, kind, ref, language, demo = false) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from || !to) return false;
  const template = TEXT[kind]?.[language === 'ro' ? 'ro' : 'exyu'];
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
