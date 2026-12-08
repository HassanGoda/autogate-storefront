/* eslint-disable no-console */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');
const code = ts.transpileModule(
    fs.readFileSync(path.join(__dirname, '../src/services/commerce/odooAfterSalesPolicy.ts'), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } },
).outputText;
const m = { exports: {} };
vm.runInNewContext(code, { module: m, exports: m.exports });
const p = m.exports;
const paidOrder = {
    orderId: 123, customerAuthorized: true, paymentVerifiedServerSide: true,
    state: 'delivered', delivery: 'smsa', source: 'smsa', updatedAt: '2026-12-08T12:00:00Z',
};
const good = { orderId: 123, reason: 'damaged', resolution: 'return', details: 'Package arrived with a broken part' };
const issues = x => Array.from(x.issues);
assert.strictEqual(p.validateAfterSalesReview(good, paidOrder).valid, true);
assert.strictEqual(issues(p.validateAfterSalesReview(good, null)).includes('order'), true);
assert.strictEqual(issues(p.validateAfterSalesReview(good, { ...paidOrder, customerAuthorized: false })).includes('order'), true);
assert.strictEqual(issues(p.validateAfterSalesReview(good, { ...paidOrder, paymentVerifiedServerSide: false })).includes('order'), true);
assert.strictEqual(issues(p.validateAfterSalesReview({ ...good, orderId: 124 }, paidOrder)).includes('order'), true);
assert.strictEqual(issues(p.validateAfterSalesReview({ ...good, reason: 'fake' }, paidOrder)).includes('reason'), true);
assert.strictEqual(issues(p.validateAfterSalesReview({ ...good, resolution: 'cash' }, paidOrder)).includes('resolution'), true);
assert.strictEqual(issues(p.validateAfterSalesReview({ ...good, details: 'short' }, paidOrder)).includes('details'), true);
assert.strictEqual(issues(p.validateAfterSalesReview({ ...good, details: 'x'.repeat(1001) }, paidOrder)).includes('details'), true);
const gate = {
    verifiedCustomerOrder: true, policyReviewedByAgent: true,
    actualOdooRmaApiAvailable: true, authorizedServerSession: true,
};
assert.strictEqual(p.canSubmitOdooAfterSalesRequest(gate), true);
for (const key of Object.keys(gate)) {
    assert.strictEqual(p.canSubmitOdooAfterSalesRequest({ ...gate, [key]: false }), false, key);
}
assert.strictEqual(Array.from(p.AFTER_SALES_REASONS).length, 4);
assert.strictEqual(Array.from(p.AFTER_SALES_RESOLUTIONS).length, 3);
console.log('PASS verified paid order ownership and after-sales reason/description validation');
console.log('PASS backend RMA submission requires policy, actual Odoo API and authorized server session');
