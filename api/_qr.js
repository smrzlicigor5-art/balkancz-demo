// Czech QR payment (SPD format) and bank statement matching. No money moves here: it builds the QR text and recognises
// incoming payments in a statement the owner exports from internet banking. Test mode only (see docs/DEVELOPMENT_STATUS.md).
// Files starting with "_" in /api are not deployed as separate functions on Vercel.
const { assertMinor } = require('./_money');

// IBAN check: country+check digits moved to the end, letters to numbers, mod 97 must be 1.
function validIban(value) {
  const iban = String(value || '').replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(iban) || iban.length > 34) return false;
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const char of rearranged) {
    const digits = /[A-Z]/.test(char) ? String(char.charCodeAt(0) - 55) : char;
    for (const digit of digits) remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder === 1;
}

// Variable symbol: at most 10 digits. We use a number assigned by the database (payments.variable_symbol), never derived from personal data.
const validVs = vs => /^[1-9][0-9]{0,9}$/.test(String(vs));

const asciiUpper = text => String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 .,\-/]/g, '').toUpperCase().slice(0, 60);

// SPD 1.0: "SPD*1.0*ACC:<IBAN>*AM:<amount with 2 decimals>*CC:CZK*MSG:<text>*X-VS:<vs>". '*' is the separator, so it is removed from texts.
function spdString({ iban, amountMinor, vs, message }) {
  if (!validIban(iban)) throw new Error('invalid IBAN');
  assertMinor(amountMinor, 'amount');
  if (amountMinor <= 0 || amountMinor > 99999999999) throw new Error('invalid amount');
  if (!validVs(vs)) throw new Error('invalid variable symbol');
  const amount = `${Math.floor(amountMinor / 100)}.${String(amountMinor % 100).padStart(2, '0')}`;
  const parts = ['SPD', '1.0', `ACC:${iban.replace(/\s+/g, '').toUpperCase()}`, `AM:${amount}`, 'CC:CZK'];
  const msg = asciiUpper(message).replace(/\*/g, '');
  if (msg) parts.push(`MSG:${msg}`);
  parts.push(`X-VS:${vs}`);
  return parts.join('*');
}

// ---- Statement (CSV) parsing -------------------------------------------------------------------------------------------
// Bank CSV formats differ, so columns are mapped by name: { date, amount, vs, currency }. The owner confirms the mapping on a
// sample (with masked data). Only these four columns are read; names and account numbers of the other side are NOT kept.
function splitCsvLine(line, delimiter) {
  const cells = [];
  let cell = '', quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) { if (ch === '"' && line[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch; }
    else if (ch === '"') quoted = true;
    else if (ch === delimiter) { cells.push(cell); cell = ''; }
    else cell += ch;
  }
  cells.push(cell);
  return cells.map(item => item.trim());
}

// "1 234,56" / "1.234,56" / "1234.56" / "-50,00" -> integer minor units, no floating point.
function parseAmountMinor(text) {
  let value = String(text || '').replace(/[\s ]/g, '').replace(/[A-Za-z]{3}$/, ''); // only a trailing currency code is ignored
  if (!value || !/^[+-]?[0-9.,]+$/.test(value)) return null;
  const negative = value.startsWith('-');
  value = value.replace(/^[+-]/, '');
  const lastComma = value.lastIndexOf(','), lastDot = value.lastIndexOf('.');
  const decimalAt = Math.max(lastComma, lastDot);
  let whole = value, fraction = '00';
  if (decimalAt > -1 && value.length - decimalAt - 1 <= 2 && value.length - decimalAt - 1 > 0) { whole = value.slice(0, decimalAt); fraction = value.slice(decimalAt + 1).padEnd(2, '0'); }
  whole = whole.replace(/[.,]/g, '');
  if (!/^[0-9]+$/.test(whole) || !/^[0-9]{2}$/.test(fraction)) return null;
  const minor = Number(whole) * 100 + Number(fraction);
  return Number.isSafeInteger(minor) ? (negative ? -minor : minor) : null;
}

function parseDate(text) {
  const t = String(text || '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/.exec(t);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
}

function parseStatement(csv, mapping, { delimiter = ';', maxRows = 5000 } = {}) {
  const lines = String(csv || '').split(/\r?\n/).filter(line => line.trim());
  if (!lines.length) return { rows: [], skipped: 0 };
  const header = splitCsvLine(lines[0], delimiter).map(name => name.replace(/^﻿/, '').toLowerCase());
  const index = Object.fromEntries(Object.entries(mapping).map(([key, name]) => [key, header.indexOf(String(name).toLowerCase())]));
  for (const key of ['date', 'amount', 'vs']) if (index[key] < 0) throw new Error(`missing column: ${key}`);
  const rows = [];
  let skipped = 0;
  for (const line of lines.slice(1, maxRows + 1)) {
    const cells = splitCsvLine(line, delimiter);
    const amount = parseAmountMinor(cells[index.amount]);
    const date = parseDate(cells[index.date]);
    const vs = String(cells[index.vs] || '').replace(/^0+/, '');
    const currency = index.currency >= 0 ? String(cells[index.currency] || '').toUpperCase() : 'CZK';
    if (amount === null || !date) { skipped++; continue; }
    rows.push({ date, amount_minor: amount, vs, currency });
  }
  return { rows, skipped };
}

// A credit (positive amount) with a known variable symbol becomes a candidate for payment confirmation.
// Debits, unknown symbols and wrong amounts/currencies never confirm anything; they are reported.
function matchStatement(rows, payments) {
  const byVs = new Map(payments.map(payment => [String(payment.variable_symbol), payment]));
  const confirmed = [], review = [];
  const used = new Set();
  for (const row of rows) {
    if (row.amount_minor <= 0) continue;
    const payment = byVs.get(row.vs);
    if (!payment) { review.push({ ...row, reason: 'unknown_symbol' }); continue; }
    if (payment.status !== 'pending') { review.push({ ...row, payment_id: payment.id, reason: 'not_pending' }); continue; }
    if (used.has(payment.id)) { review.push({ ...row, payment_id: payment.id, reason: 'duplicate_row' }); continue; }
    if (row.currency !== payment.currency || row.amount_minor !== payment.amount_minor) { review.push({ ...row, payment_id: payment.id, reason: 'amount_mismatch' }); continue; }
    used.add(payment.id);
    confirmed.push({ payment_id: payment.id, date: row.date, amount_minor: row.amount_minor, vs: row.vs });
  }
  return { confirmed, review };
}

module.exports = { validIban, validVs, spdString, parseAmountMinor, parseDate, parseStatement, matchStatement };
