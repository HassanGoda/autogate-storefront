const { chromium } = require('playwright');
const assert = require('assert');
const base = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';

async function run(locale) {
    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    const ar = locale === 'ar';
    try {
        await page.route('**/api/customer/session', async route => {
            const cookies = await page.context().cookies();
            const signedIn = cookies.some(x => x.name === 'ag_odoo_session');
            await route.fulfill({ status: signedIn ? 200 : 401, contentType: 'application/json',
                body: JSON.stringify(signedIn ? { status: 'success', orders: { total: 0 } } : { status: 'session_expired' }) });
        });
        await page.route('**/api/customer/login', async route => {
            const details = route.request().postDataJSON();
            assert.strictEqual(details.login, 'hassan@example.test');
            if (details.password === 'WrongValue') {
                await route.fulfill({ status: 401, contentType: 'application/json', body: '{"status":"invalid_credentials"}' });
            } else {
                await route.fulfill({ status: 200, contentType: 'application/json',
                    headers: { 'set-cookie': 'ag_odoo_session=1234567890abcdef1234567890abcdef; Path=/api/customer; HttpOnly; Secure; SameSite=Strict' },
                    body: JSON.stringify({ status: 'success', user: { id: 385, partner_id: 38667, name: 'Hassan Goda' } }) });
            }
        });
        await page.route('**/api/customer/logout', route => route.fulfill({
            status: 200, contentType: 'application/json',
            headers: { 'set-cookie': 'ag_odoo_session=; Path=/api/customer; HttpOnly; Secure; SameSite=Strict; Max-Age=0' },
            body: '{"status":"success"}',
        }));
        await page.goto(base + '/' + locale + '/account/login', { waitUntil: 'networkidle' });
        await page.locator('#odoo-login-email').fill('hassan@example.test');
        await page.locator('#odoo-login-password').fill('WrongValue');
        await page.locator('#odoo-login-submit').click();
        await page.getByText(ar ? /غير صحيحة/ : /Invalid login/).waitFor();
        await page.locator('#odoo-login-password').fill('SafeTest!123');
        await page.locator('#odoo-login-submit').click();
        await page.getByText(ar ? /تم تسجيل الدخول بنجاح/ : /Signed in successfully/).waitFor();
        assert.strictEqual(await page.locator('#odoo-logout').count(), 1);
        assert.strictEqual(await page.locator('#odoo-login-password').count(), 0);
        await page.reload({ waitUntil: 'networkidle' });
        await page.locator('#odoo-logout').waitFor();
        await page.locator('#odoo-logout').click();
        await page.locator('#odoo-login-submit').waitFor();
        assert(!(await page.context().cookies()).some(x => x.name === 'ag_odoo_session'));
        console.log('PASS Odoo UI login, invalid credentials, session recovery and logout: ' + locale);
    } finally { await browser.close(); }
}
(async () => { await run('ar'); await run('en'); })().catch(e => { console.error(e); process.exit(1); });
