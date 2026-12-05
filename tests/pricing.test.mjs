import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateQuotation, priceCharge, geometry } from '../js/pricing/engine.js';
import { PRICING } from '../js/config/pricing.js';
import * as catalog from '../js/config/catalog.js';

const cat = { PRODUCT_MAP: catalog.PRODUCT_MAP };
const item = (o) => ({ id: 'i', qty: 1, options: {}, ...o });

test('geometry', () => {
  const g = geometry(120, 150);
  assert.equal(+g.areaM2.toFixed(6), 1.8);
  assert.equal(+g.perimeterM.toFixed(2), 5.4);
});

test('charge methods', () => {
  const g = geometry(100, 100);
  assert.equal(priceCharge({ method: 'sqm', rate: 100 }, g).amount, 100);
  assert.equal(priceCharge({ method: 'sqm', rate: 100, minArea: 2 }, g).amount, 200);
  assert.equal(priceCharge({ method: 'linear', rate: 10 }, g).amount, 40);
  assert.equal(priceCharge({ method: 'linear', rate: 10, basis: 'width' }, g).amount, 10);
  assert.equal(priceCharge({ method: 'fixed', amount: 50 }, g).amount, 50);
  assert.equal(priceCharge({ method: 'unit', rate: 5 }, { ...g, qty: 3 }).amount, 15);
  assert.equal(priceCharge({ method: 'percent', value: 10 }, { ...g, base: 200 }).amount, 20);
  assert.ok(priceCharge({ method: 'sqm', rate: null }, g).missing);
  assert.ok(priceCharge({ method: 'manual' }, g).missing);
  assert.equal(priceCharge({ method: 'formula', formula: 'x' }, g, { x: () => 7 }).amount, 7);
});

test('full window line with spec, installation and transport', () => {
  const q = calculateQuotation([
    item({ productId: 'window', qty: 2, width: 120, height: 150, profileId: 'series-b', openingId: 'sliding', glassId: 'double',
      options: { handle: 2, 'special-color': true } }),
  ], PRICING, cat, { installation: true });
  // base 3240 *1.15 = 3726 ; +270 +1350 +300 +298.08 = 5944.08 -> 5944 ; x2
  assert.equal(q.lines[0].unitPrice, 5944);
  assert.equal(q.lines[0].subtotal, 11888);
  assert.equal(q.status, 'priced');
  // installation 3.6 m2 * 250 = 900 ; transport 300
  assert.equal(q.total, 11888 + 900 + 300);
  assert.equal(q.isSample, true);
});

test('minimum area, installation minimum, kitchen linear', () => {
  const q = calculateQuotation([
    item({ productId: 'door', width: 50, height: 150, profileId: 'series-a' }),
    item({ id: 'k', productId: 'kitchen', width: 300, height: 90, profileId: 'series-a' }),
  ], PRICING, cat, { installation: true });
  assert.equal(q.lines[0].unitPrice, 3300);
  assert.equal(q.lines[1].unitPrice, 16500);
  // area = .75 + 2.7 = 3.45 m2 *250 = 862.5 -> 863 (>= min 500)
  assert.equal(q.charges.find((c) => c.key === 'installation').amount, 863);
});

test('custom work and missing rates fall back to manual quotation', () => {
  const q = calculateQuotation([item({ productId: 'custom', width: 100, height: 100 })], PRICING, cat);
  assert.equal(q.status, 'manual');
  assert.equal(q.total, null);
  const p2 = structuredClone(PRICING); p2.glass.double.rate = null;
  const q2 = calculateQuotation([item({ productId: 'window', width: 100, height: 100, glassId: 'double' })], p2, cat);
  assert.equal(q2.status, 'manual');
  assert.equal(q2.lines[0].missing[0].key, 'glass');
});

test('invalid dimensions are rejected', () => {
  const q = calculateQuotation([item({ productId: 'window', width: 5, height: 150 })], PRICING, cat);
  assert.equal(q.lines[0].status, 'invalid');
  assert.deepEqual(q.lines[0].invalid, ['width']);
  assert.equal(calculateQuotation([], PRICING, cat).status, 'empty');
});
