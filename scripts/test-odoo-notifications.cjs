/* eslint-disable no-console */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/services/commerce/odooNotificationPolicy.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const mod = { exports: {} };
vm.runInNewContext(code, { module: mod, exports: mod.exports });
const p = mod.exports;
const order = {
  orderId: 987, customerAuthorized: true, paymentVerifiedServerSide: true,
  state: 'confirmed', delivery: 'smsa', source: 'odoo', updatedAt: '2026-12-08T11:00:00Z',
};
assert.strictEqual(p.planNotification(null, ['email']), null);
assert.strictEqual(p.planNotification({ ...order, paymentVerifiedServerSide: false }, ['email']), null);
assert.strictEqual(p.planNotification({ ...order, customerAuthorized: false }, ['email']), null);
assert.strictEqual(p.planNotification({ ...order, orderId: '987' }, ['email']), null);
assert.strictEqual(p.planNotification(order, []), null);
assert.strictEqual(p.planNotification(order, ['whatsapp']), null);
assert.strictEqual(p.planNotification({ ...order, delivery: 'pickup', state: 'shipped' }, ['sms']), null);
assert.strictEqual(p.planNotification({ ...order, state: 'ready_for_pickup' }, ['sms']), null);
assert.strictEqual(p.planNotification({ ...order, state: 'bogus' }, ['email']), null);
const result = p.planNotification(order, ['email', 'sms']);
assert.ok(result);
assert.strictEqual(result.bodyAr.includes('987'), true);
assert.strictEqual(result.bodyEn.includes('987'), true);
assert.strictEqual(result.eventKey, '987:confirmed:2026-12-08T11:00:00Z');
assert.strictEqual(p.canDispatchNotification({
 authenticatedServerEvent: true, signedProviderEvent: true, verifiedRecipient: true,
 optIn: true, notPreviouslyDispatched: true,
}), true);
for (const key of ['authenticatedServerEvent', 'signedProviderEvent', 'verifiedRecipient', 'optIn', 'notPreviouslyDispatched']) {
 const args = {
  authenticatedServerEvent: true, signedProviderEvent: true, verifiedRecipient: true,
  optIn: true, notPreviouslyDispatched: true, [key]: false,
 };
 assert.strictEqual(p.canDispatchNotification(args), false, key);
}
console.log('PASS stage9 template validation, opt-in, verified recipient and idempotent event gate');
console.log('PASS no messages are dispatched by this module');
