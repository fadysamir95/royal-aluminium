// Delivery layer for quotation / contact requests. Single integration point for a future backend:
// set SITE.api.quotationEndpoint / contactEndpoint to a URL that accepts POST JSON.
// The backend must RE-CALCULATE prices (js/pricing/engine.js can run on the server) and never trust `estimate`.

import { SITE } from '../config/site.js';

const STORE = 'royal-requests';

function save(kind, payload) {
  try {
    const all = JSON.parse(localStorage.getItem(STORE) || '[]');
    all.push({ kind, savedAt: new Date().toISOString(), payload });
    localStorage.setItem(STORE, JSON.stringify(all.slice(-30)));
  } catch { /* storage unavailable */ }
}

/** Email the request to the workshop through Formgong (success only when the server answers success: true). */
async function sendFormgong(payload, text) {
  const { endpoint, accessKey } = SITE.api.formgong;
  const c = payload.customer;
  const fd = new FormData();
  fd.append('access_key', accessKey);
  fd.append('subject', `طلب عرض سعر ${payload.ref} - ${c.name}`);
  fd.append('name', c.name);
  fd.append('mobile', c.mobile);
  if (c.whatsapp) fd.append('whatsapp', c.whatsapp);
  fd.append('area', c.area || '');
  fd.append('reference', payload.ref);
  // The estimate inside the text is for reference only: the workshop confirms the final price.
  fd.append('message', text);
  fd.append('request_json', JSON.stringify(payload));
  try {
    const res = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: fd });
    const data = await res.json().catch(() => null);
    return data && data.success === true ? { delivered: true } : { delivered: false, error: `Formgong HTTP ${res.status}` };
  } catch (e) {
    return { delivered: false, error: String(e) };
  }
}

/** @returns {Promise<{delivered: boolean, ref?: string, error?: string}>} */
export async function deliver(kind, payload, text = '') {
  save(kind, payload);
  const url = SITE.api[`${kind}Endpoint`];
  if (!url) {
    const fg = SITE.api.formgong;
    if (kind === 'quotation' && fg && fg.accessKey) return sendFormgong(payload, text);
    return { delivered: false };
  }
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) return { delivered: false, error: `HTTP ${res.status}` };
    const data = await res.json().catch(() => ({}));
    return { delivered: true, ref: data.ref };
  } catch (e) {
    return { delivered: false, error: String(e) };
  }
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/** Client-side request reference: RYL-YYMMDD-XXXX. A backend should issue the authoritative number. */
export function newReference(now = new Date()) {
  const d = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `RYL-${d}-${[...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join('')}`;
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove(); return ok;
  }
}
