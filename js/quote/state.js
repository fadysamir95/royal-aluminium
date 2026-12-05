// Form state for the quotation wizard (no DOM). Persisted in localStorage so users never lose input.
import { PRODUCT_MAP, PROFILE_MAP, profilesFor, openingsFor, glassFor, optionsFor } from '../config/catalog.js';
import { parseDecimal } from '../validation.js';

const KEY = 'royal-quote-draft-v1';
let seq = 0;

export const state = {
  step: 0, // 0 product, 1 measurements, 2 specs, 3 estimate, 4 customer, 5 done
  items: [],
  activeItem: 0,
  installation: false,
  customer: { name: '', mobile: '', whatsapp: '', address: '', area: '', notes: '', contactMethod: 'whatsapp' },
  submitted: null, // { ref, payload, delivered }
};

const uid = () => `it${Date.now().toString(36)}${(seq++).toString(36)}`;

export function defaultsFor(productId) {
  const p = PRODUCT_MAP[productId];
  return {
    profileId: null, // optional: null = "as recommended by the workshop"
    openingId: openingsFor(productId)[0]?.id ?? null,
    glassId: glassFor(productId)[0]?.id ?? null,
    options: {},
    ...(p ? {} : {}),
  };
}

export function newItem(productId, from = {}) {
  return { id: uid(), productId, qty: 1, width: '', height: '', notes: '', ...defaultsFor(productId), ...from };
}

export function addItem(productId, from) {
  const it = newItem(productId, from);
  state.items.push(it);
  state.activeItem = state.items.length - 1;
  return it;
}
export function removeItem(id) {
  state.items = state.items.filter((i) => i.id !== id);
  state.activeItem = Math.min(state.activeItem, Math.max(0, state.items.length - 1));
}
export function duplicateItem(id) {
  const i = state.items.findIndex((x) => x.id === id);
  if (i < 0) return null;
  const copy = { ...structuredClone(state.items[i]), id: uid() };
  state.items.splice(i + 1, 0, copy);
  return copy;
}
export function changeProduct(item, productId) {
  Object.assign(item, defaultsFor(productId), { productId });
}

/** Keeps spec choices valid when opening system changes (e.g. options not valid for that opening). */
export function sanitizeItem(item) {
  if (item.profileId && !profilesFor(item.productId, item.openingId).some((x) => x.id === item.profileId)) item.profileId = null;
  const allowed = new Set(optionsFor(item.productId, item.openingId).map((o) => o.id));
  for (const k of Object.keys(item.options)) if (!allowed.has(k)) delete item.options[k];
}

/** Converts raw form strings into the numeric shape the pricing engine expects. */
export function toEngineItems(items = state.items) {
  return items.map((i) => ({
    id: i.id, productId: i.productId, qty: Number(i.qty),
    width: parseDecimal(i.width), height: parseDecimal(i.height),
    profileId: i.profileId, openingId: i.openingId, glassId: i.glassId, options: i.options,
  }));
}

export function save() {
  try {
    const { items, activeItem, installation, customer } = state;
    localStorage.setItem(KEY, JSON.stringify({ items, activeItem, installation, customer, step: Math.min(state.step, 4) }));
  } catch { /* storage unavailable */ }
}
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!d || !Array.isArray(d.items)) return;
    state.items = d.items.filter((i) => PRODUCT_MAP[i.productId]).map((i) => (i.profileId && !PROFILE_MAP[i.profileId] ? { ...i, profileId: null } : i));
    state.activeItem = d.activeItem || 0;
    state.installation = !!d.installation;
    state.customer = { ...state.customer, ...d.customer };
    state.step = state.items.length ? d.step || 0 : 0;
  } catch { /* ignore corrupt draft */ }
}
export function reset() {
  state.step = 0; state.items = []; state.activeItem = 0; state.installation = false; state.submitted = null;
  state.customer = { ...state.customer, notes: '' };
  save();
}
