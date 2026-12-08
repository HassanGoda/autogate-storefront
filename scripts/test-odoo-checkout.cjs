/* eslint-disable no-console */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');

const code = fs.readFileSync(path.join(__dirname, '../src/services/commerce/odooCheckoutDraft.ts'), 'utf8');
const compiled = ts.transpileModule(code, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 },
}).outputText;
const memory = new Map();
const fakeWindow = {
  sessionStorage: {
    getItem(key) { return memory.has(key) ? memory.get(key) : null; },
    setItem(key, val) { memory.set(key, val); },
    removeItem(key) { memory.delete(key); },
  },
};
const mod = { exports: {} };
vm.runInNewContext(compiled, { module: mod, exports: mod.exports, window: fakeWindow });
const draft = mod.exports;
const good = {
  ...draft.blankOdooCheckout, recipient: 'Test Buyer', mobile: '0500000000',
  city: 'Riyadh', district: 'Test District', street: 'Test Street',
  building: '1234', postalCode: '12345', additionalNumber: '1234', delivery: 'autogate_delivery',
};
const validate = d => Array.from(draft.validateOdooAddress(d));
assert.strictEqual(validate(good).length, 0, 'Saudi draft validates');
assert.strictEqual(validate({ ...good, mobile: '123' }).includes('mobile'), true, 'Invalid mobile rejected');
assert.strictEqual(validate({ ...good, postalCode: '1234' }).includes('postalCode'), true, 'Invalid postal rejected');
assert.strictEqual(validate({ ...good, city: '' }).includes('city'), true, 'Missing city rejected');
assert.strictEqual(validate({ ...good, additionalNumber: 'bad' }).includes('additionalNumber'), true);
console.log('PASS Saudi address fields, phone and postal validation');
assert.strictEqual(validate({ ...good, delivery: 'pickup' }).length, 0, 'Pickup accepted');
for (const carrier of ['spl', 'smsa', 'aramex']) {
  assert.strictEqual(validate({ ...good, delivery: carrier }).length, 0, carrier + ' must be accepted');
}
assert.strictEqual(validate({ ...good, delivery: 'standard' }).includes('delivery'), true, 'Deprecated delivery type rejected');
assert.strictEqual(validate({ ...good, delivery: 'express' }).includes('delivery'), true, 'External express rejected');
console.log('PASS AutoGate own delivery, branch pickup and three Saudi carriers accepted');
assert.strictEqual(validate({ ...good, delivery: 'pickup', pickupCity: 'Buraydah' }).length, 0, 'Buraydah preference accepted');
assert.strictEqual(validate({ ...good, delivery: 'pickup', pickupCity: 'Riyadh' }).length, 0, 'Riyadh preference accepted');
assert.strictEqual(validate({ ...good, delivery: 'pickup', pickupCity: 'Dammam' }).length, 0, 'Dammam preference accepted');
assert.strictEqual(validate({ ...good, delivery: 'pickup', pickupCity: 'Jeddah' }).length, 0, 'Jeddah preference accepted');
assert.strictEqual(validate({ ...good, delivery: 'pickup', pickupCity: '' }).length, 0, 'No fixed branch preference is valid');
assert.strictEqual(validate({ ...good, delivery: 'pickup', pickupCity: 'Unknown' }).includes('pickupCity'), true, 'Unknown branch cannot be selected');
console.log('PASS optional branch city preference restricted to four known cities');



const basket1 = [{ id: 24318, quantity: 1, unit_price: 50 }];
const basket2 = [{ id: 24318, quantity: 2, unit_price: 50 }];
const stamp1 = draft.odooBasketFingerprint(basket1);
assert.notStrictEqual(stamp1, draft.odooBasketFingerprint(basket2));
assert.strictEqual(stamp1, draft.odooBasketFingerprint([...basket1]));
console.log('PASS review fingerprint invalidates after cart quantity change');

const saved = { ...good, pickupCity: 'Buraydah', delivery: 'pickup', reviewed: true, fingerprint: stamp1 };
assert.strictEqual(draft.saveOdooCheckoutDraft(saved), true);
const actual = draft.readOdooCheckoutDraft();
assert.strictEqual(actual.recipient, 'Test Buyer');
assert.strictEqual(actual.delivery, 'pickup');
assert.strictEqual(actual.pickupCity, 'Buraydah');
assert.strictEqual(actual.fingerprint, stamp1);
assert.strictEqual(actual.reviewed, true);
console.log('PASS session-only reviewed draft saves and reloads');

assert.strictEqual(draft.clearOdooCheckoutDraft(), true);
assert.strictEqual(draft.readOdooCheckoutDraft().recipient, '');
console.log('PASS clear sensitive checkout session draft');
