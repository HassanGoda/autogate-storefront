/* eslint-disable no-console */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');

// Execute the real TypeScript basket module in an isolated browser-like context.
// No Odoo API, browser account, warehouse data, or real order is altered.
const source = fs.readFileSync(path.join(__dirname, '../src/services/commerce/odooCart.ts'), 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 },
}).outputText;

const store = new Map();
let eventCount = 0;
const storage = {
  getItem(key) { return store.has(key) ? store.get(key) : null; },
  setItem(key, value) { store.set(key, value); },
};
class EventMock { constructor(type) { this.type = type; } }
const windowMock = {
  localStorage: storage,
  dispatchEvent(event) { if (event.type === 'autogate:odoo-cart-changed') eventCount += 1; },
};
const mod = { exports: {} };
const context = { module: mod, exports: mod.exports, window: windowMock, Event: EventMock };
vm.runInNewContext(js, context, { filename: 'odooCart.transpiled.js' });
const basket = mod.exports;
const part = {
  id: 24318,
  name_ar: 'وسادات الفرامل الخلفية',
  name_en: 'REAR BRAKE PADS',
  sku: '0000212',
  unit_price: 50,
  quantity: 1,
  image_url: null,
  source_page: 1,
};
const units = () => basket.readOdooCart().reduce((sum, p) => sum + p.quantity, 0);
const total = () => basket.readOdooCart().reduce((sum, p) => sum + p.quantity * p.unit_price, 0);

assert.strictEqual(units(), 0, 'Empty initially');
assert.strictEqual(basket.addOdooCart(part), true, 'Add product');
assert.strictEqual(units(), 1);
assert.strictEqual(total(), 50);
assert.strictEqual(basket.isOdooCartActive(), true);
console.log('PASS add 0000212 x1 => 50 SAR');

basket.updateOdooCartQuantity(24318, 4);
assert.strictEqual(units(), 4);
assert.strictEqual(total(), 200);
console.log('PASS update quantity x4 => 200 SAR');

basket.removeOdooCartItem(24318);
assert.strictEqual(units(), 0);
assert.strictEqual(total(), 0);
assert.strictEqual(basket.isOdooCartActive(), true, 'Stay in empty Odoo cart mode');
assert.ok(eventCount >= 3, 'Cart change event for add/update/remove');
console.log('PASS delete last item => empty Odoo basket, zero badge/total state');

assert.strictEqual(basket.addOdooCart(part), true);
assert.strictEqual(basket.addOdooCart({ ...part, quantity: 2 }), true);
assert.strictEqual(units(), 3);
assert.strictEqual(total(), 150);
console.log('PASS repeated add => one item x3, 150 SAR');

const other = { ...part, id: 25500, sku: '00000308', unit_price: 80 };
assert.strictEqual(basket.addOdooCart(other), true);
basket.removeOdooCartItem(24318);
assert.strictEqual(basket.readOdooCart().length, 1);
assert.strictEqual(basket.readOdooCart()[0].id, 25500);
assert.strictEqual(total(), 80);
console.log('PASS delete one of two distinct products, other remains');

basket.updateOdooCartQuantity(25500, 0);
assert.strictEqual(units(), 1, 'Invalid zero quantity rejected');
basket.removeOdooCartItem(25500);
assert.strictEqual(units(), 0);
console.log('PASS invalid quantity blocked, final cart empty');
