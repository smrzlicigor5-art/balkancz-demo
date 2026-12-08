// BalkanCZ Admin (/admin). Sučelje na hrvatskom. Sve provjere ovlasti rade se na poslužitelju (/api/admin);
// ova stranica samo prikazuje podatke i šalje zahtjeve. Gradi se u /admin.js naredbom `npm run build:assets`.
const { useEffect, useMemo, useRef, useState } = React;
const cx = (...values) => values.filter(Boolean).join(' ');
const LANGS = [['sr', 'Srpski'], ['bs', 'Bosanski'], ['hr', 'Hrvatski'], ['mk', 'Makedonski'], ['ro', 'Rumunjski'], ['uk', 'Ukrajinski'], ['en', 'Engleski']];
const KINDS = { update: 'Aktualno', job: 'Posao', document: 'Dokumenti', tax: 'Porezi', listing: 'Oglasi', form: 'Obrasci' };
const VIEW_OF_KIND = { update: 'updates', job: 'jobs', document: 'documents', tax: 'taxes', listing: 'listings' };
const FILTERS = ['work', 'residence', 'taxes', 'documents', 'family', 'housing', 'transport'];
const LEGAL = { in_force: 'Na snazi', adopted: 'Usvojeno, primjena kasnije', proposal: 'Prijedlog (nije usvojeno)', info: 'Informacija' };
const CASE_STATUS = { novo: 'Novo', u_obradi: 'U obradi', zatvoreno: 'Zatvoreno' };
const ORDER_STATUS = { ceka_placanje: 'Čeka plaćanje', placeno: 'Plaćeno', u_obradi: 'U obradi', isporuceno: 'Isporučeno', otkazano: 'Otkazano' };
const GDPR_KIND = { access: 'Pristup podacima', deletion: 'Brisanje', rectification: 'Ispravak' };
const GDPR_STATUS = { novo: 'Novo', u_obradi: 'U obradi', rijeseno: 'Riješeno', odbijeno: 'Odbijeno' };
const ERRORS = {
  auth_required: 'Prijava je istekla. Prijavi se ponovno.', forbidden: 'Ovaj račun nema administratorski pristup.', mfa_required: 'Potrebna je dvofaktorska prijava.',
  not_configured: 'Na ovom okruženju nije postavljen SUPABASE_SERVICE_ROLE_KEY.', not_found: 'Zapis nije pronađen.', storage: 'Dokument se trenutno ne može otvoriti.',
  database: 'Promjena nije spremljena. Pokušaj ponovno.', bad_status: 'Nedozvoljen status.', bad_request: 'Neispravan zahtjev.', not_paid: 'Narudžba još nije plaćena.',
  already_delivered: 'Objašnjenje je već isporučeno.', cancelled: 'Narudžba je otkazana.', explanation_required: 'Upiši objašnjenje prije isporuke.',
  title_required: 'Naslov na hrvatskom je obavezan.', bad_url: 'Poveznica mora počinjati s https://', bad_key: 'Nepoznata postavka.', bad_email: 'Neispravan e-mail.',
  bad_price: 'Cijena mora biti cijeli broj od 0 do 100 000.', payments_not_available: 'Stvarna naplata nije povezana i ne može se uključiti.',
  confirm_required: 'Za brisanje upiši OBRIŠI.', self_delete: 'Ne možeš obrisati vlastiti račun.', self_demote: 'Ne možeš sebi ukloniti administratorsku ulogu.',
  bad_days: 'Broj dana mora biti između 30 i 3650.', network: 'Nema veze s poslužiteljem.', rate_limited: 'Previše zahtjeva. Pokušaj za nekoliko minuta.'
};
const errorText = result => ERRORS[result?.code] || 'Nešto nije uspjelo.';
const fmt = value => { try { return value ? new Date(value).toLocaleString('hr-HR', { dateStyle: 'short', timeStyle: 'short' }) : '–'; } catch { return value || '–'; } };
const input = 'w-full rounded-[10px] border border-line bg-white px-3 py-2 text-[14px] text-ink outline-none focus:border-ink';
const btn = 'inline-flex h-10 items-center justify-center rounded-full bg-ink px-4 text-sm font-medium text-white hover:bg-ink/85 disabled:opacity-50';
const btn2 = 'inline-flex h-10 items-center justify-center rounded-full border border-line bg-white px-4 text-sm font-medium text-ink hover:border-ink disabled:opacity-50';

let supabaseClient = null;
async function client() {
  if (supabaseClient) return supabaseClient;
  const response = await fetch('/api/config');
  const config = await response.json();
  if (!config.supabaseUrl || !window.supabase) throw new Error('config');
  supabaseClient = window.supabase.createClient(config.supabaseUrl, config.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  return supabaseClient;
}

function useApi(session) {
  return async body => {
    try {
      const response = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token || ''}` }, body: JSON.stringify(body) });
      const result = await response.json().catch(() => ({}));
      return { status: response.status, ...result };
    } catch { return { ok: false, code: 'network' }; }
  };
}

function Notice({ notice }) {
  if (!notice) return null;
  return <p role="status" className={cx('mb-4 rounded-[12px] px-4 py-3 text-[14px]', notice.error ? 'border border-red-200 bg-red-50 text-red-800' : 'bg-paper text-ink')}>{notice.text}</p>;
}

// ---------- Prijava i dvofaktorska provjera ----------
function Login({ onSession }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async event => {
    event.preventDefault(); setBusy(true); setError('');
    try { const sb = await client(); const { data, error: err } = await sb.auth.signInWithPassword({ email: email.trim(), password }); if (err) setError(/confirm/i.test(err.message) ? 'E-mail još nije potvrđen.' : 'Pogrešan e-mail ili lozinka.'); else onSession(data.session); }
    catch { setError('Prijava trenutno nije dostupna.'); }
    setBusy(false);
  };
  return <form onSubmit={submit} className="mx-auto mt-16 max-w-sm space-y-3 rounded-[20px] bg-white p-6 shadow-card" data-testid="admin-login">
    <h1 className="font-display text-2xl font-semibold">BalkanCZ Admin</h1>
    <p className="text-[14px] text-ink-soft">Prijavi se administratorskim računom.</p>
    <input className={input} type="email" autoComplete="email" placeholder="E-mail" value={email} onChange={event => setEmail(event.target.value)} required />
    <input className={input} type="password" autoComplete="current-password" placeholder="Lozinka" value={password} onChange={event => setPassword(event.target.value)} required />
    {error && <p role="alert" className="text-[13px] text-red-700">{error}</p>}
    <button className={cx(btn, 'w-full')} disabled={busy}>Prijava</button>
    <a href="/?view=account" className="block text-center text-[13px] text-ink-soft underline">Zaboravljena lozinka? Obnovi je na portalu.</a>
  </form>;
}

function Mfa({ onDone, logout }) {
  const [state, setState] = useState({ loading: true }); const [code, setCode] = useState(''); const [error, setError] = useState('');
  useEffect(() => { (async () => {
    const sb = await client();
    const { data } = await sb.auth.mfa.listFactors();
    const verified = (data?.totp || []).find(factor => factor.status === 'verified');
    if (verified) { setState({ mode: 'verify', factorId: verified.id }); return; }
    for (const factor of (data?.all || []).filter(item => item.status !== 'verified')) await sb.auth.mfa.unenroll({ factorId: factor.id }).catch(() => null);
    const { data: enrolled, error: err } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: `BalkanCZ admin ${new Date().toISOString().slice(0, 10)}` });
    if (err) setState({ mode: 'error', message: 'Dvofaktorska prijava nije uključena u Supabase projektu (Authentication → Multi-Factor). Uključi TOTP i pokušaj ponovno.' });
    else setState({ mode: 'enroll', factorId: enrolled.id, qr: enrolled.totp.qr_code, secret: enrolled.totp.secret });
  })().catch(() => setState({ mode: 'error', message: 'Dvofaktorska prijava trenutno nije dostupna.' })); }, []);
  const verify = async event => {
    event.preventDefault(); setError('');
    const sb = await client();
    const { error: err } = await sb.auth.mfa.challengeAndVerify({ factorId: state.factorId, code: code.trim() });
    if (err) { setError('Kod nije ispravan ili je istekao.'); return; }
    const { data } = await sb.auth.getSession();
    onDone(data.session);
  };
  return <div className="mx-auto mt-16 max-w-md rounded-[20px] bg-white p-6 shadow-card" data-testid="admin-mfa">
    <h1 className="font-display text-2xl font-semibold">Dvofaktorska prijava</h1>
    {state.loading && <p className="mt-3 text-[14px] text-ink-soft">Učitavam…</p>}
    {state.mode === 'error' && <p className="mt-3 text-[14px] text-red-700">{state.message}</p>}
    {state.mode === 'enroll' && <><p className="mt-3 text-[14px] leading-6 text-ink-soft">Administracija traži drugi korak prijave. Skeniraj kod aplikacijom za autentifikaciju (npr. Google Authenticator, Microsoft Authenticator ili 2FAS), zatim upiši 6-znamenkasti kod.</p><img src={state.qr} alt="QR kod za aplikaciju za autentifikaciju" className="mx-auto mt-4 h-48 w-48" /><p className="mt-2 break-all text-center font-mono text-[12px] text-ink-soft">Ručni unos: {state.secret}</p></>}
    {state.mode === 'verify' && <p className="mt-3 text-[14px] text-ink-soft">Upiši 6-znamenkasti kod iz aplikacije za autentifikaciju.</p>}
    {(state.mode === 'enroll' || state.mode === 'verify') && <form onSubmit={verify} className="mt-4 flex gap-2"><input className={input} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={event => setCode(event.target.value)} placeholder="123456" required /><button className={btn}>Potvrdi</button></form>}
    {error && <p role="alert" className="mt-2 text-[13px] text-red-700">{error}</p>}
    <button type="button" onClick={logout} className="mt-4 text-[13px] text-ink-soft underline">Odjava</button>
  </div>;
}

// ---------- Upiti ----------
function Cases({ api, data, reload, setNotice }) {
  const [filter, setFilter] = useState('open'); const [openId, setOpenId] = useState(null); const [drafts, setDrafts] = useState({});
  const list = (data?.cases || []).filter(item => filter === 'all' || (filter === 'open' ? item.status !== 'zatvoreno' : item.status === filter));
  const save = async (item, extra) => {
    const draft = drafts[item.id] || {};
    const result = await api({ action: 'case', id: item.id, status: draft.status ?? item.status, notes: draft.notes ?? item.notes ?? '', reply: draft.reply || '', ...extra });
    setNotice(result.ok ? { text: `Spremljeno.${result.emailSent ? ' Korisniku je poslana obavijest.' : ''}` } : { text: errorText(result), error: true });
    if (result.ok) { setDrafts(previous => ({ ...previous, [item.id]: {} })); reload(); }
  };
  const openDoc = async (kind, id) => { const win = window.open('', '_blank'); const result = await api({ action: 'document', kind, id }); if (result.ok && win) win.location = result.url; else { if (win) win.close(); setNotice({ text: errorText(result), error: true }); } };
  return <div data-testid="admin-cases">
    <div className="mb-4 flex flex-wrap gap-2">{[['open', 'Otvoreni'], ['novo', 'Novi'], ['u_obradi', 'U obradi'], ['zatvoreno', 'Zatvoreni'], ['all', 'Svi']].map(([key, label]) => <button key={key} onClick={() => setFilter(key)} className={cx('rounded-full px-3 py-1.5 text-[13px]', filter === key ? 'bg-ink text-white' : 'border border-line bg-white')}>{label}</button>)}</div>
    {!list.length && <p className="text-[14px] text-ink-soft">Nema upita u ovom prikazu.</p>}
    <ul className="space-y-3">{list.map(item => { const draft = drafts[item.id] || {}; const open = openId === item.id; return <li key={item.id} className="rounded-[16px] border border-line bg-white p-4">
      <button type="button" className="flex w-full items-start justify-between gap-3 text-left" onClick={() => setOpenId(open ? null : item.id)}><div><p className="font-mono text-[14px] font-semibold">{item.reference} <span className="ml-2 font-sans text-[13px] font-normal text-ink-soft">{fmt(item.created_at)} · {item.language?.toUpperCase()} · {item.owner || 'bez računa'}</span></p><p className="mt-1 text-[14px]">{item.problem || '–'}</p></div><span className="shrink-0 rounded-full bg-paper px-3 py-1 text-[12px]">{CASE_STATUS[item.status]}</span></button>
      {open && <div className="mt-4 space-y-3 border-t border-line pt-4 text-[14px]">
        <dl className="grid gap-1 sm:grid-cols-2"><div><dt className="inline font-medium">Ime: </dt><dd className="inline">{item.name || '–'}</dd></div><div><dt className="inline font-medium">E-mail: </dt><dd className="inline">{item.email}</dd></div><div><dt className="inline font-medium">Telefon: </dt><dd className="inline">{item.phone || '–'}</dd></div></dl>
        <p className="whitespace-pre-line rounded-[12px] bg-paper p-3">{item.description || '(bez opisa)'}</p>
        {item.has_document && <button className={btn2} onClick={() => openDoc('case', item.id)}>Otvori dokument: {item.document_name}</button>}
        {item.messages.length > 0 && <ol className="space-y-2">{item.messages.map(message => <li key={message.id} className={cx('rounded-[12px] p-3', message.author === 'admin' ? 'bg-paper' : 'border border-line')}><p className="text-[12px] font-semibold uppercase text-ink-faint">{message.author === 'admin' ? 'BalkanCZ' : 'Korisnik'} · {fmt(message.created_at)}{message.requests_documents ? ' · traženi dokumenti' : ''}</p>{message.body && <p className="mt-1 whitespace-pre-line">{message.body}</p>}{message.has_document && <button className="mt-1 text-[13px] underline" onClick={() => openDoc('message', message.id)}>Dokument: {message.document_name}</button>}</li>)}</ol>}
        <label className="block"><span className="mb-1 block font-medium">Odgovor korisniku (vidi ga u svom računu; e-mailom dobiva samo obavijest)</span><textarea rows={4} className={input} value={draft.reply || ''} onChange={event => setDrafts(previous => ({ ...previous, [item.id]: { ...draft, reply: event.target.value } }))} /></label>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block"><span className="mb-1 block font-medium">Status</span><select className={input} value={draft.status ?? item.status} onChange={event => setDrafts(previous => ({ ...previous, [item.id]: { ...draft, status: event.target.value } }))}>{Object.entries(CASE_STATUS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        <label className="block"><span className="mb-1 block font-medium">Interna bilješka (korisnik je ne vidi)</span><textarea rows={2} className={input} value={draft.notes ?? item.notes ?? ''} onChange={event => setDrafts(previous => ({ ...previous, [item.id]: { ...draft, notes: event.target.value } }))} /></label></div>
        <div className="flex flex-wrap gap-2"><button className={btn} onClick={() => save(item)}>Spremi i obavijesti</button><button className={btn2} onClick={() => save(item, { request_documents: true })}>Zatraži dodatne dokumente</button></div>
      </div>}
    </li>; })}</ul>
  </div>;
}

// ---------- Narudžbe ----------
function Orders({ api, data, reload, setNotice }) {
  const [drafts, setDrafts] = useState({});
  const run = async (body, done) => { const result = await api(body); setNotice(result.ok ? { text: done } : { text: errorText(result), error: true }); if (result.ok) reload(); };
  if (!data?.ordersAvailable) return <p className="text-[14px] text-ink-soft">Narudžbe nisu dostupne.</p>;
  return <ul className="space-y-3" data-testid="admin-orders">{(data.orders || []).map(order => <li key={order.id} className="rounded-[16px] border border-line bg-white p-4 text-[14px]">
    <div className="flex flex-wrap items-start justify-between gap-2"><p className="font-mono font-semibold">{order.reference} <span className="font-sans font-normal text-ink-soft">{fmt(order.created_at)} · {order.service} · {order.price_czk} Kč{order.price_is_demo ? ' (fiktivno)' : ''} · {order.payment_mode === 'demo' ? 'DEMO' : ''} · {order.customer_email}</span></p><span className="rounded-full bg-paper px-3 py-1 text-[12px]">{ORDER_STATUS[order.status]}</span></div>
    {order.note && <p className="mt-2 text-ink-soft">Napomena kupca: {order.note}</p>}
    <div className="mt-3 flex flex-wrap gap-2">{order.has_document && <button className={btn2} onClick={async () => { const win = window.open('', '_blank'); const result = await api({ action: 'document', kind: 'order', id: order.id }); if (result.ok && win) win.location = result.url; else if (win) win.close(); }}>Dokument</button>}{order.paid_at && !order.delivered_at && order.status !== 'u_obradi' && <button className={btn2} onClick={() => run({ action: 'order', op: 'status', id: order.id, status: 'u_obradi' }, 'Status promijenjen.')}>U obradu</button>}{!order.delivered_at && order.status !== 'otkazano' && <button className={btn2} onClick={() => window.confirm('Otkazati narudžbu?') && run({ action: 'order', op: 'status', id: order.id, status: 'otkazano' }, 'Narudžba otkazana.')}>Otkaži</button>}</div>
    {order.paid_at && !order.delivered_at && order.status !== 'otkazano' && <div className="mt-3"><textarea rows={4} className={input} placeholder="Objašnjenje za korisnika" value={drafts[order.id] ?? order.explanation ?? ''} onChange={event => setDrafts({ ...drafts, [order.id]: event.target.value })} /><button className={cx(btn, 'mt-2')} onClick={() => run({ action: 'order', op: 'deliver', id: order.id, explanation: drafts[order.id] || '' }, 'Objašnjenje isporučeno.')}>Isporuči objašnjenje</button></div>}
    {order.delivered_at && <p className="mt-2 text-ink-soft">Isporučeno {fmt(order.delivered_at)}.</p>}
  </li>)}</ul>;
}

// ---------- Korisnici ----------
function Users({ api, me, setNotice }) {
  const [users, setUsers] = useState(null);
  const load = async () => { const result = await api({ action: 'users' }); setUsers(result.ok ? result.users : []); if (!result.ok) setNotice({ text: errorText(result), error: true }); };
  useEffect(() => { load(); }, []);
  const role = async (user, value) => { const result = await api({ action: 'user_role', id: user.id, role: value }); setNotice(result.ok ? { text: 'Uloga promijenjena.' } : { text: errorText(result), error: true }); load(); };
  const remove = async user => {
    const confirm = window.prompt(`Brisanje računa ${user.email} i svih njegovih upita i dokumenata. Plaćene narudžbe se čuvaju zbog računovodstva. Za potvrdu upiši OBRIŠI`);
    if (confirm !== 'OBRIŠI') return;
    const result = await api({ action: 'user_delete', id: user.id, confirm });
    setNotice(result.ok ? { text: `Obrisano: ${result.documents} dokumenata. ${result.accountDeleted ? 'Račun je obrisan.' : `Račun zadržan jer postoje plaćene narudžbe (${result.paidOrdersKept}).`}` } : { text: errorText(result), error: true });
    load();
  };
  if (!users) return <p className="text-[14px] text-ink-soft">Učitavam…</p>;
  return <div className="overflow-x-auto" data-testid="admin-users"><table className="w-full min-w-[760px] text-left text-[13px]"><thead><tr className="border-b border-line text-ink-soft"><th className="py-2">E-mail</th><th>Ime</th><th>Jezik</th><th>Potvrđen</th><th>2FA</th><th>Upiti</th><th>Uloga</th><th>Zahtjevi</th><th></th></tr></thead><tbody>{users.map(user => <tr key={user.id} className="border-b border-line align-top">
    <td className="py-2">{user.email}<div className="text-ink-faint">od {fmt(user.created_at)} · zadnja prijava {fmt(user.last_sign_in_at)}</div></td><td>{user.full_name || '–'}</td><td>{user.language}</td><td>{user.confirmed ? 'da' : 'ne'}</td><td>{user.mfa ? 'da' : 'ne'}</td><td>{user.cases}</td>
    <td><select className="rounded border border-line px-1 py-0.5" value={user.role} disabled={user.id === me.id} onChange={event => role(user, event.target.value)}><option value="user">korisnik</option><option value="admin">administrator</option></select>{user.env_admin && <div className="text-ink-faint">ADMIN_EMAILS</div>}</td>
    <td>{user.deletion_requested_at ? <span className="text-red-700">traži brisanje</span> : (user.open_requests || []).map(kind => GDPR_KIND[kind]).join(', ') || '–'}</td>
    <td>{user.id !== me.id && <button className="text-red-700 underline" onClick={() => remove(user)}>Obriši</button>}</td>
  </tr>)}</tbody></table></div>;
}

// ---------- Sadržaj (CMS) ----------
const emptyItem = kind => ({ kind, status: 'draft', sort: 0, filter: kind === 'tax' ? 'taxes' : kind === 'job' ? 'work' : 'documents', legal_status: kind === 'listing' || kind === 'form' ? null : 'info', source_url: '', content: { hr: { title: '' }, meta: {} } });
function ItemEditor({ item, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(item)));
  const [lang, setLang] = useState('hr');
  const text = draft.content[lang] || {};
  const setText = (key, value) => setDraft(previous => ({ ...previous, content: { ...previous.content, [lang]: { ...(previous.content[lang] || {}), [key]: value } } }));
  const setMeta = (key, value) => setDraft(previous => ({ ...previous, content: { ...previous.content, meta: { ...(previous.content.meta || {}), [key]: value } } }));
  const isForm = draft.kind === 'form';
  const fields = isForm ? [['title', 'Naziv obrasca', 1], ['purpose', 'Čemu služi', 3], ['who', 'Kome je namijenjen', 2], ['submitTo', 'Gdje se predaje', 1]] : [['tag', 'Oznaka (npr. POSAO)', 1], ['badge', 'Značka (npr. OD 1. 1. 2027.)', 1], ['title', 'Naslov', 1], ['desc', 'Kratki opis', 2], ['body', 'Tekst članka (prazan red = novi odlomak)', 10], ['read', draft.kind === 'listing' ? 'Mjesto' : 'Minuta čitanja', 1]];
  return <div className="rounded-[16px] border border-ink bg-white p-4" data-testid="cms-editor">
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="block text-[13px]"><span className="mb-1 block font-medium">Rubrika</span><select className={input} value={draft.kind} onChange={event => setDraft({ ...draft, kind: event.target.value })}>{Object.entries(KINDS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label className="block text-[13px]"><span className="mb-1 block font-medium">Status</span><select className={input} value={draft.status} onChange={event => setDraft({ ...draft, status: event.target.value })}><option value="draft">Skica (nije javno)</option><option value="published">Objavljeno</option><option value="archived">Arhivirano</option></select></label>
      <label className="block text-[13px]"><span className="mb-1 block font-medium">Redoslijed (manji = prije)</span><input type="number" className={input} value={draft.sort} onChange={event => setDraft({ ...draft, sort: parseInt(event.target.value || '0', 10) })} /></label>
      {!isForm && <label className="block text-[13px]"><span className="mb-1 block font-medium">Filter</span><select className={input} value={draft.filter || ''} onChange={event => setDraft({ ...draft, filter: event.target.value })}>{FILTERS.map(key => <option key={key} value={key}>{key}</option>)}</select></label>}
      {!isForm && draft.kind !== 'listing' && <label className="block text-[13px]"><span className="mb-1 block font-medium">Pravni status</span><select className={input} value={draft.legal_status || ''} onChange={event => setDraft({ ...draft, legal_status: event.target.value || null })}><option value="">(bez oznake)</option>{Object.entries(LEGAL).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>}
      <label className="block text-[13px] sm:col-span-3"><span className="mb-1 block font-medium">{isForm ? 'Poveznica na službeni obrazac (https://…)' : 'Službeni izvor (https://…)'}</span><input className={input} value={isForm ? draft.content.meta?.url || '' : draft.source_url || ''} onChange={event => isForm ? setMeta('url', event.target.value) : setDraft({ ...draft, source_url: event.target.value })} /></label>
      {isForm && <><label className="block text-[13px]"><span className="mb-1 block font-medium">Češki naziv</span><input className={input} value={draft.content.meta?.cz || ''} onChange={event => setMeta('cz', event.target.value)} /></label>
        <label className="block text-[13px]"><span className="mb-1 block font-medium">Skupina</span><select className={input} value={draft.content.meta?.group || 'residence'} onChange={event => setMeta('group', event.target.value)}><option value="residence">Boravak i OAMP</option><option value="health">Zdravstveno osiguranje</option><option value="family">Obitelj</option></select></label>
        <label className="block text-[13px]"><span className="mb-1 block font-medium">Za koga / vrsta</span><div className="flex gap-2"><select className={input} value={draft.content.meta?.audience || 'both'} onChange={event => setMeta('audience', event.target.value)}><option value="both">EU i treće zemlje</option><option value="eu">Građani EU</option><option value="third">Treće zemlje</option></select><select className={input} value={draft.content.meta?.form_kind || 'pdf'} onChange={event => setMeta('form_kind', event.target.value)}><option value="pdf">PDF</option><option value="doc">DOC</option><option value="online">Online</option></select></div></label></>}
    </div>
    <div className="mt-4 flex flex-wrap gap-1">{LANGS.map(([code, name]) => <button key={code} type="button" onClick={() => setLang(code)} className={cx('rounded-full px-3 py-1 text-[12px]', lang === code ? 'bg-ink text-white' : 'border border-line', draft.content[code]?.title ? '' : 'opacity-60')}>{name}{code === 'hr' ? ' *' : ''}</button>)}</div>
    <p className="mt-2 text-[12px] text-ink-faint">Hrvatski je obavezan. Prazna polja u drugim jezicima prikazuju hrvatski tekst.</p>
    <div className="mt-3 space-y-3">{fields.map(([key, label, rows]) => <label key={key} className="block text-[13px]"><span className="mb-1 block font-medium">{label}</span>{rows > 1 ? <textarea rows={rows} className={input} value={text[key] || ''} onChange={event => setText(key, event.target.value)} /> : <input className={input} value={text[key] || ''} onChange={event => setText(key, event.target.value)} />}</label>)}</div>
    <div className="mt-4 flex gap-2"><button className={btn} onClick={() => onSave(draft)}>Spremi</button><button className={btn2} onClick={onCancel}>Odustani</button></div>
  </div>;
}

function Content({ api, setNotice, openTranslations, onlyForms }) {
  const [items, setItems] = useState(null); const [editing, setEditing] = useState(null); const [hidden, setHidden] = useState([]); const [kind, setKind] = useState(onlyForms ? 'form' : 'update');
  const load = async () => { const [list, settings] = await Promise.all([api({ action: 'cms_list' }), api({ action: 'settings_get' })]); setItems(list.ok ? list.items : []); setHidden(settings.ok && Array.isArray(settings.settings.hidden_cards) ? settings.settings.hidden_cards : []); };
  useEffect(() => { load(); }, []);
  const save = async draft => { const result = await api({ action: 'cms_save', item: draft }); setNotice(result.ok ? { text: draft.status === 'published' ? 'Spremljeno i objavljeno. Na portalu se pojavljuje unutar oko minute.' : 'Spremljeno.' } : { text: errorText(result), error: true }); if (result.ok) { setEditing(null); load(); } };
  const remove = async item => { if (!window.confirm('Trajno obrisati ovaj zapis? (Za privremeno skrivanje odaberi status Arhivirano.)')) return; const result = await api({ action: 'cms_delete', id: item.id }); setNotice(result.ok ? { text: 'Obrisano.' } : { text: errorText(result), error: true }); load(); };
  const toggleHidden = async key => { const next = hidden.includes(key) ? hidden.filter(item => item !== key) : [...hidden, key]; const result = await api({ action: 'settings_save', key: 'hidden_cards', value: next }); if (result.ok) setHidden(next); setNotice(result.ok ? { text: 'Spremljeno.' } : { text: errorText(result), error: true }); };
  const base = window.I18N?.hr || {};
  const builtIn = kind !== 'form' ? Object.keys(base).filter(key => new RegExp(`^portalCards\\.${VIEW_OF_KIND[kind]}\\.\\d+\\|title$`).test(key)).map(key => ({ key: key.split('|')[0].replace('portalCards.', ''), title: base[key] })) : [];
  const list = (items || []).filter(item => item.kind === kind);
  return <div data-testid={onlyForms ? 'admin-forms' : 'admin-content'}>
    {!onlyForms && <div className="mb-4 flex flex-wrap gap-2">{Object.entries(KINDS).filter(([key]) => key !== 'form').map(([key, label]) => <button key={key} onClick={() => { setKind(key); setEditing(null); }} className={cx('rounded-full px-3 py-1.5 text-[13px]', kind === key ? 'bg-ink text-white' : 'border border-line bg-white')}>{label}</button>)}</div>}
    {onlyForms && <p className="mb-4 text-[14px] text-ink-soft">Ovdje dodaješ službene obrasce (poveznice na stranice institucija). Neslužbeni predlošci (izjave, ugovori, punomoći) su u kodu (templates.js) i nisu pravno provjereni.</p>}
    {editing ? <ItemEditor item={editing} onSave={save} onCancel={() => setEditing(null)} /> : <button className={btn} onClick={() => setEditing(emptyItem(kind))}>+ Novi zapis: {KINDS[kind]}</button>}
    <h3 className="mt-6 text-[15px] font-semibold">Zapisi iz administracije</h3>
    {!list.length && <p className="mt-2 text-[14px] text-ink-soft">Još nema zapisa.</p>}
    <ul className="mt-2 space-y-2">{list.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-line bg-white px-4 py-3 text-[14px]"><div><p className="font-medium">{item.content?.hr?.title}</p><p className="text-[12px] text-ink-faint">{item.status === 'published' ? 'Objavljeno' : item.status === 'draft' ? 'Skica' : 'Arhivirano'} · {item.legal_status ? LEGAL[item.legal_status] : ''} · jezici: {LANGS.filter(([code]) => item.content?.[code]?.title).map(([code]) => code).join(', ')} · {fmt(item.updated_at)}</p></div><div className="flex gap-2"><button className={btn2} onClick={() => setEditing(item)}>Uredi</button><button className="text-[13px] text-red-700 underline" onClick={() => remove(item)}>Obriši</button></div></li>)}</ul>
    {builtIn.length > 0 && <><h3 className="mt-6 text-[15px] font-semibold">Ugrađeni članci (iz koda)</h3><p className="mt-1 text-[13px] text-ink-soft">Tekst uređuješ kroz Prijevode, a članak možeš sakriti s portala.</p>
    <ul className="mt-2 space-y-2">{builtIn.map(entry => <li key={entry.key} className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-line bg-white px-4 py-3 text-[14px]"><div><p className={cx('font-medium', hidden.includes(entry.key) && 'line-through opacity-60')}>{entry.title}</p><p className="text-[12px] text-ink-faint">{entry.key}{hidden.includes(entry.key) ? ' · skriveno' : ''}</p></div><div className="flex gap-2"><button className={btn2} onClick={() => openTranslations(`portalCards.${entry.key}|`)}>Uredi tekst</button><button className={btn2} onClick={() => toggleHidden(entry.key)}>{hidden.includes(entry.key) ? 'Prikaži' : 'Sakrij'}</button></div></li>)}</ul></>}
  </div>;
}

// ---------- Prijevodi i početna stranica ----------
function loadDictionaries() {
  return Promise.all(LANGS.map(([code]) => window.I18N?.[code] ? null : new Promise(resolve => { const script = document.createElement('script'); script.src = `/i18n/${code}.js`; script.onload = resolve; script.onerror = resolve; document.head.appendChild(script); })));
}
function Translations({ api, setNotice, initialFilter, lockedPrefix, title }) {
  const [ready, setReady] = useState(false); const [overrides, setOverrides] = useState({}); const [lang, setLang] = useState('hr'); const [query, setQuery] = useState(initialFilter || ''); const [page, setPage] = useState(0); const [drafts, setDrafts] = useState({});
  const load = async () => { const result = await api({ action: 'overrides_list' }); const map = {}; for (const row of result.overrides || []) map[`${row.lang}::${row.key}`] = row.value; setOverrides(map); };
  useEffect(() => { loadDictionaries().then(() => setReady(true)); load(); }, []);
  useEffect(() => { setQuery(initialFilter || ''); setPage(0); }, [initialFilter]);
  const base = window.I18N?.hr || {};
  const keys = useMemo(() => Object.keys(base).filter(key => (!lockedPrefix || key.startsWith(lockedPrefix)) && (!query || key.toLowerCase().includes(query.toLowerCase()) || String(base[key]).toLowerCase().includes(query.toLowerCase()) || String(window.I18N?.[lang]?.[key] || '').toLowerCase().includes(query.toLowerCase()))), [ready, query, lang, lockedPrefix]);
  const shown = keys.slice(page * 40, page * 40 + 40);
  const save = async (key, value) => { const result = await api({ action: 'override_save', lang, key, value }); setNotice(result.ok ? { text: value ? 'Spremljeno. Na portalu unutar oko minute.' : 'Vraćen izvorni tekst.' } : { text: errorText(result), error: true }); if (result.ok) { setDrafts(previous => { const next = { ...previous }; delete next[`${lang}::${key}`]; return next; }); load(); } };
  if (!ready) return <p className="text-[14px] text-ink-soft">Učitavam tekstove…</p>;
  return <div data-testid="admin-translations">
    {title && <p className="mb-3 text-[14px] text-ink-soft">{title}</p>}
    <div className="mb-4 flex flex-wrap items-center gap-2"><select className="rounded-[10px] border border-line bg-white px-3 py-2 text-[14px]" value={lang} onChange={event => { setLang(event.target.value); setPage(0); }}>{LANGS.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select><input className="min-w-[240px] flex-1 rounded-[10px] border border-line bg-white px-3 py-2 text-[14px]" placeholder="Traži po tekstu ili ključu…" value={query} onChange={event => { setQuery(event.target.value); setPage(0); }} /><span className="text-[13px] text-ink-soft">{keys.length} tekstova</span></div>
    <ul className="space-y-2">{shown.map(key => { const id = `${lang}::${key}`; const current = overrides[id]; const original = lang === 'hr' ? base[key] : (window.I18N?.[lang]?.[key] ?? base[key]); const value = drafts[id] ?? current ?? original; return <li key={key} className="rounded-[12px] border border-line bg-white p-3">
      <p className="font-mono text-[11px] text-ink-faint">{key}{current !== undefined && <span className="ml-2 rounded bg-coral-light px-1.5 text-coral-dark">izmijenjeno</span>}</p>
      {lang !== 'hr' && <p className="mt-1 text-[12px] text-ink-soft">HR: {base[key]}</p>}
      <textarea rows={Math.min(8, Math.max(1, Math.ceil(String(value).length / 90)))} className={cx(input, 'mt-1')} value={value} onChange={event => setDrafts({ ...drafts, [id]: event.target.value })} />
      <div className="mt-1 flex gap-2">{drafts[id] !== undefined && <button className={btn} onClick={() => save(key, drafts[id])}>Spremi</button>}{current !== undefined && <button className={btn2} onClick={() => save(key, '')}>Vrati izvorno</button>}</div>
    </li>; })}</ul>
    <div className="mt-4 flex gap-2">{page > 0 && <button className={btn2} onClick={() => setPage(page - 1)}>← Prethodno</button>}{(page + 1) * 40 < keys.length && <button className={btn2} onClick={() => setPage(page + 1)}>Sljedeće →</button>}</div>
  </div>;
}

// ---------- Postavke ----------
function Settings({ api, setNotice }) {
  const [settings, setSettings] = useState(null);
  const load = async () => { const result = await api({ action: 'settings_get' }); setSettings(result.ok ? result.settings : {}); };
  useEffect(() => { load(); }, []);
  const save = async (key, value) => { const result = await api({ action: 'settings_save', key, value }); setNotice(result.ok ? { text: 'Spremljeno. Na portalu unutar oko minute.' } : { text: errorText(result), error: true }); if (result.ok) load(); };
  if (!settings) return <p className="text-[14px] text-ink-soft">Učitavam…</p>;
  const contact = settings.contact || {}; const features = settings.features || {}; const services = settings.services || {}; const prices = Array.isArray(settings.prices) ? settings.prices : [];
  return <div className="space-y-6" data-testid="admin-settings">
    <SettingsBox title="Kontakt podaci (prikazuju se na početnoj i u podnožju)" onSave={value => save('contact', value)} initial={{ email: contact.email || '', phone: contact.phone || '', whatsapp: contact.whatsapp || '', address: contact.address || '' }} fields={[['email', 'E-mail'], ['phone', 'Telefon'], ['whatsapp', 'WhatsApp (npr. +420 777 000 000)'], ['address', 'Adresa']]} />
    <section className="rounded-[16px] border border-line bg-white p-4"><h3 className="font-semibold">Funkcionalnosti</h3><p className="mt-1 text-[13px] text-ink-soft">AI chat, stvarna naplata, pretplate i javni oglasi korisnika su isključeni u kodu i ne mogu se uključiti odavde dok ne budu dovršeni.</p>
      <label className="mt-3 flex items-center gap-2 text-[14px]"><input type="checkbox" checked={features.orders !== false} onChange={event => save('features', { ...features, orders: event.target.checked })} />Prikaži plaćena objašnjenja dokumenata (demo narudžbe)</label>
      <label className="mt-2 flex items-center gap-2 text-[14px]"><input type="checkbox" checked={features.cv === true} onChange={event => save('features', { ...features, cv: event.target.checked })} />CV / biografija (trenutačno samo stranica „Uskoro”)</label></section>
    <SettingsBox title="Cijene objašnjenja (Kč, cijeli broj). Prazno = fiktivna demo cijena." onSave={value => save('services', { payslip: { price: value.payslip === '' ? null : parseInt(value.payslip, 10), demoPrice: services.payslip?.demoPrice ?? 299 }, contract: { price: value.contract === '' ? null : parseInt(value.contract, 10), demoPrice: services.contract?.demoPrice ?? 499 } })} initial={{ payslip: services.payslip?.price ?? '', contract: services.contract?.price ?? '' }} fields={[['payslip', 'Objašnjenje platne liste'], ['contract', 'Objašnjenje ugovora o radu']]} />
    <PriceList prices={prices} onSave={value => save('prices', value)} />
  </div>;
}
function SettingsBox({ title, fields, initial, onSave }) {
  const [value, setValue] = useState(initial);
  return <section className="rounded-[16px] border border-line bg-white p-4"><h3 className="font-semibold">{title}</h3><div className="mt-3 grid gap-3 sm:grid-cols-2">{fields.map(([key, label]) => <label key={key} className="block text-[13px]"><span className="mb-1 block font-medium">{label}</span><input className={input} value={value[key]} onChange={event => setValue({ ...value, [key]: event.target.value })} /></label>)}</div><button className={cx(btn, 'mt-3')} onClick={() => onSave(value)}>Spremi</button></section>;
}
function PriceList({ prices, onSave }) {
  const [rows, setRows] = useState(prices.length ? prices : []);
  return <section className="rounded-[16px] border border-line bg-white p-4"><h3 className="font-semibold">Cjenik ostale pomoći (budući)</h3><p className="mt-1 text-[13px] text-ink-soft">Dok je prazan, na početnoj se prikazuju fiktivne cijene s oznakom. Naziv upiši na hrvatskom; ostali jezici nisu obavezni.</p>
    {rows.map((row, index) => <div key={index} className="mt-2 grid gap-2 sm:grid-cols-[1fr_160px_auto]"><input className={input} placeholder="Naziv usluge" value={row.exyu || ''} onChange={event => setRows(rows.map((item, i) => i === index ? { ...item, exyu: event.target.value, hr: event.target.value } : item))} /><input className={input} placeholder="npr. od 300 Kč" value={row.price || ''} onChange={event => setRows(rows.map((item, i) => i === index ? { ...item, price: event.target.value } : item))} /><button className={btn2} onClick={() => setRows(rows.filter((_, i) => i !== index))}>Ukloni</button></div>)}
    <div className="mt-3 flex gap-2"><button className={btn2} onClick={() => setRows([...rows, { id: `p${Date.now()}`, exyu: '', ro: '', price: '' }])}>+ Stavka</button><button className={btn} onClick={() => onSave(rows.filter(row => row.exyu && row.price).map(row => ({ ...row, ro: row.ro || row.exyu })))}>Spremi cjenik</button></div></section>;
}

// ---------- GDPR, e-mail, audit, čuvanje ----------
function Gdpr({ api, setNotice }) {
  const [rows, setRows] = useState(null);
  const load = async () => { const result = await api({ action: 'gdpr_list' }); setRows(result.ok ? result.requests : []); };
  useEffect(() => { load(); }, []);
  const update = async (row, status) => { const note = window.prompt('Bilješka (nije obavezno):', row.admin_note || '') ?? row.admin_note; const result = await api({ action: 'gdpr_update', id: row.id, status, admin_note: note }); setNotice(result.ok ? { text: 'Spremljeno.' } : { text: errorText(result), error: true }); load(); };
  if (!rows) return <p className="text-[14px] text-ink-soft">Učitavam…</p>;
  return <div data-testid="admin-gdpr"><p className="mb-3 text-[14px] text-ink-soft">Rok za odgovor je najviše mjesec dana. Brisanje izvrši u kartici Korisnici (Obriši). Pristup podacima korisnik dobiva sam (izvoz u svom računu); takvi zahtjevi se bilježe automatski.</p>
    {!rows.length && <p className="text-[14px] text-ink-soft">Nema zahtjeva.</p>}
    <ul className="space-y-2">{rows.map(row => <li key={row.id} className="rounded-[12px] border border-line bg-white p-3 text-[14px]"><p><b>{GDPR_KIND[row.kind]}</b> · {row.email || '(obrisan račun)'} · {fmt(row.created_at)} · <span className="rounded bg-paper px-1.5">{GDPR_STATUS[row.status]}</span></p>{row.message && <p className="mt-1 text-ink-soft">{row.message}</p>}{row.admin_note && <p className="mt-1 text-ink-faint">Bilješka: {row.admin_note}</p>}<div className="mt-2 flex gap-2">{['u_obradi', 'rijeseno', 'odbijeno'].map(status => <button key={status} className={btn2} onClick={() => update(row, status)}>{GDPR_STATUS[status]}</button>)}</div></li>)}</ul></div>;
}
function Email({ api, setNotice }) {
  const [data, setData] = useState(null);
  const load = async () => { const result = await api({ action: 'notifications_list' }); setData(result.ok ? result : { entries: [] }); };
  useEffect(() => { load(); }, []);
  const test = async () => { const result = await api({ action: 'test_email' }); setNotice(result.sent ? { text: 'Testna poruka poslana.' } : { text: 'Poruka nije poslana. Provjeri RESEND_API_KEY i MAIL_TEST_RECIPIENT (vidi DEPLOYMENT_GUIDE.md).', error: true }); load(); };
  if (!data) return <p className="text-[14px] text-ink-soft">Učitavam…</p>;
  const mail = data.mail || {};
  return <div data-testid="admin-email"><section className="rounded-[16px] border border-line bg-white p-4 text-[14px]"><p>Način slanja: <b>{mail.mode === 'test' ? 'TEST (sve poruke idu samo na testnu adresu)' : mail.mode === 'live' ? 'STVARNO slanje korisnicima' : 'isključeno'}</b></p><p className="mt-1">Resend ključ: {mail.apiKey ? 'postavljen' : <b className="text-red-700">nije postavljen</b>} · Testna adresa: {mail.testRecipient ? 'postavljena' : <b className="text-red-700">nije postavljena</b>} · Pošiljatelj: {mail.from}</p><button className={cx(btn, 'mt-3')} onClick={test}>Pošalji testnu poruku</button></section>
    <table className="mt-4 w-full text-left text-[13px]"><thead><tr className="border-b border-line text-ink-soft"><th className="py-2">Vrijeme</th><th>Vrsta</th><th>Broj</th><th>Jezik</th><th>Stanje</th><th>Detalj</th></tr></thead><tbody>{(data.entries || []).map(row => <tr key={row.id} className="border-b border-line"><td className="py-1.5">{fmt(row.created_at)}</td><td>{row.kind}</td><td>{row.ref || ''}</td><td>{row.language}</td><td>{{ sent: 'poslano', redirected: 'poslano na testnu adresu', skipped: 'preskočeno', failed: 'greška' }[row.status]}</td><td>{row.detail || ''}</td></tr>)}</tbody></table></div>;
}
function Audit({ api }) {
  const [rows, setRows] = useState(null);
  useEffect(() => { api({ action: 'audit_list' }).then(result => setRows(result.entries || [])); }, []);
  if (!rows) return <p className="text-[14px] text-ink-soft">Učitavam…</p>;
  return <table className="w-full text-left text-[13px]" data-testid="admin-audit"><thead><tr className="border-b border-line text-ink-soft"><th className="py-2">Vrijeme</th><th>Tko</th><th>Radnja</th><th>Cilj</th><th>Detalji</th></tr></thead><tbody>{rows.map(row => <tr key={row.id} className="border-b border-line align-top"><td className="py-1.5">{fmt(row.created_at)}</td><td>{row.actor_email || 'sustav'}</td><td>{row.action}</td><td>{row.target_type} {row.target_id ? String(row.target_id).slice(0, 12) : ''}</td><td className="max-w-[320px] break-words text-ink-soft">{row.details ? JSON.stringify(row.details) : ''}</td></tr>)}</tbody></table>;
}
function Retention({ api, setNotice }) {
  const [days, setDays] = useState(365); const [preview, setPreview] = useState(null);
  const check = async () => { const result = await api({ action: 'retention_preview', days: Number(days) }); if (result.ok) setPreview(result); else setNotice({ text: errorText(result), error: true }); };
  const purge = async () => { if (!window.confirm(`Trajno obrisati ${preview.documents} dokumenata iz zatvorenih upita starijih od ${days} dana?`)) return; const result = await api({ action: 'retention_purge', days: Number(days) }); setNotice(result.ok ? { text: `Obrisano ${result.documents} dokumenata.` } : { text: errorText(result), error: true }); setPreview(null); };
  return <section className="rounded-[16px] border border-line bg-white p-4 text-[14px]" data-testid="admin-retention"><h3 className="font-semibold">Brisanje starih dokumenata</h3><p className="mt-1 text-ink-soft">Briše samo dokumente iz ZATVORENIH upita starijih od zadanog broja dana. Upit i odgovori ostaju. Rok čuvanja mora odrediti vlasnik i navesti ga u politici privatnosti.</p><div className="mt-3 flex items-center gap-2"><input type="number" min={30} max={3650} className={cx(input, 'w-32')} value={days} onChange={event => { setDays(event.target.value); setPreview(null); }} /><span>dana</span><button className={btn2} onClick={check}>Provjeri</button>{preview && preview.documents > 0 && <button className={btn} onClick={purge}>Obriši {preview.documents} dokumenata</button>}</div>{preview && <p className="mt-2">Pronađeno: {preview.cases} upita, {preview.documents} dokumenata.</p>}</section>;
}

// ---------- Okvir ----------
const TABS = [['overview', 'Pregled'], ['cases', 'Upiti'], ['orders', 'Narudžbe'], ['users', 'Korisnici'], ['content', 'Sadržaj'], ['forms', 'Obrasci'], ['home', 'Početna'], ['translations', 'Prijevodi'], ['settings', 'Postavke'], ['gdpr', 'GDPR'], ['email', 'E-mail'], ['retention', 'Čuvanje podataka'], ['audit', 'Audit log']];
function AdminApp() {
  const [session, setSession] = useState(null); const [booting, setBooting] = useState(true); const [access, setAccess] = useState(null);
  const [tab, setTab] = useState(() => (window.location.hash.slice(1) || 'overview')); const [data, setData] = useState(null); const [notice, setNotice] = useState(null);
  const [translationFilter, setTranslationFilter] = useState('');
  const api = useApi(session);
  useEffect(() => { (async () => { try { const sb = await client(); const { data: current } = await sb.auth.getSession(); setSession(current.session); sb.auth.onAuthStateChange((_event, next) => setSession(next)); } catch {} setBooting(false); })(); }, []);
  useEffect(() => { if (!session) { setAccess(null); return; } api({ action: 'me' }).then(setAccess); }, [session?.access_token]);
  const reload = async () => { const result = await api({ action: 'overview' }); if (result.ok) setData(result); else setNotice({ text: errorText(result), error: true }); };
  useEffect(() => { if (access?.admin) reload(); }, [access?.admin]);
  useEffect(() => { window.location.hash = tab; setNotice(null); }, [tab]);
  const logout = async () => { const sb = await client(); await sb.auth.signOut(); setSession(null); };
  if (booting) return <p className="p-8 text-[14px] text-ink-soft">Učitavam…</p>;
  if (!session) return <Login onSession={setSession} />;
  if (!access) return <p className="p-8 text-[14px] text-ink-soft">Provjeravam pristup…</p>;
  if (access.code === 'mfa_required') return <Mfa onDone={next => setSession(next)} logout={logout} />;
  if (!access.admin) return <div className="mx-auto mt-16 max-w-md rounded-[20px] bg-white p-6 shadow-card"><h1 className="font-display text-2xl font-semibold">Nema pristupa</h1><p className="mt-2 text-[14px] text-ink-soft">{errorText(access)}</p><button className={cx(btn2, 'mt-4')} onClick={logout}>Odjava</button></div>;
  const counts = { novo: (data?.cases || []).filter(item => item.status === 'novo').length, open: (data?.cases || []).filter(item => item.status !== 'zatvoreno').length };
  return <div className="min-h-screen">
    <header className="border-b border-line bg-white"><div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-3"><a href="/" className="font-display text-[18px] font-semibold">Balkan<span className="text-coral">CZ</span> <span className="text-ink-soft">Admin</span></a><div className="flex items-center gap-3 text-[13px] text-ink-soft"><span>{access.email}</span><button className={btn2} onClick={logout}>Odjava</button></div></div>
    <nav className="mx-auto flex max-w-[1200px] flex-wrap gap-1 px-5 pb-2" aria-label="Administracija">{TABS.map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={cx('shrink-0 rounded-full px-3 py-1.5 text-[13px]', tab === key ? 'bg-ink text-white' : 'text-ink-soft hover:bg-paper')}>{label}{key === 'cases' && counts.novo > 0 ? ` (${counts.novo})` : ''}</button>)}</nav></header>
    <main className="mx-auto max-w-[1200px] px-5 py-6">
      <Notice notice={notice} />
      {tab === 'overview' && <div className="grid gap-3 sm:grid-cols-3" data-testid="admin-overview">{[['Novi upiti', counts.novo, 'cases'], ['Otvoreni upiti', counts.open, 'cases'], ['Narudžbe', (data?.orders || []).length, 'orders']].map(([label, value, target]) => <button key={label} onClick={() => setTab(target)} className="rounded-[16px] border border-line bg-white p-5 text-left"><p className="text-[13px] text-ink-soft">{label}</p><p className="mt-1 font-display text-3xl font-semibold">{data ? value : '…'}</p></button>)}<p className="text-[13px] text-ink-soft sm:col-span-3">Brojevi su iz baze, bez procjena. Upute: ADMIN_GUIDE.md u repozitoriju.</p></div>}
      {tab === 'cases' && <Cases api={api} data={data} reload={reload} setNotice={setNotice} />}
      {tab === 'orders' && <Orders api={api} data={data} reload={reload} setNotice={setNotice} />}
      {tab === 'users' && <Users api={api} me={session.user} setNotice={setNotice} />}
      {tab === 'content' && <Content api={api} setNotice={setNotice} openTranslations={filter => { setTranslationFilter(filter); setTab('translations'); }} />}
      {tab === 'forms' && <Content api={api} setNotice={setNotice} onlyForms openTranslations={() => {}} />}
      {tab === 'home' && <Translations api={api} setNotice={setNotice} lockedPrefix="copy|home." title="Tekstovi početne stranice (naslov, crna polja, Kako funkcionira, pomoć…). Odaberi jezik i uredi tekst." />}
      {tab === 'translations' && <Translations api={api} setNotice={setNotice} initialFilter={translationFilter} />}
      {tab === 'settings' && <Settings api={api} setNotice={setNotice} />}
      {tab === 'gdpr' && <Gdpr api={api} setNotice={setNotice} />}
      {tab === 'email' && <Email api={api} setNotice={setNotice} />}
      {tab === 'retention' && <Retention api={api} setNotice={setNotice} />}
      {tab === 'audit' && <Audit api={api} />}
    </main>
  </div>;
}

ReactDOM.createRoot(document.getElementById('root')).render(<AdminApp />);
