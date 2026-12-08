/* eslint-disable no-console */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/services/commerce/odooFulfillmentPlan.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const m = { exports: {} };
vm.runInNewContext(code, { module: m, exports: m.exports });
const x = m.exports;
for (const method of ['pickup', 'autogate_delivery', 'spl', 'smsa', 'aramex']) {
  assert.strictEqual(x.isSupportedFulfillment(method), true);
  const steps = x.createFulfillmentPlan({ delivery: method, pickupCity: 'Buraydah' });
  assert.deepStrictEqual(Array.from(steps, s => s.key), [
    'odoo_paid_order', 'stock_allocated', 'pick_pack', 'handover', 'customer_received',
  ]);
  assert.strictEqual(steps.every(s => s.status !== 'completed'), true);
}
assert.strictEqual(x.isSupportedFulfillment('cash'), false);
assert.strictEqual(x.createFulfillmentPlan({ delivery: 'cash', pickupCity: '' }).length, 0);
assert.strictEqual(x.requiresExternalTracking('spl'), true);
assert.strictEqual(x.requiresExternalTracking('smsa'), true);
assert.strictEqual(x.requiresExternalTracking('aramex'), true);
assert.strictEqual(x.requiresExternalTracking('pickup'), false);
assert.strictEqual(x.requiresVerifiedBranch('pickup'), true);
assert.strictEqual(x.requiresVerifiedBranch('autogate_delivery'), false);
console.log('PASS five delivery modes, no fabricated shipment status and correct carrier/pickup prerequisites');

assert.strictEqual(x.hasVerifiedFulfillmentOrder(null), false);
assert.strictEqual(x.hasVerifiedFulfillmentOrder({ orderId: 999 }), false);
assert.strictEqual(x.hasVerifiedFulfillmentOrder({
  orderId: 999, isCustomerAuthorized: true, paymentVerifiedServerSide: false,
}), false);
assert.strictEqual(x.hasVerifiedFulfillmentOrder({
  orderId: '999', isCustomerAuthorized: true, paymentVerifiedServerSide: true,
}), false);
assert.strictEqual(x.hasVerifiedFulfillmentOrder({
  orderId: 999, isCustomerAuthorized: true, paymentVerifiedServerSide: true,
}), true);
console.log('PASS no fulfillment from browser draft, unverified payment or untrusted order IDs');
