/* eslint-disable no-console */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');

function loadTs(file, dependencies = {}) {
  const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(compiled, {
    module: mod, exports: mod.exports,
    require: (name) => {
      if (dependencies[name]) return dependencies[name];
      throw new Error('Unknown module: ' + name);
    },
  });
  return mod.exports;
}
const checkout = loadTs('src/services/commerce/odooCheckoutDraft.ts');
const payment = loadTs('src/services/commerce/odooPaymentDraft.ts');
const readiness = loadTs('src/services/commerce/odooOrderReadiness.ts', {
  '~/services/commerce/odooCheckoutDraft': checkout,
  '~/services/commerce/odooPaymentDraft': payment,
});
const item = { id: 24318, quantity: 1, unit_price: 50 };
const items = [item];
const basket = checkout.odooBasketFingerprint(items);
const addr = {
  ...checkout.blankOdooCheckout,
  recipient: 'TEST', mobile: '0500000000', city: 'Buraydah',
  district: 'Test', street: 'Test', building: '1234', postalCode: '12345',
  delivery: 'pickup', pickupCity: 'Buraydah', reviewed: true, fingerprint: basket,
};
const method = {
  method: 'mada', reviewed: true, reviewSignature: payment.stage5ReviewSignature(basket, addr),
};
const status = (b, d, p) => readiness.assessOrderReadiness(b, d, p);
const valid = status(items, addr, method);
assert.deepStrictEqual(Array.from(valid, c => c.status),
  ['reviewed', 'reviewed', 'reviewed', 'pending_integration', 'pending_integration', 'pending_integration', 'pending_integration']);
assert.strictEqual(readiness.canSubmitRealOrder(valid), false, 'Real order must remain disabled');
assert.strictEqual(status([], addr, method)[0].status, 'needs_review');
assert.strictEqual(status(items, { ...addr, reviewed: false }, method)[1].status, 'needs_review');
assert.strictEqual(status(items, addr, { ...method, method: 'cash' })[2].status, 'needs_review');
assert.strictEqual(status([{ ...item, quantity: 2 }], addr, method)[2].status, 'needs_review');
assert.strictEqual(status(items, { ...addr, delivery: 'spl' }, method)[2].status, 'needs_review');
assert.strictEqual(status(items, addr, { ...method, reviewSignature: 'stale' })[2].status, 'needs_review');
assert.strictEqual(readiness.canSubmitRealOrder([]), false);
console.log('PASS stage6 blocks real orders until inventory, quote, Odoo order API and gateway exist');
console.log('PASS order review invalidates on empty cart, stale address, payment mismatch or shipping changes');
