// Money is stored as integers in the smallest currency unit (haléře for CZK). No floating point arithmetic on amounts.
const CZK_MINOR = 100;

function assertMinor(value, label = 'amount') {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`${label} must be a non-negative integer in minor units`);
  return value;
}
const czkToMinor = czk => { if (!Number.isSafeInteger(czk) || czk < 0) throw new Error('CZK must be a whole non-negative number'); return czk * CZK_MINOR; };
function formatMinor(minor, currency = 'CZK') {
  assertMinor(minor);
  const whole = Math.floor(minor / CZK_MINOR);
  const cents = String(minor % CZK_MINOR).padStart(2, '0');
  return `${String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${cents} ${currency === 'CZK' ? 'Kč' : currency}`;
}

module.exports = { CZK_MINOR, assertMinor, czkToMinor, formatMinor };
