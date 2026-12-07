const { chromium } = require('playwright');
const assert = require('assert');
const base = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';

async function check(locale) {
    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage({ viewport: locale === 'ar' ? { width: 1280, height: 900 } : { width: 390, height: 844 } });
    const ar = locale === 'ar';
    try {
        await page.goto(base + '/' + locale + '/account/login', { waitUntil: 'networkidle' });
        await page.locator('#customer-name').waitFor();
        assert.strictEqual(await page.locator('#customer-email').count(), 1);
        assert.strictEqual(await page.locator('#customer-mobile').count(), 1);
        assert.strictEqual(await page.locator('#customer-country').inputValue(), ar ? 'المملكة العربية السعودية' : 'Saudi Arabia');
        assert.strictEqual(await page.locator('#store-demo-name').count(), 0);
        assert.strictEqual(await page.getByText(/الاتصال الحالي بخادم Odoo غير مشفّر|unencrypted connection/).count(), 0);
        await page.locator('#customer-name').fill('Hassan Goda');
        await page.locator('#customer-email').fill('hassan.goda@example.test');
        await page.locator('#customer-mobile').fill('0501234567');
        await page.locator('#customer-password').fill('not-a-real-password-9876');
        await page.locator('#customer-confirm').fill('not-a-real-password-9876');
        await page.locator('#customer-consent').check();
        await page.route('**/api/customer/register', async route => {
            const post = route.request().postDataJSON();
            assert.strictEqual(post.name, 'Hassan Goda');
            assert.strictEqual(post.login, 'hassan.goda@example.test');
            assert.strictEqual(post.mobile, '+966501234567');
            assert.strictEqual(post.country_code, 'SA');
            assert.strictEqual(post.lang, ar ? 'ar_001' : 'en_US');
            assert(!('confirm' in post));
            // Account values originate from the customer's form, without forcing synthetic-only patterns.
            assert.strictEqual(post.name, 'Hassan Goda');
            assert.strictEqual(post.login, 'hassan.goda@example.test');
            await route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ status: 'duplicate_account' }) });
        });
        await page.getByRole('button', { name: ar ? /إنشاء حساب/ : /Create account/ }).click();
        await page.getByText(ar ? /مسجل مسبقًا/ : /already registered/).waitFor();
        await page.unrouteAll();
        await page.route('**/api/customer/register', async route => {
            await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ status: 'success' }) });
        });
        await page.getByRole('button', { name: ar ? /إنشاء حساب/ : /Create account/ }).click();
        await page.getByText(ar ? /تم إنشاء الحساب في Odoo/ : /Account created in Odoo/).waitFor();
        assert.strictEqual(await page.locator('#customer-password').count(), 0);
        console.log('PASS: ' + locale + ' customer registration: fields, SA normalization, API, duplicate & success.');
    } finally { await browser.close(); }
}
(async () => { await check('ar'); await check('en'); })().catch(error => { console.error(error); process.exit(1); });
