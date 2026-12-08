/* eslint-disable no-console */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/services/commerce/odooPaymentDraft.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const memory = new Map();
const win = {
  sessionStorage: {
    getItem(key) { return memory.has(key) ? memory.get(key) : null; },
    setItem(key, value) { memory.set(key, value); },
    removeItem(key) { memory.delete(key); },
  },
};
const mod = { exports: {} };
vm.runInNewContext(code, { module: mod, exports: mod.exports, window: win });
const payment = mod.exports;

assert.deepStrictEqual(Array.from(payment.SAUDI_PAYMENT_METHODS, x => x.value),
  ['mada', 'visa_mastercard', 'apple_pay']);
assert.strictEqual(payment.isSaudiPaymentMethod('cash'), false);
assert.strictEqual(payment.isSaudiPaymentMethod('cod'), false);
assert.strictEqual(payment.isSaudiPaymentMethod('installment'), false);
assert.strictEqual(payment.isSaudiPaymentMethod('geidea'), false);
assert.strictEqual(payment.isSaudiPaymentMethod('mada'), true);
console.log('PASS 3 online methods; no cash on delivery, installments or bogus payment methods');

const address = {
  recipient: 'Test Customer', mobile: '0500000000', city: 'Riyadh', district: 'Demo',
  street: 'Test', building: '12', postalCode: '12345', additionalNumber: '',
  unit: '', instructions: '', delivery: 'pickup', pickupCity: 'Buraydah',
};
const basket = '[[24318,1,50]]';
const signature = payment.stage5ReviewSignature(basket, address);
assert.strictEqual(typeof signature, 'string');
assert.strictEqual(signature.length, 8);
assert.notStrictEqual(signature, payment.stage5ReviewSignature('[[24318,2,50]]', address));
assert.notStrictEqual(signature, payment.stage5ReviewSignature(basket, { ...address, pickupCity: 'Riyadh' }));
assert.notStrictEqual(signature, payment.stage5ReviewSignature(basket, { ...address, mobile: '0510000000' }));
assert.strictEqual(signature.includes(address.mobile), false);
console.log('PASS review invalidates on basket, fulfillment or address changes without storing address in payment draft');

const reviewed = { method: 'mada', reviewed: true, reviewSignature: signature };
assert.strictEqual(payment.saveOdooPaymentDraft(reviewed), true);
const read = payment.readOdooPaymentDraft();
assert.strictEqual(read.method, 'mada');
assert.strictEqual(read.reviewed, true);
assert.strictEqual(read.reviewSignature, signature);
assert.strictEqual(memory.get(payment.ODOO_PAYMENT_DRAFT_KEY).includes('0500000000'), false);
console.log('PASS payment preference persisted in tab session, no PAN or PII');

assert.strictEqual(payment.saveOdooPaymentDraft({ ...reviewed, method: 'cash' }), false);
assert.strictEqual(payment.clearOdooPaymentDraft(), true);
assert.strictEqual(payment.readOdooPaymentDraft().method, '');
console.log('PASS invalid payment cannot save; user can clear selection');
