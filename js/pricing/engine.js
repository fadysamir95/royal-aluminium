// Pure pricing engine. No DOM, no i18n, no browser APIs: usable in the browser, in Node tests and
// later on a backend (re-run the same function server-side to validate prices).
//
// calculateQuotation(items, pricing, catalog, options) -> breakdown
//   items:   [{ id, productId, qty, width, height (cm), profileId, openingId, glassId, options: {id: qty|true} }]
//   pricing: shape of config/pricing.js
//   catalog: { PRODUCT_MAP } (only used for validation of limits)
//   options: { installation: boolean }

export const formulas = {
  // Named custom formulas: (ctx) => EGP per unit. Register more here or pass `formulas` in options.
  // ctx = { areaM2, perimeterM, widthM, heightM, base }
};

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const round = (n) => Math.round(n);

/** Geometry of a single piece, in meters. */
export function geometry(widthCm, heightCm) {
  const widthM = widthCm / 100;
  const heightM = heightCm / 100;
  return { widthM, heightM, areaM2: widthM * heightM, perimeterM: 2 * (widthM + heightM), qty: 1 };
}

/**
 * Price a single charge for a context.
 * @returns {{ amount: number } | { missing: true, reason: string }}
 */
export function priceCharge(charge, ctx, fns = formulas) {
  if (!charge) return { missing: true, reason: 'no-config' };
  switch (charge.method) {
    case 'manual':
      return { missing: true, reason: 'manual' };
    case 'sqm': {
      if (!isNum(charge.rate)) return { missing: true, reason: 'no-rate' };
      const area = Math.max(ctx.areaM2, charge.minArea || 0);
      return { amount: area * charge.rate };
    }
    case 'linear': {
      if (!isNum(charge.rate)) return { missing: true, reason: 'no-rate' };
      const basis = charge.basis || 'perimeter';
      const len = basis === 'width' ? ctx.widthM : basis === 'height' ? ctx.heightM : ctx.perimeterM;
      return { amount: Math.max(len, charge.minLength || 0) * charge.rate };
    }
    case 'unit':
      if (!isNum(charge.rate)) return { missing: true, reason: 'no-rate' };
      return { amount: charge.rate * (ctx.qty || 1) };
    case 'fixed':
      if (!isNum(charge.amount)) return { missing: true, reason: 'no-rate' };
      return { amount: charge.amount };
    case 'percent':
      if (!isNum(charge.value)) return { missing: true, reason: 'no-rate' };
      return { amount: ((ctx.base || 0) * charge.value) / 100 };
    case 'formula': {
      const fn = fns[charge.formula];
      if (typeof fn !== 'function') return { missing: true, reason: 'no-formula' };
      const v = fn(ctx, charge);
      return isNum(v) ? { amount: v } : { missing: true, reason: 'formula-failed' };
    }
    default:
      return { missing: true, reason: 'unknown-method' };
  }
}

export function validateItemShape(item, product) {
  const errors = [];
  if (!product) return ['product'];
  if (!isNum(item.width) || item.width < product.limits.minW || item.width > product.limits.maxW) errors.push('width');
  if (!isNum(item.height) || item.height < product.limits.minH || item.height > product.limits.maxH) errors.push('height');
  if (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > 100) errors.push('qty');
  return errors;
}

export function priceItem(item, pricing, catalog, fns = formulas) {
  const product = catalog.PRODUCT_MAP[item.productId];
  const invalid = validateItemShape(item, product);
  const line = {
    itemId: item.id, productId: item.productId, qty: item.qty,
    components: [], missing: [], unitPrice: null, subtotal: null,
    status: 'priced', invalid,
  };
  if (invalid.length) { line.status = 'invalid'; return line; }

  const g = geometry(item.width, item.height);
  const add = (key, id, res) => {
    if (res.missing) { line.missing.push({ key, id, reason: res.reason }); return 0; }
    const amount = res.amount;
    line.components.push({ key, id, amount: round(amount) });
    return amount;
  };

  // 1. product base
  const baseRes = priceCharge(pricing.products[item.productId], g, fns);
  let base = add('product', item.productId, baseRes);

  // 2. profile adjustment (scales the base)
  if (item.profileId && !baseRes.missing) {
    const prof = pricing.profileOverrides?.[item.productId]?.[item.profileId] ?? pricing.profiles[item.profileId];
    if (!prof) line.missing.push({ key: 'profile', id: item.profileId, reason: 'no-config' });
    else if (prof.method === 'multiplier') {
      if (!isNum(prof.value)) line.missing.push({ key: 'profile', id: item.profileId, reason: 'no-rate' });
      else {
        const adj = base * (prof.value - 1);
        line.components.push({ key: 'profile', id: item.profileId, amount: round(adj) });
        base += adj;
      }
    } else {
      base += add('profile', item.profileId, priceCharge(prof, { ...g, base }, fns));
    }
  } else if (item.profileId && baseRes.missing) {
    // product itself unpriced: profile cannot be evaluated
  }

  let unit = base;
  const ctx = { ...g, base };

  // 3. opening system
  if (item.openingId) unit += add('opening', item.openingId, priceCharge(pricing.openings[item.openingId], ctx, fns));
  // 4. glass
  if (item.glassId) unit += add('glass', item.glassId, priceCharge(pricing.glass[item.glassId], ctx, fns));
  // 5. options
  for (const [id, v] of Object.entries(item.options || {})) {
    const q = v === true ? 1 : Number(v);
    if (!q) continue;
    const res = priceCharge(pricing.options[id], { ...ctx, qty: q }, fns);
    unit += add('option', id, res);
  }

  line.unitPrice = round(unit);
  line.subtotal = line.unitPrice * item.qty;
  if (line.missing.length) { line.status = 'manual'; line.unitPrice = null; line.subtotal = null; }
  return line;
}

export function calculateQuotation(items, pricing, catalog, opts = {}) {
  const fns = { ...formulas, ...(opts.formulas || {}) };
  const lines = items.map((it) => priceItem(it, pricing, catalog, fns));

  const priced = lines.filter((l) => l.status === 'priced');
  const itemsSubtotal = priced.reduce((s, l) => s + l.subtotal, 0);
  const hasManual = lines.some((l) => l.status !== 'priced');

  const totals = items.reduce((t, it, i) => {
    if (lines[i].invalid.length) return t;
    const g = geometry(it.width, it.height);
    t.area += g.areaM2 * it.qty; t.perimeter += g.perimeterM * it.qty; t.qty += it.qty;
    return t;
  }, { area: 0, perimeter: 0, qty: 0 });
  const qctx = { areaM2: totals.area, perimeterM: totals.perimeter, widthM: 0, heightM: 0, qty: totals.qty, base: itemsSubtotal };

  const charges = [];
  const addCharge = (key, cfg, enabled, label) => {
    if (!cfg || !enabled) return;
    const res = priceCharge(cfg.charge ?? cfg, qctx, fns);
    if (res.missing) { charges.push({ key, label, status: 'manual', amount: null }); return; }
    let amount = res.amount;
    if (isNum(cfg.minimum)) amount = Math.max(amount, cfg.minimum);
    if (isNum(cfg.freeAbove) && itemsSubtotal >= cfg.freeAbove) amount = 0;
    charges.push({ key, label, status: 'priced', amount: round(amount) });
  };
  const hasItems = totals.qty > 0;
  addCharge('installation', pricing.installation, hasItems && !!opts.installation);
  addCharge('transport', pricing.transport, hasItems && (opts.transport ?? true));
  for (const ex of pricing.extras || []) addCharge(`extra:${ex.id}`, ex, hasItems && ex.enabled !== false, ex.label);

  const chargesManual = charges.some((c) => c.status === 'manual');
  const chargesTotal = charges.reduce((s, c) => s + (c.amount || 0), 0);

  const status = !items.length ? 'empty' : hasManual || chargesManual ? 'manual' : 'priced';
  return {
    currency: pricing.meta.currency,
    isSample: !!pricing.meta.isSample,
    version: pricing.meta.version,
    status,
    lines,
    itemsSubtotal,
    charges,
    total: status === 'priced' ? itemsSubtotal + chargesTotal : null,
    partialTotal: itemsSubtotal + chargesTotal, // priced portion only (never shown as the final total when status is manual)
    totals,
  };
}
