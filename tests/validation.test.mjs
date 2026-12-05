import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDigits, parseDecimal, normalizeEgMobile, isEmail } from '../js/validation.js';

test('digits & decimals', () => {
  assert.equal(normalizeDigits('١٢٠'), '120');
  assert.equal(parseDecimal('١٢٠٫٥'), 120.5);
  assert.equal(parseDecimal('120,5'), 120.5);
  assert.ok(Number.isNaN(parseDecimal('12a')));
  assert.ok(Number.isNaN(parseDecimal('')));
  assert.ok(Number.isNaN(parseDecimal('-5')));
});

test('egyptian mobile numbers', () => {
  assert.equal(normalizeEgMobile('01012345678'), '01012345678');
  assert.equal(normalizeEgMobile('+20 101 234 5678'), '01012345678');
  assert.equal(normalizeEgMobile('٠١١١٢٣٤٥٦٧٨'), '01112345678');
  assert.equal(normalizeEgMobile('1512345678'), '01512345678');
  assert.equal(normalizeEgMobile('01312345678'), null);
  assert.equal(normalizeEgMobile('0101234567'), null);
  assert.equal(normalizeEgMobile(''), null);
});

test('email', () => { assert.ok(isEmail('a@b.co')); assert.ok(!isEmail('a@b')); });
