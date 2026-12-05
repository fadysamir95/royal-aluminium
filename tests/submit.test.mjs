import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE } from '../js/config/site.js';
import { deliver } from '../js/services/submit.js';

const payload = { ref: 'RYL-260101-ABCD', customer: { name: 'Test', mobile: '01012345678', whatsapp: '', area: 'x' }, items: [] };
const realFetch = globalThis.fetch;

test('no key and no endpoint: not delivered, no network call', async () => {
  let called = false; globalThis.fetch = async () => { called = true; };
  SITE.api.formgong.accessKey = null;
  assert.equal((await deliver('quotation', payload, 'msg')).delivered, false);
  assert.equal(called, false);
});

test('Formgong key set: posts form data and needs success:true', async () => {
  SITE.api.formgong.accessKey = 'fk_test';
  let sent;
  globalThis.fetch = async (url, opts) => { sent = { url, body: opts.body }; return { status: 200, json: async () => ({ success: true }) }; };
  assert.equal((await deliver('quotation', payload, 'msg')).delivered, true);
  assert.equal(sent.url, 'https://formgong.com/submit');
  assert.equal(sent.body.get('access_key'), 'fk_test');
  assert.equal(sent.body.get('reference'), payload.ref);
  assert.equal(sent.body.get('message'), 'msg');
  globalThis.fetch = async () => ({ status: 400, json: async () => ({ success: false }) });
  assert.equal((await deliver('quotation', payload, 'msg')).delivered, false);
  globalThis.fetch = async () => { throw new Error('offline'); };
  assert.equal((await deliver('quotation', payload, 'msg')).delivered, false);
  globalThis.fetch = realFetch;
});
