/* eslint-disable no-console */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/services/commerce/odooTrackingContract.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const mod = { exports: {} };
vm.runInNewContext(code, { module: mod, exports: mod.exports, Date, Number });
const x = mod.exports;
const trusted = {
  orderId: 123, customerAuthorized: true, paymentVerifiedServerSide: true,
  state: 'shipped', delivery: 'smsa', source: 'smsa',
  updatedAt: '2026-12-08T10:00:00Z', trackingNumber: 'REAL-CARRIER-CODE',
};
assert.strictEqual(x.parseVerifiedTracking(null), null);
assert.strictEqual(x.parseVerifiedTracking({ orderId: 123 }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, customerAuthorized: false }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, paymentVerifiedServerSide: false }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, orderId: '123' }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, orderId: 0 }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, state: 'fake_delivered' }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, source: 'spl' }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, updatedAt: 'someday' }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, trackingNumber: '<script>' }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, delivery: 'pickup' }), null);
const real = x.parseVerifiedTracking(trusted);
assert.ok(real);
assert.strictEqual(x.mayDisplayTrackingNumber(real), true);
const odoo = x.parseVerifiedTracking({ ...trusted, source: 'odoo' });
assert.ok(odoo);
assert.strictEqual(x.mayDisplayTrackingNumber(odoo), false, 'No unverified carrier reference from Odoo alone');
const branch = x.parseVerifiedTracking({
  orderId: 123, customerAuthorized: true, paymentVerifiedServerSide: true,
  state: 'ready_for_pickup', delivery: 'pickup', source: 'odoo',
  updatedAt: '2026-12-08T11:00:00Z',
});
assert.ok(branch);
assert.strictEqual(x.mayDisplayTrackingNumber(branch), false);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, delivery: 'pickup', state: 'shipped' }), null);
assert.strictEqual(x.parseVerifiedTracking({ ...trusted, delivery: 'spl', state: 'ready_for_pickup' }), null);
console.log('PASS Stage 8 rejects unauthenticated, unpaid, fake-status and mismatched carrier tracking');
console.log('PASS branch pickup is not parcel shipping; carrier IDs require matching authoritative source');
