// Input normalisation + validation helpers (pure, DOM-free, unit-tested).

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/** Converts Arabic-Indic / Persian digits and Arabic separators to ASCII. */
export function normalizeDigits(s) {
  return String(s ?? '')
    .replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d))
    .replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d))
    .replace(/٫/g, '.').replace(/٬/g, '').replace(/،/g, ',');
}

/** Parses a user-typed decimal ("120", "١٢٠", "120,5", "120.5"). Returns NaN if invalid. */
export function parseDecimal(s) {
  const v = normalizeDigits(s).trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(v)) return NaN;
  return Number(v);
}

/** Egyptian mobile: 01[0125]XXXXXXXX, also accepts +20 / 0020 / 20 prefixes. Returns normalised 01XXXXXXXXX or null. */
export function normalizeEgMobile(s) {
  let v = normalizeDigits(s).replace(/[\s\-().]/g, '');
  v = v.replace(/^\+?(00)?20/, '0');
  if (/^1[0125]\d{8}$/.test(v)) v = `0${v}`;
  return /^01[0125]\d{8}$/.test(v) ? v : null;
}

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s).trim());

/** 01012345678 -> 201012345678 (wa.me format). */
export const toWaNumber = (mobile) => `20${mobile.slice(1)}`;
